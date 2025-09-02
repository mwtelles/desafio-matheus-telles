import { ApiProperty } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import { IsDateString, IsNumber, IsUUID, Min } from 'class-validator'

export class CreatePayableDto {
  @ApiProperty({ format: 'uuid' })
  @IsUUID('4')
  id!: string

  @ApiProperty({ type: 'number', minimum: 0.01 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.01)
  value!: number

  @ApiProperty({ format: 'date-time' })
  @IsDateString()
  emissionDate!: string

  @ApiProperty({ format: 'uuid' })
  @IsUUID('4')
  assignorId!: string
}
