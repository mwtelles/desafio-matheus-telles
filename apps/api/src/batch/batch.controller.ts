import { Body, Controller, Get, HttpCode, HttpStatus, NotFoundException, Param, Post, Query } from '@nestjs/common'
import { ApiBadRequestResponse, ApiBearerAuth, ApiBody, ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger'
import { Scopes } from '../auth/scopes.decorator'
import { BatchService } from './batch.service'
import { BatchRequestDto } from './dto/batch-request.dto'
import { BatchStatusResponseDto } from './dto/batch-status.response'

@ApiTags('integrations')
@ApiBearerAuth()
@Controller('integrations/payable')
export class BatchController {
  constructor(private readonly batch: BatchService) {}

  @Post('batch')
  @Scopes('assignor:write', 'payable:write')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Enfileira criação em lote de pagáveis' })
  @ApiCreatedResponse({ schema: { example: { jobId: '123' } } })
  @ApiBadRequestResponse({ schema: { example: { errors: [{ field: 'items[0].payable.value', code: 'isPositive', message: 'value must be a positive number' }] } } })
  @ApiBody({
    schema: {
      example: {
        notifyEmail: 'ops@bankme.local',
        items: [
          {
            assignor: {
              id: '7b6b1a24-7b9f-4f1c-91b1-9b6c3f7c5d10',
              document: '12345678901',
              email: 'cedente@example.com',
              phone: '+5511999999999',
              name: 'Empresa XYZ Ltda'
            },
            payable: {
              id: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
              value: 123.45,
              emissionDate: '2025-09-02T00:33:41.202Z'
            }
          }
        ]
      }
    }
  })
  enqueue(@Body() dto: BatchRequestDto) {
    return this.batch.enqueueBatch(dto)
  }

  @Get('batch/:jobId/status')
  @Scopes('assignor:read', 'payable:read')
  @ApiOperation({ summary: 'Consulta o status de um job de batch' })
  @ApiParam({ name: 'jobId', required: true })
  @ApiOkResponse({ type: BatchStatusResponseDto })
  async status(@Param('jobId') jobId: string) {
    const res = await this.batch.getStatus(jobId)
    if (!res) throw new NotFoundException('Job não encontrado')
    return res
  }

  @Get('batch/dlq')
  @Scopes('assignor:read', 'payable:read')
  @ApiOperation({ summary: 'Lista itens na DLQ' })
  @ApiQuery({ name: 'limit', required: false, schema: { default: 50, minimum: 1, maximum: 200 } })
  async dlq(@Query('limit') limit = 50) {
    return this.batch.listDlq(Math.max(1, Math.min(Number(limit || 50), 200)))
  }
}
