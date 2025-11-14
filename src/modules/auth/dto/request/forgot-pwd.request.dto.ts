import { IsEmail, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ForgotPasswordRequesstDto {
  @IsEmail()
  @IsNotEmpty()
  @ApiProperty({ description: 'Login email', example: 'johnson@example.com' })
  email: string;
}
