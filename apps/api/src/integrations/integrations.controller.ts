import { Body, Controller, Post, HttpCode, HttpStatus } from '@nestjs/common'
import { ApiBadRequestResponse, ApiOkResponse, ApiOperation, ApiTags, ApiBody } from '@nestjs/swagger'
import { PayableWithAssignorDto } from './dto/payable-with-assignor.dto'

@ApiTags('integrations')
@Controller('integrations')
export class IntegrationsController {
  @Post('payable')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Nível 1 – validação e eco dos dados' })
  @ApiOkResponse({ description: 'Dados válidos' })
  @ApiBadRequestResponse({ description: 'Erros de validação' })
  @ApiBody({
    type: PayableWithAssignorDto,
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
  createPayable(@Body() dto: PayableWithAssignorDto) {
    return dto
  }
}
