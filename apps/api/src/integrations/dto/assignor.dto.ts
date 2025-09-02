import { ApiProperty } from '@nestjs/swagger'
import { IsEmail, IsNotEmpty, IsString, IsUUID, MaxLength } from 'class-validator'

export class AssignorDto {
  @ApiProperty({ format: 'uuid', example: '7b6b1a24-7b9f-4f1c-91b1-9b6c3f7c5d10' })
  @IsUUID('4')
  id!: string

  @ApiProperty({ maxLength: 30, example: '12345678901' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  document!: string

  @ApiProperty({ maxLength: 140, example: 'cedente@example.com' })
  @IsEmail()
  @IsNotEmpty()
  @MaxLength(140)
  email!: string

  @ApiProperty({ maxLength: 20, example: '+5511999999999' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  phone!: string

  @ApiProperty({ maxLength: 140, example: 'Empresa XYZ Ltda' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(140)
  name!: string
}
