import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MinLength, MaxLength } from 'class-validator';

export class ChangePwdRequestDto {

  @ApiProperty({ description: 'Old password', minLength: 8, maxLength: 50, example: 'SecurePass123!' })
  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  @MaxLength(50)
  @Transform(({ value }) => value?.trim())
  oldPassword: string;

  @ApiProperty({ description: 'New password', minLength: 8, maxLength: 50, example: 'SecurePass123!' })
  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  @MaxLength(50)
  @Transform(({ value }) => value?.trim())
  newPassword: string;

}