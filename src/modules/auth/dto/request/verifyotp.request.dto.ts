import {
    IsEmail,
    IsNotEmpty,
    IsNumberString,
    MaxLength,
  } from 'class-validator';
  import { ApiProperty } from '@nestjs/swagger';
  
  export class OtpRequestDto {
    @IsNumberString()
    @IsNotEmpty()
    @MaxLength(6)
    @ApiProperty({ description: 'Login OTP', example: '123456' })
    otp: string;
  
    @IsEmail()
    @IsNotEmpty()
    @ApiProperty({ description: 'User Email', example: 'johnson@example.com' })
    email: string;
  }
  