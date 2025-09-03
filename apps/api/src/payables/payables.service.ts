import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { Decimal } from '@prisma/client/runtime/library'
import { CreatePayableDto } from './dto/create-payable.dto'
import { UpdatePayableDto } from './dto/update-payable.dto'

type PayableEntity = {
  id: string
  value: number
  emissionDate: Date
  assignorId: string
  assignor?: { id: string; name: string | null } | null
}

@Injectable()
export class PayablesService {
  constructor(private prisma: PrismaService) {}

  private toEntity(p: any): PayableEntity {
    return {
      id: p.id,
      value: Number(p.value),
      emissionDate: p.emissionDate,
      assignorId: p.assignorId,
      assignor: p.assignor ? { id: p.assignor.id, name: p.assignor.name } : null,
    }
  }

  async create(data: CreatePayableDto) {
    const a = await this.prisma.assignor.findUnique({ where: { id: data.assignorId } })
    if (!a) {
      throw new BadRequestException({ errors: [{ field: 'assignorId', code: 'exists', message: 'assignor not found' }] })
    }
    try {
      const created = await this.prisma.payable.create({
        data: {
          id: data.id,
          value: new Decimal(data.value),
          emissionDate: new Date(data.emissionDate),
          assignorId: data.assignorId,
        },
        include: { assignor: { select: { id: true, name: true } } },
      })
      return this.toEntity(created)
    } catch (e: any) {
      if (e.code === 'P2002') throw new ConflictException('restrição de unicidade')
      throw e
    }
  }

  async findById(id: string) {
    const p = await this.prisma.payable.findUnique({
      where: { id },
      include: { assignor: { select: { id: true, name: true } } },
    })
    if (!p) throw new NotFoundException()
    return this.toEntity(p)
  }

  async findMany(q?: string) {
    const where = q
      ? { OR: [{ id: { contains: q, mode: 'insensitive' } }] }
      : undefined

    const rows = await this.prisma.payable.findMany({
      where,
      select: { id: true, value: true, emissionDate: true },
      orderBy: { emissionDate: 'desc' },
    })

    return rows.map(r => ({
      id: r.id,
      value: Number(r.value),
      emissionDate: r.emissionDate,
    }))
  }

  async update(id: string, data: UpdatePayableDto) {
    const payload: any = {}
    if (typeof data.value === 'number') payload.value = new Decimal(data.value)
    if (data.emissionDate) payload.emissionDate = new Date(data.emissionDate)
    if (data.assignorId) {
      const a = await this.prisma.assignor.findUnique({ where: { id: data.assignorId } })
      if (!a) {
        throw new BadRequestException({ errors: [{ field: 'assignorId', code: 'exists', message: 'assignor not found' }] })
      }
      payload.assignorId = data.assignorId
    }
    try {
      const updated = await this.prisma.payable.update({
        where: { id },
        data: payload,
        include: { assignor: { select: { id: true, name: true } } },
      })
      return this.toEntity(updated)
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
