import { Module } from '@nestjs/common'
import { BatchController } from './batch.controller'
import { BatchService } from './batch.service'
import { BatchProcessor } from './batch.processor'
import { PrismaService } from '../prisma/prisma.service'
import { EmailService } from '../email/email.service'
import { AssignorsService } from '../assignors/assignors.service'
import { PayablesService } from '../payables/payables.service'

@Module({
  controllers: [BatchController],
  providers: [BatchService, BatchProcessor, PrismaService, EmailService, AssignorsService, PayablesService]
})
export class BatchModule {}
