import { Module } from '@nestjs/common'
import { AssignorsController } from './assignors.controller'
import { AssignorsService } from './assignors.service'
import { PrismaService } from '../prisma/prisma.service'

@Module({
  controllers: [AssignorsController],
  providers: [AssignorsService, PrismaService],
  exports: [AssignorsService]
})
export class AssignorsModule {}
