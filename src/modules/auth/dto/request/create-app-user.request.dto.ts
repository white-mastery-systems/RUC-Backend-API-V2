import { IsString, IsEmail, IsOptional, IsBoolean, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { RequestStatus } from 'src/common/enums';

export class CreateAppUserDto {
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
    description: 'User password',
    example: 'securePassword123'
  })
  @IsString()
  password: string;

  @ApiProperty({
    description: 'Mobile number of the user',
    example: '9876543210'
  })
  @IsString()
  mobile: string;

  @ApiProperty({
    description: 'NMC ID of the user',
    example: 'NMC12345'
  })
  @IsString()
  nmcId: string;

  @ApiProperty({
    description: 'IADVL ID of the user',
    example: 'IADVL67890'
  })
  @IsString()
  iadvlId: string;

  @ApiProperty({
    description: 'IADVL ID of the user',
    example: 'Staff',
    default: true
  })
  @IsString()
  role: string;

  sessionKey?: string;
  requestStatus?: RequestStatus;
  isActive?: boolean;
}

