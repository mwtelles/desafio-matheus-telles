import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'

export class BatchStatusResponseDto {
  @ApiProperty()
  id!: string

  @ApiProperty({ enum: ['waiting', 'active', 'completed', 'failed', 'delayed', 'paused'] })
  state!: string

  @ApiPropertyOptional({ description: 'Progresso do job (quando usado)' })
  progress?: number | object

  @ApiPropertyOptional({ description: 'Retorno do job quando concluído' })
  returnvalue?: unknown

  @ApiPropertyOptional({ description: 'Motivo da falha (se houver)' })
  failedReason?: string | null

  @ApiPropertyOptional()
  attemptsMade?: number

  @ApiPropertyOptional()
  finishedOn?: number | null

  @ApiPropertyOptional()
  processedOn?: number | null
}
