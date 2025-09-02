import { Injectable } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'

@Injectable()
export class AuthService {
  constructor(private jwt: JwtService) {}
  async login(login: string, password: string) {
    if (login !== 'aprovame' || password !== 'aprovame') return null
    const token = await this.jwt.signAsync({ login }, { secret: process.env.JWT_SECRET as string, expiresIn: '60s' })
    return { access_token: token, expiresIn: 60 }
  }
}
