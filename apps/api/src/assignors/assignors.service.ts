import { ConflictException, Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { AssignorDto } from '../integrations/dto/assignor.dto'
import { UpdateAssignorDto } from './dto/update-assignor.dto'

@Injectable()
export class AssignorsService {
  constructor(private prisma: PrismaService) {}

  async create(data: AssignorDto) {
    try {
      return await this.prisma.assignor.create({ data })
    } catch (e: any) {
      if (e.code === 'P2002') throw new ConflictException('assignor unique constraint')
      throw e
    }
  }

  async findById(id: string) {
    const a = await this.prisma.assignor.findUnique({ where: { id } })
    if (!a) throw new NotFoundException()
    return a
  }

  async findMany(q?: string) {
    const where = q
      ? {
          OR: [
            { id: { contains: q, mode: 'insensitive' } },
            { name: { contains: q, mode: 'insensitive' } },
            { document: { contains: q, mode: 'insensitive' } },
            { email: { contains: q, mode: 'insensitive' } },
          ],
        }
      : undefined
    return this.prisma.assignor.findMany({ where, orderBy: { name: 'asc' } })
  }

  async update(id: string, data: UpdateAssignorDto) {
    try {
      return await this.prisma.assignor.update({ where: { id }, data })
    } catch (e: any) {
      if (e.code === 'P2025') throw new NotFoundException()
      if (e.code === 'P2002') throw new ConflictException('assignor unique constraint')
      throw e
    }
  }

  async remove(id: string) {
    try {
      await this.prisma.assignor.delete({ where: { id } })
      return { id }
    } catch (e: any) {
      if (e.code === 'P2025') throw new NotFoundException()
      throw e
    }
  }

  async upsert(data: AssignorDto) {
    try {
      return await this.prisma.assignor.upsert({
        where: { id: data.id },
        update: { document: data.document, email: data.email, phone: data.phone, name: data.name },
        create: data
      })
    } catch (e: any) {
      if (e.code === 'P2002') throw new ConflictException('assignor unique constraint')
      throw e
    }
  }
}
