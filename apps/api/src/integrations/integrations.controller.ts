import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common'
import { ApiBadRequestResponse, ApiBody, ApiCreatedResponse, ApiOperation, ApiTags, ApiBearerAuth } from '@nestjs/swagger'
import { PayableWithAssignorDto } from './dto/payable-with-assignor.dto'
import { AssignorsService } from '../assignors/assignors.service'
import { PayablesService } from '../payables/payables.service'
import { CreateIntegrationResponseDto } from './dto/create-integration.response'
import { ValidationErrorResponseDto } from '../common/dto/field-error.dto'
import { Scopes } from '../auth/scopes.decorator'

@ApiTags('integrations')
@ApiBearerAuth()
@Controller('integrations')
export class IntegrationsController {
  constructor(private assignors: AssignorsService, private payables: PayablesService) {}

  @Post('payable/with-assignor')
  @Scopes('assignor:write', 'payable:write')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Cria cedente e pagável' })
  @ApiCreatedResponse({ type: CreateIntegrationResponseDto })
  @ApiBadRequestResponse({ type: ValidationErrorResponseDto })
  @ApiBody({
    schema: {
      example: {
        payable: {
          id: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
          value: 123.45,
          emissionDate: '2025-09-02T00:33:41.202Z'
        },
        assignor: {
          id: '7b6b1a24-7b9f-4f1c-91b1-9b6c3f7c5d10',
          document: '12345678901',
          email: 'cedente@example.com',
          phone: '+5511999999999',
          name: 'Empresa XYZ Ltda'
        }
      }
    }
  })
  async createPayable(@Body() dto: PayableWithAssignorDto) {
    const a = await this.assignors.upsert(dto.assignor)
    const p = await this.payables.create({ ...dto.payable, assignorId: a.id })
    return { payable: { ...p, emissionDate: p.emissionDate.toISOString() }, assignor: a }
  }
}
