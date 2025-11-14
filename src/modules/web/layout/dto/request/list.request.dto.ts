import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { TournamentStatus } from 'src/common/schemas';
import { Transform, Type } from 'class-transformer';

export class ListRequestDto {
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim() || '')
  @ApiProperty({ description: 'Search text', example: '', required: false })
  search: string = '';

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  @ApiProperty({ description: 'Skip count', example: 0, required: false })
  skip: number = 0;

  @IsNumber()
  @IsOptional()
  @Type(() => Number)
  @ApiProperty({ description: 'List count', maximum: 100, example: 10, required: false })
  limit: number = 10;

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim() || 'createdAt:desc')
  @ApiProperty({
    description: 'Sort field with order',
    example: 'createdAt:desc',
    required: false,
  })
  sort: string = 'createdAt:desc';
}
