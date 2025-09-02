import { Injectable, NotFoundException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { PrismaService } from '../prisma/prisma.service'

@Injectable()
export class AuthService {
  constructor(private jwt: JwtService, private prisma: PrismaService) {}

  async login(login: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { login } })
    if (!user) throw new NotFoundException('Usuário não encontrado')
    if (user.password !== password) throw new NotFoundException('Credenciais inválidas')
    const payload = { sub: user.id, login: user.login, scopes: user.scopes ?? '' }
    const token = await this.jwt.signAsync(payload, { secret: process.env.JWT_SECRET as string, expiresIn: '60s' })
    return { access_token: token, expiresIn: 60 }
  }
}
