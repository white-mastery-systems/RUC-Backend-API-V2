import { IsNumber, IsOptional, IsString, Max } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { RequestStatus, RequestTypes } from 'src/common/enums';

export class HistoryListRequestDto {
  
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim())
  @ApiProperty({ description: 'Search text', example: '', required:false })
  search: string;

  // @IsEnum(RequestStatus)
  @IsOptional()
  @ApiProperty({
    description: 'Request Status',
    enum: RequestStatus,
  })
  requestStatus: RequestStatus;

  
  @Type(() => Number)
  @IsNumber()
  @ApiProperty({ description: 'Skip count', example: 0 })
  skip: number;

  
  @Type(() => Number)
  @IsNumber()
  @Max(100)
  @ApiProperty({ description: 'List count', maximum: 100, example: 10 })
  limit: number;

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim())
  @ApiProperty({
    description: 'Sort field with order',
    example: 'createdAt:desc',
  })
  sort: string;
}
