import {
    IsNotEmpty,
    IsString,
    MaxLength,
    IsNumberString,
    IsOptional,
  } from 'class-validator';
  import { Transform } from 'class-transformer';
  import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
  
  export class UpdateProfileRequestDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(50)
    @Transform(({ value }) => value.trim())
    @ApiProperty({ description: 'Name', example: 'Test Name', maxLength: 50 })
    name: string;
  
    @IsNumberString()
    @IsNotEmpty()
    @MaxLength(15)
    @ApiProperty({
      description: 'Mobile Number',
      example: '9876543210',
      type: String,
    })
    mobile: string;
  
    @ApiPropertyOptional({
      description: 'Password',
      example: 'test@123',
      type: String,
    })
    password?: string;
  
    @IsOptional()
    profile: string;
  
    @ApiProperty({ type: 'string', format: 'binary' })
    files: any;

    _id: string;
  }
  