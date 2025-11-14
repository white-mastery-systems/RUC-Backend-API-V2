import { IsNumber, IsOptional, IsString, IsEnum, Max, IsMongoId } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { ListTypes, RequestStatus } from 'src/common/enums';

export class PatientListRequestDto {
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim() || '')
  @ApiProperty({ description: 'Search text', example: '', required: false })
  search: string = '';


  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'app user Id',
    example: 'all',
    required: false,
  })
  userId: string = 'all';

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'disease name',
    example: 'all',
    required: false,
  })
  disease: string = 'all';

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


export class ExportPatientListRequestDto {
  @IsOptional()
  @IsString()
  @Transform(({ value }) => value?.trim() || '')
  @ApiProperty({ description: 'Search text', example: '', required: false })
  search: string = '';


  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'app user Id',
    example: 'all',
    required: false,
  })
  userId: string = 'all';

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'disease name',
    example: 'all',
    required: false,
  })
  disease: string = 'all';

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'gender',
    example: 'all',
    required: false,
  })
  sex: string = 'all';
}
