import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsArray, ValidateNested, IsMongoId, IsOptional, IsNumber, IsUrl, IsBoolean } from 'class-validator';
import { Type } from 'class-transformer';

export class SponsorInfoDto {
  @ApiProperty({ example: 'Nike', description: 'Sponsor name' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'uploads/nike-logo.png', description: 'Sponsor logo path' })
  @IsString()
  @IsOptional()
  logo: string;

  @ApiProperty({ example: 'https://www.nike.com', description: 'Sponsor website URL' })
  @IsUrl()
  @IsOptional()
  website: string;

  @ApiProperty({ example: 'ture', description: 'Sponsor status' })
  @IsBoolean()
  @IsNotEmpty()
  status?: string;

}

export class UpdateSponsorDto {
  @ApiProperty({ example: '6704b5a1a8a9f3a84b5e5c32' })
  @IsMongoId()
  @IsNotEmpty()
  tournamentId: string;

  @ApiProperty({ example: 'Title Sponsor' })
  @IsString()
  @IsNotEmpty()
  type: string;

  @ApiProperty({ example: 1 })
  @IsNumber()
  @IsNotEmpty()
  rank: number;

  @ApiProperty({
    type: [SponsorInfoDto]
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SponsorInfoDto)
  images: SponsorInfoDto[];
}
