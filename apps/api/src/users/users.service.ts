import { ConflictException, Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { CreateUserDto } from './dto/create-user.dto'

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateUserDto) {
    try {
      return await this.prisma.user.create({ data: { login: data.login, password: data.password, scopes: data.scopes ?? '' } })
    } catch (e: any) {
      if (e.code === 'P2002') throw new ConflictException('user unique constraint')
      throw e
    }
  }

  async findByLogin(login: string) {
    const u = await this.prisma.user.findUnique({ where: { login } })
    if (!u) throw new NotFoundException()
    return u
  }
}
