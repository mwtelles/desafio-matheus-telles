import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common'
import { ApiBadRequestResponse, ApiBearerAuth, ApiCreatedResponse, ApiNotFoundResponse, ApiOkResponse, ApiParam, ApiTags } from '@nestjs/swagger'
import { PayablesService } from './payables.service'
import { CreatePayableDto } from './dto/create-payable.dto'
import { UpdatePayableDto } from './dto/update-payable.dto'
import { PayableEntityDto } from './dto/payable-entity.dto'
import { ValidationErrorResponseDto } from '../common/dto/field-error.dto'

@ApiTags('payable')
@ApiBearerAuth()
@Controller('integrations/payable')
export class PayablesController {
  constructor(private service: PayablesService) {}

  @Post()
  @ApiCreatedResponse({ type: PayableEntityDto })
  @ApiBadRequestResponse({ type: ValidationErrorResponseDto })
  create(@Body() dto: CreatePayableDto) {
    return this.service.create(dto)
  }

  @Get(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: PayableEntityDto })
  @ApiNotFoundResponse()
  find(@Param('id') id: string) {
    return this.service.findById(id)
  }

  @Put(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: PayableEntityDto })
  @ApiBadRequestResponse({ type: ValidationErrorResponseDto })
  @ApiNotFoundResponse()
  update(@Param('id') id: string, @Body() dto: UpdatePayableDto) {
    return this.service.update(id, dto)
  }

  @Delete(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ schema: { example: { id: '3fa85f64-5717-4562-b3fc-2c963f66afa6' } } })
  @ApiNotFoundResponse()
  remove(@Param('id') id: string) {
    return this.service.remove(id)
  }
}
