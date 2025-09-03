import { Body, Controller, Delete, Get, Param, Post, Put, Query } from '@nestjs/common'
import { ApiBadRequestResponse, ApiCreatedResponse, ApiNotFoundResponse, ApiOkResponse, ApiParam, ApiTags, ApiBearerAuth, ApiConflictResponse } from '@nestjs/swagger'
import { PayablesService } from './payables.service'
import { CreatePayableDto } from './dto/create-payable.dto'
import { UpdatePayableDto } from './dto/update-payable.dto'
import { PayableEntityDto } from './dto/payable-entity.dto'
import { ValidationErrorResponseDto } from '../common/dto/field-error.dto'
import { Scopes } from '../auth/scopes.decorator'
import { PayableListItemDto } from './dto/payable-list-item.dto'

@ApiTags('payable')
@ApiBearerAuth()
@Controller('integrations/payable')
export class PayablesController {
  constructor(private service: PayablesService) {}

  @Post()
  @Scopes('payable:write')
  @ApiCreatedResponse({ type: PayableEntityDto })
  @ApiBadRequestResponse({ type: ValidationErrorResponseDto })
  @ApiConflictResponse({ description: 'restrição de unicidade' })
  create(@Body() dto: CreatePayableDto) {
    return this.service.create(dto)
  }

  @Get()
  @Scopes('payable:read')
  @ApiOkResponse({ type: PayableListItemDto, isArray: true })
  list(@Query('q') q?: string) {
    return this.service.findMany(q)
  }

  @Get(':id')
  @Scopes('payable:read')
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: PayableEntityDto })
  @ApiNotFoundResponse()
  find(@Param('id') id: string) {
    return this.service.findById(id)
  }

  @Put(':id')
  @Scopes('payable:write')
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: PayableEntityDto })
  @ApiBadRequestResponse({ type: ValidationErrorResponseDto })
  @ApiNotFoundResponse()
  update(@Param('id') id: string, @Body() dto: UpdatePayableDto) {
    return this.service.update(id, dto)
  }

  @Delete(':id')
  @Scopes('payable:write')
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ schema: { example: { id: '3fa85f64-5717-4562-b3fc-2c963f66afa6' } } })
  @ApiNotFoundResponse()
  remove(@Param('id') id: string) {
    return this.service.remove(id)
  }
}
