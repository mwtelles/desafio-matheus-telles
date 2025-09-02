import { ApiProperty } from '@nestjs/swagger'
import { IsDateString, IsNumber, IsUUID, Min } from 'class-validator'
import { Type } from 'class-transformer'

export class PayableCoreDto {
  @ApiProperty({ format: 'uuid', example: '3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  @IsUUID('4')
  id!: string

  @ApiProperty({ type: 'number', minimum: 0.01, example: 123.45 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  value!: number

  @ApiProperty({ format: 'date-time', example: '2025-09-02T00:33:41.202Z' })
  @IsDateString()
  emissionDate!: string
}
