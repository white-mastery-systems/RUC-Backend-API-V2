import {
  IsString,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsArray,
  IsEnum,
  IsMongoId,
  Min,
  ValidateNested,
} from 'class-validator';

import { Type } from 'class-transformer';
import { HomeSectionType } from 'src/common/schemas/home-layout.schema';
import { ApiProperty } from '@nestjs/swagger';

//hero section
export class HeroSlideDto {
  @IsString()
  desktopImage: string;

  @IsString()
  mobileImage: string;

  @IsOptional()
  @IsString()
  heading?: string;

  @IsOptional()
  @IsString()
  subheading?: string;

  @IsOptional()
  @IsString()
  primaryButtonText?: string;

  @IsOptional()
  @IsString()
  primaryButtonLink?: string;

  @IsOptional()
  @IsString()
  secondaryButtonText?: string;

  @IsOptional()
  @IsString()
  secondaryButtonLink?: string;

  @IsOptional()
  @IsString()
  tertiaryButtonText?: string;

  @IsOptional()
  @IsString()
  tertiaryButtonLink?: string;

  @IsNumber()
  rank: number;
}

//about section
export class AboutPhotoItemDto {
  @IsString()
  imageUrl: string;
}

export class AboutSectionDto {
  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  primaryButtonText?: string;

  @IsOptional()
  @IsString()
  primaryButtonLink?: string;

  @IsOptional()
  @IsString()
  secondaryButtonText?: string;

  @IsOptional()
  @IsString()
  secondaryButtonLink?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AboutPhotoItemDto)
  images?: AboutPhotoItemDto[];
}

//cta section
export class CtaMainButtonDto {
  @IsString()
  label: string;

  @IsString()
  link: string;
}

export class CtaCardDto {
  @IsString()
  title: string;

  @IsString()
  description: string;

  @IsString()
  buttonLabel: string;

  @IsString()
  buttonLink: string;
}

export class CtaSectionDto {
  @ValidateNested()
  @Type(() => CtaMainButtonDto)
  mainButton: CtaMainButtonDto;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CtaCardDto)
  cards: CtaCardDto[];

  @IsOptional()
  @IsString()
  backgroundImage?: string;
}

//photo gallery section
export class PhotoItemDto {
  @IsString()
  title: string;

  @IsString()
  imageUrl: string;

  @IsNumber()
  rank: number;
}

//video gallery section
export class VideoItemDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  subTitle?: string;

  @IsString()
  videoUrl: string;

  @IsOptional()
  @IsString()
  thumbnailUrl?: string;

  @IsNumber()
  rank: number;
}

export class PosterCardItemDto {
  @IsString()
  title: string;

  @IsString()
  description: string;

  @IsString()
  dateTime: string;

  @IsString()
  imageUrl: string;

  @IsOptional()
  @IsString()
  primaryButtonText?: string;

  @IsOptional()
  @IsString()
  primaryButtonLink?: string;

  @IsOptional()
  @IsString()
  secondaryButtonText?: string;

  @IsOptional()
  @IsString()
  secondaryButtonLink?: string;

  @IsNumber()
  rank: number;
}

//base section
export class BaseSectionDto {
  @IsMongoId()
  layoutId: string;

  @IsOptional()
  @IsMongoId()
  _id?: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  heading?: string;

  @IsOptional()
  @IsString()
  subheading?: string;

  @IsEnum(HomeSectionType)
  type?: HomeSectionType;

  @IsNumber()
  @Min(1)
  rank: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}


export class SaveHomeLayoutSectionDto extends BaseSectionDto {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => HeroSlideDto)
  heroImages?: HeroSlideDto[];

  @IsOptional()
  @ValidateNested()
  @Type(() => AboutSectionDto)
  aboutDetails?: AboutSectionDto;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PosterCardItemDto)
  posterCards?: PosterCardItemDto[];

  @IsOptional()
  @ValidateNested()
  @Type(() => CtaSectionDto)
  ctaDetails?: CtaSectionDto;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PhotoItemDto)
  photos?: PhotoItemDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => VideoItemDto)
  videos?: VideoItemDto[];
}

//params dto
export class UpdateHomeSectionParamsDto {
  @ApiProperty()
  @IsMongoId()
  id: string;

  @ApiProperty()
  @IsMongoId()
  sectionId: string;
}
