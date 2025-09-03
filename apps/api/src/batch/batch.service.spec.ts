class JobMock {
  constructor(public id = 'job-1') {}
  async getState() { return 'completed' }
  progress = 100
  returnvalue = { okCount: 1, failCount: 0 }
  failedReason = null
  attemptsMade = 0
  finishedOn = Date.now()
  processedOn = Date.now()
  timestamp = Date.now()
  name = 'failed-item'
  data: any = { foo: 'bar' }
}

class QueueMock {
  lastAddOptions: any = null
  add = jest.fn(async (_name: string, _data: any, options: any) => {
    this.lastAddOptions = options
    return { id: 'job-1' }
  })
  getJob = jest.fn(async (id: string) => (id === 'job-1' ? new JobMock(id) : null))
  getJobs = jest.fn(async () => [new JobMock('dlq-1')])
}

const QueueCtorMock = jest.fn().mockImplementation(() => new QueueMock())

jest.mock('bullmq', () => ({ Queue: QueueCtorMock }))

const { BatchService } = require('./batch.service')

describe('BatchService', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    delete process.env.BATCH_JOB_ATTEMPTS
    delete process.env.BATCH_JOB_BACKOFF_MS
  })

  it('enqueueBatch returns jobId', async () => {
    const svc = new BatchService()
    const res = await svc.enqueueBatch({ items: [] })
    expect(res).toEqual({ jobId: 'job-1' })
  })

  it('enqueueBatch applies attempts/backoff from env', async () => {
    process.env.BATCH_JOB_ATTEMPTS = '5'
    process.env.BATCH_JOB_BACKOFF_MS = '1500'
    const svc = new BatchService()
    await svc.enqueueBatch({ items: [] })
    const firstQueueInstance: any = (QueueCtorMock as any).mock.results[0].value
    expect(firstQueueInstance.lastAddOptions.attempts).toBe(5)
    expect(firstQueueInstance.lastAddOptions.backoff).toEqual({ type: 'exponential', delay: 1500 })
  })

  it('getStatus returns job details', async () => {
    const svc = new BatchService()
    const status = await svc.getStatus('job-1')
    expect(status?.id).toBe('job-1')
    expect(status?.state).toBe('completed')
    expect(status?.returnvalue).toEqual({ okCount: 1, failCount: 0 })
  })

  it('getStatus returns null when job not found', async () => {
    const svc = new BatchService()
    const status = await svc.getStatus('missing')
    expect(status).toBeNull()
  })

  it('listDlq returns mapped dlq items', async () => {
    const svc = new BatchService()
    const items = await svc.listDlq(10)
    expect(Array.isArray(items)).toBe(true)
    expect(items[0]).toEqual(
      expect.objectContaining({ id: 'dlq-1', name: 'failed-item', data: expect.any(Object) })
    )
  })
})
