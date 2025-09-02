import { Module } from '@nestjs/common'
import { PayablesController } from './payables.controller'
import { PayablesService } from './payables.service'
import { PrismaService } from '../prisma/prisma.service'

@Module({
  controllers: [PayablesController],
  providers: [PayablesService, PrismaService],
  exports: [PayablesService]
})
export class PayablesModule {}
