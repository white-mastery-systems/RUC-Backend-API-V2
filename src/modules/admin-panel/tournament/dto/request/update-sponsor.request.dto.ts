import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsArray,
  ValidateNested,
  IsMongoId,
  IsOptional,
  IsNumber,
  IsUrl,
  IsBoolean,
} from 'class-validator';
import { Type, Transform } from 'class-transformer';

export class SponsorInfoDto {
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
  @Transform(({ value }) =>
    value === 'true' || value === true ? true : false,
  )
  @IsOptional()
  @IsBoolean()
  status?: boolean;
}

export class UpdateSponsorDto {
  @ApiProperty()
  @IsMongoId()
  tournamentId: string;

  @ApiProperty()
  @IsString()
  type: string;

  @ApiProperty()
  @IsNumber()
  rank: number;

  @ApiProperty({ type: [SponsorInfoDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SponsorInfoDto)
  images: SponsorInfoDto[];

  @ApiProperty({ type: [String] })
  @IsArray()
  @IsString({ each: true })
  fileNames: string[];
}
