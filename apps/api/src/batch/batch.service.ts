import { Injectable } from '@nestjs/common'
import { Queue } from 'bullmq'

@Injectable()
export class BatchService {
  private connection = {
    host: process.env.REDIS_HOST || 'redis',
    port: Number(process.env.REDIS_PORT || 6379),
  }

  private queue = new Queue('payable-batch', { connection: this.connection })
  private dlq = new Queue('payable-batch-dlq', { connection: this.connection })

  async enqueueBatch(data: any) {
    const attempts = Number(process.env.BATCH_JOB_ATTEMPTS ?? 1)
    const backoffMs = Number(process.env.BATCH_JOB_BACKOFF_MS ?? 2000)

    const job = await this.queue.add('create-payables', data, {
      attempts,
      backoff: attempts > 1 ? { type: 'exponential', delay: backoffMs } : undefined,
      removeOnComplete: { age: 3600, count: 1000 },
      removeOnFail: false,
    })
    return { jobId: job.id }
  }

  async getStatus(jobId: string) {
    const job = await this.queue.getJob(jobId)
    if (!job) return null
    const state = await job.getState()
    const { id, progress, returnvalue, failedReason, attemptsMade, finishedOn, processedOn } = job as any
    return { id, state, progress, returnvalue, failedReason, attemptsMade, finishedOn, processedOn }
  }

  async listDlq(limit = 50) {
    const jobs = await this.dlq.getJobs(['waiting', 'delayed', 'failed'], 0, limit - 1, true)
    return jobs.map((j) => ({
      id: j.id,
      name: j.name,
      data: j.data,
      failedReason: (j as any).failedReason ?? null,
      timestamp: j.timestamp,
    }))
  }

  async onModuleDestroy() {
    await this.queue.close();
    await this.dlq.close();
  }
}
