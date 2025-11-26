import { IsNumber, IsOptional, IsString, IsEnum, Max } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { ListTypes, RequestStatus } from 'src/common/enums';

export class GalleryListRequestDto {
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim() || '')
  @ApiProperty({ description: 'Search text', example: '', required: false })
  search: string = '';

  @IsEnum(['active', 'inactive', 'all'])
  @ApiProperty({
    description: 'List type',
    enum: ['active', 'inactive', 'all'],
    example: 'all',
  })
  listType: string;

  @IsEnum(['sports', 'events', 'all'])
  @ApiProperty({
    description: 'List type',
    enum: ['sports', 'events', 'all'],
    example: 'all',
  })
  galleryType: string;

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
