import { Injectable } from '@nestjs/common';
import { StringResponseDto } from 'src/common/dtos';

@Injectable()
export class AppService {
  async getHello(): Promise<StringResponseDto> {
    return { message: '', data: 'Welcome to RUC Version 0.2' };
  }
}
