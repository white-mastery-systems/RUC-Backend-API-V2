import { Exclude, Expose } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

@Exclude() // Exclude all properties by default
export class LoginResponseDto {
  @Expose()
  @ApiProperty({ description: 'Login Token' })
  token: string;
}
