import { ApiProperty } from '@nestjs/swagger';

export class StringResponseDto {
  @ApiProperty()
  status?: boolean;

  @ApiProperty()
  message: string;

  @ApiProperty()
  data?: string;
}
