import { ApiPropertyOptional } from '@nestjs/swagger'
import { IsEmail, IsOptional, IsString, MaxLength } from 'class-validator'

export class UpdateAssignorDto {
  @ApiPropertyOptional({ maxLength: 30 })
  @IsOptional() @IsString() @MaxLength(30)
  document?: string

  @ApiPropertyOptional({ maxLength: 140 })
  @IsOptional() @IsEmail() @MaxLength(140)
  email?: string

  @ApiPropertyOptional({ maxLength: 20 })
  @IsOptional() @IsString() @MaxLength(20)
  phone?: string

  @ApiPropertyOptional({ maxLength: 140 })
  @IsOptional() @IsString() @MaxLength(140)
  name?: string
}
