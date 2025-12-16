import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsArray,
  ValidateNested,
  IsMongoId,
  IsOptional,
  IsNumber,
  IsBoolean,
} from 'class-validator';
import { Type, Transform } from 'class-transformer';

export class SponsorInfoDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  _id?: string;

  @ApiProperty({ example: 'Nike' })
  @Transform(({ value }) => (Array.isArray(value) ? value[0] : value))
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  logo?: string;

  @ApiProperty({ example: 'https://www.nike.com', required: false })
  @IsOptional()
  @IsString()
  website?: string;

  @ApiProperty({ example: true, required: false })
  @Transform(({ value }) => {
    if (typeof value === 'boolean') return value;
    if (value === 'true' || value === 1 || value === '1') return true;
    return false;
  })
  @IsOptional()
  @IsBoolean()
  status?: boolean;

  @ApiProperty({ example: 0, required: false })
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return -1;
    const num = Number(value);
    return isNaN(num) ? -1 : num;
  })
  @IsOptional()
  @IsNumber()
  fileIndex?: number;
}

export class UpdateSponsorDto {
  @ApiProperty()
  @IsMongoId()
  tournamentId: string;

  @ApiProperty()
  @IsString()
  type: string;

  @ApiProperty()
  @Transform(({ value }) => {
    if (typeof value === 'number') return value;
    const num = Number(value);
    return isNaN(num) ? 1 : num;
  })
  @IsNumber()
  rank: number;

  @ApiProperty({ type: [SponsorInfoDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SponsorInfoDto)
  images: SponsorInfoDto[];

  @ApiProperty({ type: [String], required: false })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  fileNames?: string[];
}