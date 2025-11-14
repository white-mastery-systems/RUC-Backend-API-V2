import { IsString, IsEmail, IsOptional, IsBoolean, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { RequestStatus } from 'src/common/enums';

export class DeleteAccountRequestDto {
  @ApiProperty({
    description: 'Name of the user',
    example: 'John Doe'
  })
  @IsString()
  name: string;

  @ApiProperty({
    description: 'Email address of the user',
    example: 'john.doe@example.com'
  })
  @IsEmail()
  email: string;

  @ApiProperty({
    description: 'Mobile number of the user',
    example: '9876543210'
  })
  @IsString()
  mobile: string;

  @ApiProperty({
    description: 'messsge',
    example: ''
  })
  @IsString()
  message: string;
}

