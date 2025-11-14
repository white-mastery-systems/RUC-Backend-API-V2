import { IsMongoId } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class IsMongoIdDto {
  @ApiProperty({ description: 'MongoDB ObjectId' })
  @IsMongoId()
  @Transform(({ value }) => value?.trim())
  id: string;
}
