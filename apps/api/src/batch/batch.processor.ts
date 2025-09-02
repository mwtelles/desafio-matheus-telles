import { Injectable, OnModuleInit } from '@nestjs/common'
import { Worker } from 'bullmq'
import { PrismaService } from '../prisma/prisma.service'
import { EmailService } from '../email/email.service'
import { AssignorsService } from '../assignors/assignors.service'
import { PayablesService } from '../payables/payables.service'

@Injectable()
export class BatchProcessor implements OnModuleInit {
  constructor(
    private prisma: PrismaService,
    private email: EmailService,
    private assignors: AssignorsService,
    private payables: PayablesService
  ) {}

  async onModuleInit() {
    new Worker(
      'payable-batch',
      async job => {
        const items = Array.isArray(job.data?.items) ? job.data.items : []
        const notifyEmail =
          job.data?.notifyEmail || process.env.BATCH_NOTIFY_EMAIL || null

        const results: Array<
          | { ok: true; payableId: string; assignorId: string }
          | { ok: false; error: string }
        > = []

        let done = 0
        for (const it of items) {
          try {
            const a = await this.assignors.upsert(it.assignor)
            const p = await this.payables.create({ ...it.payable, assignorId: a.id })
            results.push({ ok: true, payableId: p.id, assignorId: a.id })
          } catch (err: any) {
            results.push({ ok: false, error: String(err?.message || err) })
          } finally {
            done++
            await job.updateProgress(Math.round((done / items.length) * 100))
          }
        }

        const okCount = results.filter(r => r.ok).length
        const failCount = results.length - okCount
        const lines = results.map(r =>
          r.ok
            ? `OK payableId=${r.payableId} assignorId=${r.assignorId}`
            : `FAIL ${r.error}`
        )
        const summary =
          `Batch ${job.id}\n` +
          `Total=${results.length} OK=${okCount} FAIL=${failCount}\n` +
          lines.join('\n')

        if (notifyEmail) {
          await this.email.send(notifyEmail, `Batch Result ${job.id}`, summary)
        }

        return { okCount, failCount }
      },
      {
        connection: {
          host: process.env.REDIS_HOST || 'redis',
          port: Number(process.env.REDIS_PORT || 6379),
        },
        concurrency: 5,
      }
    )
  }
}
