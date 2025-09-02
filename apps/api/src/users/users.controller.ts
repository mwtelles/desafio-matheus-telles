import { Body, Controller, Get, Param, Post } from '@nestjs/common'
import { ApiBadRequestResponse, ApiBearerAuth, ApiConflictResponse, ApiCreatedResponse, ApiNotFoundResponse, ApiOkResponse, ApiParam, ApiTags } from '@nestjs/swagger'
import { UsersService } from './users.service'
import { CreateUserDto } from './dto/create-user.dto'
import { Scopes } from '../auth/scopes.decorator'

@ApiTags('users')
@ApiBearerAuth()
@Controller('integrations/users')
export class UsersController {
  constructor(private service: UsersService) {}

  @Post()
  @Scopes('users:write')
  @ApiCreatedResponse({ schema: { example: { id: 'uuid', login: 'aprovame', scopes: '' } } })
  @ApiBadRequestResponse()
  @ApiConflictResponse({ description: 'user unique constraint' })
  create(@Body() dto: CreateUserDto) {
    return this.service.create(dto)
  }

  @Get(':login')
  @Scopes('users:read')
  @ApiParam({ name: 'login' })
  @ApiOkResponse({ schema: { example: { id: 'uuid', login: 'aprovame', scopes: '' } } })
  @ApiNotFoundResponse()
  find(@Param('login') login: string) {
    return this.service.findByLogin(login)
  }
}
