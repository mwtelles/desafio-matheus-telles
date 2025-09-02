import { BatchService } from './batch.service'
const NOW = 1_700_000_000_000

class JobMock {
  constructor(public id = 'job-1') { }
  async getState() { return 'completed' }
  async getReturnValue() { return { okCount: 1, failCount: 0 } }
  progress = 100
  failedReason = null
  attemptsMade = 0
  finishedOn = NOW
  processedOn = NOW - 1000
}

class QueueMock {
  add = jest.fn(async (_name: string, _data: any, _opts: any) => ({ id: 'job-1' }))
  getJob = jest.fn(async (id: string) => (id === 'job-1' ? new JobMock(id) : null))
}

jest.mock('bullmq', () => {
  return { Queue: jest.fn().mockImplementation(() => new QueueMock()) }
})

describe('BatchService', () => {
  let svc: BatchService
  let queue: QueueMock

  beforeEach(() => {
    svc = new BatchService()
    // @ts-ignore
    queue = (require('bullmq').Queue as jest.Mock).mock.results[0].value
  })

  it('enqueueBatch retorna jobId e usa opções de retenção', async () => {
    const res = await svc.enqueueBatch({ items: [] })
    expect(res).toEqual({ jobId: 'job-1' })
    expect(queue.add).toHaveBeenCalledWith(
      'create-payables',
      { items: [] },
      expect.objectContaining({
        removeOnComplete: expect.any(Object),
        removeOnFail: expect.any(Object),
      }),
    )
  })

  it('getStatus retorna detalhes normalizados do job', async () => {
    const status = await svc.getStatus('job-1')
    expect(status).toMatchObject({
      jobId: 'job-1',
      state: 'completed',
      progress: 100,
      okCount: 1,
      failCount: 0,
      error: null,
      attempts: 0,
    })
    expect(typeof status?.startedAt).toBe('string')
    expect(typeof status?.finishedAt).toBe('string')
  })

  it('getStatus retorna null quando job não existe', async () => {
    const status = await svc.getStatus('missing')
    expect(status).toBeNull()
  })

  it('getStatus lida com job falhado', async () => {
    const failed = new JobMock('job-2') as any
    failed.getState = async () => 'failed'
    failed.getReturnValue = async () => { throw new Error('no return') }
    failed.failedReason = 'boom'

    queue.getJob.mockResolvedValueOnce(failed)
    const status = await svc.getStatus('job-2')

    expect(status).toMatchObject({
      jobId: 'job-2',
      state: 'failed',
      error: 'boom',
    })
  })

})
