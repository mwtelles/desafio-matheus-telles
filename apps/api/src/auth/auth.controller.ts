import { Body, Controller, HttpCode, HttpStatus, Post, UnauthorizedException } from '@nestjs/common'
import { ApiOperation, ApiTags } from '@nestjs/swagger'
import { AuthService } from './auth.service'
import { LoginDto } from './dto/login.dto'
import { Public } from './public.decorator'

@ApiTags('integrations')
@Controller('integrations')
export class AuthController {
  constructor(private service: AuthService) {}
  @Post('auth')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Autenticação e emissão de JWT (60s)' })
  async login(@Body() dto: LoginDto) {
    const r = await this.service.login(dto.login, dto.password)
    if (!r) throw new UnauthorizedException('Não autorizado')
    return r
  }
}
