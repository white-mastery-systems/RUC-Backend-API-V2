import { IsNotEmpty, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class changePwdRequestDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    description: 'Password change auth token',
    example:
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2N2U4ZTg5ZjAzMTcxMjc1NjcxOTUzNDciLCJlbWFpbCI6InNhdGh5YUB3aGl0ZW1hc3RlcnkuY29tIiwibW9iaWxlIjoiOTg3NjU0MzIxMCIsImlhdCI6MTc0MzMyOTk3OH0.lxynpS4pqjKu4GtTSXJQ1pOd_WG8YRFAFtuEVF7D6u8',
  })
  token: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  @ApiProperty({ description: 'New password', example: 'Pass@123' })
  password: string;
}
