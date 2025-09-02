import { Body, Controller, HttpCode, HttpStatus, Post, UnauthorizedException } from '@nestjs/common'
import { ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger'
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
  @ApiUnauthorizedResponse({ description: 'Não autorizado' })
  @ApiNotFoundResponse({ description: 'Usuário não encontrado' })
  @ApiOkResponse({ schema: { example: { access_token: 'token', expiresIn: 60 } } })
  async login(@Body() dto: LoginDto) {
    return this.service.login(dto.login, dto.password)
  }
}
