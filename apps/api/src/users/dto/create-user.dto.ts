import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger'
import { IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from 'class-validator'

export class CreateUserDto {
  @ApiProperty() @IsString() @IsNotEmpty() @MaxLength(140)
  login!: string

  @ApiProperty() @IsString() @IsNotEmpty() @MinLength(4) @MaxLength(140)
  password!: string

  @ApiPropertyOptional({ description: 'Scopes separados por vírgula' })
  @IsOptional() @IsString() @MaxLength(500)
  scopes?: string
}
