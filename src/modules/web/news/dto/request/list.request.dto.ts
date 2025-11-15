import { IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { TournamentStatus } from 'src/common/schemas';

export enum NewsType {
  SPORTS = 'sports',
  EVENTS = 'events',
  ALL = 'all'
}

export class ListRequestDto {
  
  @IsString()
  @Transform(({ value }) => value?.trim() || '')
  @ApiPropertyOptional({
    description: 'Search text to filter results',
    example: 'Football',
  })
  search: string = '';

  
  @IsEnum(NewsType, { message: 'NewsType must be either sports or events' })
  @ApiPropertyOptional({
    description: 'Filter by gallery type',
    enum: NewsType,
    example: NewsType.SPORTS,
  })
  listType: NewsType;

  
  @IsNumber()
  @Type(() => Number)
  @ApiPropertyOptional({
    description: 'Number of records to skip (for pagination)',
    example: 0,
  })
  skip: number = 0;


  @IsNumber()
  @Type(() => Number)
  @ApiPropertyOptional({
    description: 'Maximum number of records to return (for pagination)',
    example: 10,
    maximum: 100,
  })
  limit: number = 10;
}
