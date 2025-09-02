import { ApiProperty } from '@nestjs/swagger'

export class FieldErrorDto {
  @ApiProperty() field!: string
  @ApiProperty() code!: string
  @ApiProperty() message!: string
}

export class ValidationErrorResponseDto {
  @ApiProperty({ type: [FieldErrorDto] })
  errors!: FieldErrorDto[]
}
