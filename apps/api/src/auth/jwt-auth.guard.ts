import { CanActivate, ExecutionContext, Injectable, UnauthorizedException, ForbiddenException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { Reflector } from '@nestjs/core'
import { IS_PUBLIC_KEY } from './public.decorator'
import { SCOPES_KEY } from './scopes.decorator'

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private jwt: JwtService, private reflector: Reflector) {}
  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [context.getHandler(), context.getClass()])
    if (isPublic) return true
    const req = context.switchToHttp().getRequest()
    const auth = req.headers['authorization'] as string
    if (!auth) throw new UnauthorizedException('Não autorizado')
    const [bearer, token] = auth.split(' ')
    if (!token || bearer?.toLowerCase() !== 'bearer') throw new UnauthorizedException('Não autorizado')
    let payload: any
    try {
      payload = this.jwt.verify(token, { secret: process.env.JWT_SECRET as string })
    } catch {
      throw new UnauthorizedException('Não autorizado')
    }
    const required = this.reflector.getAllAndOverride<string[]>(SCOPES_KEY, [context.getHandler(), context.getClass()]) || []
    if (required.length) {
      const userScopes = String(payload.scopes ?? '').split(',').map(s => s.trim()).filter(Boolean)
      const ok = required.every(s => userScopes.includes(s))
      if (!ok) throw new ForbiddenException('Permissão negada')
    }
    req.user = payload
    return true
  }
}
