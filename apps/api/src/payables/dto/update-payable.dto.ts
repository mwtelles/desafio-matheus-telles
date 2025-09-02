import { ApiPropertyOptional } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import { IsDateString, IsNumber, IsOptional, IsUUID, Min } from 'class-validator'

export class UpdatePayableDto {
  @ApiPropertyOptional({ type: 'number', minimum: 0.01 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  value?: number

  @ApiPropertyOptional({ format: 'date-time' })
  @IsOptional()
  @IsDateString()
  emissionDate?: string

  @ApiPropertyOptional({ format: 'uuid' })
  @IsOptional()
  @IsUUID('4')
  assignorId?: string
}
