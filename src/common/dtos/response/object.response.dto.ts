import { ApiProperty } from '@nestjs/swagger';

export class ObjectResponseDto<T> {
  @ApiProperty()
  status: boolean;

  @ApiProperty()
  message: string;

  data: T;

  constructor(message: string, data: T) {
    this.message = message;
    this.data = data;
  }
}
