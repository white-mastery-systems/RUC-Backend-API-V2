import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginRequestDto {
  @IsEmail()
  @IsNotEmpty()
  @ApiProperty({ description: 'Login email', example: 'johnson@example.com' })
  email: string;

  @IsNotEmpty()
  @ApiProperty({ description: 'Login password', example: 'pass@123' })
  password: string;
}
