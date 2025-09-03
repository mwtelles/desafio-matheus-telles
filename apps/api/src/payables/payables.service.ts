import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { Prisma } from '@prisma/client';
import { CreatePayableDto } from './dto/create-payable.dto'
import { UpdatePayableDto } from './dto/update-payable.dto'
import { Decimal } from '@prisma/client/runtime/library';

@Injectable()
export class PayablesService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreatePayableDto) {
    const a = await this.prisma.assignor.findUnique({ where: { id: data.assignorId } })
    if (!a) {
      throw new BadRequestException({ errors: [{ field: 'assignorId', code: 'exists', message: 'assignor not found' }]})
    }
    try {
      return await this.prisma.payable.create({
        data: {
          id: data.id,
          value: new Decimal(data.value),
          emissionDate: new Date(data.emissionDate),
          assignorId: data.assignorId,
        },
      })
    } catch (e: any) {
      if (e.code === 'P2002') throw new ConflictException('restrição de unicidade')
      throw e
    }
  }

  async findById(id: string) {
    const p = await this.prisma.payable.findUnique({ where: { id } })
    if (!p) throw new NotFoundException()
    return p
  }

  async update(id: string, data: UpdatePayableDto) {
    const payload: any = {}
    if (typeof data.value === 'number') payload.value = new Decimal(data.value)
    if (data.emissionDate) payload.emissionDate = new Date(data.emissionDate)
    if (data.assignorId) {
      const a = await this.prisma.assignor.findUnique({ where: { id: data.assignorId } })
      if (!a) {
        throw new BadRequestException({ errors: [{ field: 'assignorId', code: 'exists', message: 'assignor not found' }]})
      }
      payload.assignorId = data.assignorId
    }
    try {
      return await this.prisma.payable.update({ where: { id }, data: payload })
    } catch (e: any) {
      if (e.code === 'P2025') throw new NotFoundException()
      if (e.code === 'P2002') throw new ConflictException('restrição de unicidade')
      throw e
    }
  }

  async remove(id: string) {
    try {
      await this.prisma.payable.delete({ where: { id } })
      return { id }
    } catch (e: any) {
      if (e.code === 'P2025') throw new NotFoundException()
      throw e
    }
  }
}
