import { Injectable } from '@nestjs/common'
import { Queue } from 'bullmq'

@Injectable()
export class BatchService {
  private queue: Queue

  constructor() {
    this.queue = new Queue('payable-batch', {
      connection: {
        host: process.env.REDIS_HOST || 'redis',
        port: Number(process.env.REDIS_PORT || 6379),
      },
    })
  }

  async enqueueBatch(data: any) {
    const job = await this.queue.add('create-payables', data, {
      removeOnComplete: { age: 60 * 60, count: 1000 },
      removeOnFail: { age: 60 * 60 * 24, count: 1000 },
    })
    return { jobId: job.id }
  }

  async getStatus(jobId: string) {
    const job = await this.queue.getJob(jobId)
    if (!job) return null

    const state = await job.getState()
    let result: any = null
    try {
      result = await job.getReturnValue()
    } catch {
    }

    return {
      jobId: job.id,
      state,
      progress: job.progress ?? null,
      okCount: result?.okCount ?? null,
      failCount: result?.failCount ?? null,
      error: job.failedReason || null,
      attempts: job.attemptsMade ?? 0,
      startedAt: job.processedOn ? new Date(job.processedOn).toISOString() : null,
      finishedAt: job.finishedOn ? new Date(job.finishedOn).toISOString() : null,
    }
  }
}
