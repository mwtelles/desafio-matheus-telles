import { ApiProperty } from '@nestjs/swagger'
import { PayableEntityDto } from '../../payables/dto/payable-entity.dto'
import { AssignorDto } from './assignor.dto'

export class CreateIntegrationResponseDto {
  @ApiProperty({ type: PayableEntityDto }) payable!: PayableEntityDto
  @ApiProperty({ type: AssignorDto }) assignor!: AssignorDto
}
