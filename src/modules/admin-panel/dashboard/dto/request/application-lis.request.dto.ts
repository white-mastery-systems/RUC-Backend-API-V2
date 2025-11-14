import { IsNumber, IsOptional, IsString, Max } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class ApplicationListRequestDto {
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim() || '')
  @ApiProperty({ description: 'From date', example: 'dd/mm/yyyy', })
  from_date: string = '';

  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim() || '')
  @ApiProperty({ description: 'to date', example: 'dd/mm/yyyy', })
  to_date: string = '';

  
}