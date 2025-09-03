import { ApiProperty } from '@nestjs/swagger'

export class PayableListItemDto {
  @ApiProperty()
  id!: string

  @ApiProperty()
  value!: number

  @ApiProperty({ type: String, format: 'date-time' })
  emissionDate!: Date
}
