import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import { IsArray, ArrayMaxSize, IsEmail, IsOptional, ValidateNested } from 'class-validator'
import { PayableWithAssignorDto } from '../../integrations/dto/payable-with-assignor.dto'

export class BatchRequestDto {
  @ApiProperty({ type: [PayableWithAssignorDto] })
  @IsArray()
  @ArrayMaxSize(10_000)
  @ValidateNested({ each: true })
  @Type(() => PayableWithAssignorDto)
  items!: PayableWithAssignorDto[]

  @ApiPropertyOptional({ description: 'E-mail de notificação do lote' })
  @IsOptional()
  @IsEmail()
  notifyEmail?: string
}
