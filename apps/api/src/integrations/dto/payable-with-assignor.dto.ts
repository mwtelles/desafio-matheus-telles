import { ApiProperty } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import { IsDefined, ValidateNested } from 'class-validator'
import { AssignorDto } from './assignor.dto'
import { PayableCoreDto } from './payable.dto'

export class PayableWithAssignorDto {
  @ApiProperty({ type: PayableCoreDto })
  @IsDefined()
  @ValidateNested()
  @Type(() => PayableCoreDto)
  payable!: PayableCoreDto

  @ApiProperty({ type: AssignorDto })
  @IsDefined()
  @ValidateNested()
  @Type(() => AssignorDto)
  assignor!: AssignorDto
}
