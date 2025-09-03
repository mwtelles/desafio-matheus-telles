import { Body, Controller, Delete, Get, Param, Post, Put, Query } from '@nestjs/common'
import { ApiBadRequestResponse, ApiConflictResponse, ApiCreatedResponse, ApiNotFoundResponse, ApiOkResponse, ApiParam, ApiTags, ApiBearerAuth } from '@nestjs/swagger'
import { AssignorsService } from './assignors.service'
import { AssignorDto } from '../integrations/dto/assignor.dto'
import { UpdateAssignorDto } from './dto/update-assignor.dto'
import { ValidationErrorResponseDto } from '../common/dto/field-error.dto'
import { Scopes } from '../auth/scopes.decorator'

@ApiTags('assignor')
@ApiBearerAuth()
@Controller('integrations/assignor')
export class AssignorsController {
  constructor(private service: AssignorsService) {}

  @Post()
  @Scopes('assignor:write')
  @ApiCreatedResponse({ type: AssignorDto })
  @ApiBadRequestResponse({ type: ValidationErrorResponseDto })
  @ApiConflictResponse({ description: 'assignor unique constraint' })
  create(@Body() dto: AssignorDto) {
    return this.service.create(dto)
  }

  @Get()
  @Scopes('assignor:read')
  @ApiOkResponse({ type: AssignorDto, isArray: true })
  list(@Query('q') q?: string) {
    return this.service.findMany(q)
  }

  @Get(':id')
  @Scopes('assignor:read')
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: AssignorDto })
  @ApiNotFoundResponse()
  find(@Param('id') id: string) {
    return this.service.findById(id)
  }

  @Put(':id')
  @Scopes('assignor:write')
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: AssignorDto })
  @ApiBadRequestResponse({ type: ValidationErrorResponseDto })
  @ApiNotFoundResponse()
  @ApiConflictResponse({ description: 'assignor unique constraint' })
  update(@Param('id') id: string, @Body() dto: UpdateAssignorDto) {
    return this.service.update(id, dto)
  }

  @Delete(':id')
  @Scopes('assignor:write')
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ schema: { example: { id: '7b6b1a24-7b9f-4f1c-91b1-9b6c3f7c5d10' } } })
  @ApiNotFoundResponse()
  remove(@Param('id') id: string) {
    return this.service.remove(id)
  }
}
