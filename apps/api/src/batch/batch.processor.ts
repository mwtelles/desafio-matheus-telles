import { Injectable, OnModuleInit } from '@nestjs/common'
import { Worker, Queue } from 'bullmq'
import { PrismaService } from '../prisma/prisma.service'
import { EmailService } from '../email/email.service'
import { AssignorsService } from '../assignors/assignors.service'
import { PayablesService } from '../payables/payables.service'

function sleep(ms: number) {
  return new Promise((res) => setTimeout(res, ms))
}

@Injectable()
export class BatchProcessor implements OnModuleInit {
  private connection = {
    host: process.env.REDIS_HOST || 'redis',
    port: Number(process.env.REDIS_PORT || 6379),
  }

  private maxAttempts = Number(process.env.BATCH_MAX_ATTEMPTS || 3)
  private baseBackoff = Number(process.env.BATCH_BACKOFF_MS || 2000)

  private dlq = new Queue('payable-batch-dlq', { connection: this.connection })

  constructor(
    private prisma: PrismaService,
    private email: EmailService,
    private assignors: AssignorsService,
    private payables: PayablesService
  ) {}

  async onModuleInit() {
    new Worker(
      'payable-batch',
      async (job) => {
        const items = Array.isArray(job.data?.items) ? job.data.items : []
        const defaultEmail = job.data?.notifyEmail
        const results: Array<{ ok: boolean; payableId?: string; assignorId?: string; error?: string; attempts?: number }> = []
        let dlqCount = 0

        for (const it of items) {
          const targetEmail = it?.notifyEmail || defaultEmail
          let success = false
          let lastErr: any
          let attemptsUsed = 0

          for (let attempt = 1; attempt <= this.maxAttempts; attempt++) {
            attemptsUsed = attempt
            try {
              const a = await this.assignors.upsert(it.assignor)
              const p = await this.payables.create({ ...it.payable, assignorId: a.id })
              results.push({ ok: true, payableId: p.id, assignorId: a.id, attempts: attempt })
              success = true
              break
            } catch (err: any) {
              lastErr = err
              if (attempt < this.maxAttempts) {
                const delay = this.baseBackoff * Math.pow(2, attempt - 1)
                await sleep(delay)
              }
            }
          }

          if (!success) {
            dlqCount++
            const payload = {
              item: it,
              batchId: job.id,
              error: String(lastErr?.message || lastErr),
              attempted: attemptsUsed,
              notifyEmail: targetEmail || null,
              ts: new Date().toISOString(),
            }
            await this.dlq.add('failed-item', payload, { removeOnComplete: false, removeOnFail: false })
            results.push({ ok: false, error: String(lastErr?.message || lastErr), attempts: attemptsUsed })
          }
        }

        const okCount = results.filter((r) => r.ok).length
        const failCount = results.length - okCount
        const lines = results.map((r, idx) =>
          r.ok
            ? `#${idx + 1} OK payableId=${r.payableId} assignorId=${r.assignorId} attempts=${r.attempts}`
            : `#${idx + 1} FAIL attempts=${r.attempts} error=${r.error}`
        )
        const summary =
          `Batch ${job.id}\n` +
          `Total=${results.length} OK=${okCount} FAIL=${failCount} DLQ=${dlqCount}\n` +
          lines.join('\n')

        if (job.data?.notifyEmail) {
          await this.email.send(job.data.notifyEmail, `Batch Result ${job.id}`, summary)
        }

        return { okCount, failCount, dlqCount, attemptsPerItem: results.map((r) => r.attempts ?? 0) }
      },
      { connection: this.connection, concurrency: 5 }
    )
  }
}
