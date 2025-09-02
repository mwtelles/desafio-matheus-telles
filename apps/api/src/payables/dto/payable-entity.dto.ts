import { ApiProperty } from '@nestjs/swagger'

export class PayableEntityDto {
  @ApiProperty({ format: 'uuid' }) id!: string
  @ApiProperty({ type: 'number' }) value!: number
  @ApiProperty({ format: 'date-time' }) emissionDate!: string
  @ApiProperty({ format: 'uuid' }) assignorId!: string
}
