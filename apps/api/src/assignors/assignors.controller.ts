import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common'
import { ApiBadRequestResponse, ApiBearerAuth, ApiConflictResponse, ApiCreatedResponse, ApiNotFoundResponse, ApiOkResponse, ApiParam, ApiTags } from '@nestjs/swagger'
import { AssignorsService } from './assignors.service'
import { AssignorDto } from '../integrations/dto/assignor.dto'
import { UpdateAssignorDto } from './dto/update-assignor.dto'
import { ValidationErrorResponseDto } from '../common/dto/field-error.dto'

@ApiTags('assignor')
@ApiBearerAuth()
@Controller('integrations/assignor')
export class AssignorsController {
  constructor(private service: AssignorsService) {}

  @Post()
  @ApiCreatedResponse({ type: AssignorDto })
  @ApiBadRequestResponse({ type: ValidationErrorResponseDto })
  @ApiConflictResponse({ description: 'assignor unique constraint' })
  create(@Body() dto: AssignorDto) {
    return this.service.create(dto)
  }

  @Get(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: AssignorDto })
  @ApiNotFoundResponse()
  find(@Param('id') id: string) {
    return this.service.findById(id)
  }

  @Put(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ type: AssignorDto })
  @ApiBadRequestResponse({ type: ValidationErrorResponseDto })
  @ApiNotFoundResponse()
  @ApiConflictResponse({ description: 'assignor unique constraint' })
  update(@Param('id') id: string, @Body() dto: UpdateAssignorDto) {
    return this.service.update(id, dto)
  }

  @Delete(':id')
  @ApiParam({ name: 'id', format: 'uuid' })
  @ApiOkResponse({ schema: { example: { id: '7b6b1a24-7b9f-4f1c-91b1-9b6c3f7c5d10' } } })
  @ApiNotFoundResponse()
  remove(@Param('id') id: string) {
    return this.service.remove(id)
  }
}
