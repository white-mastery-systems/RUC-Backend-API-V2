import { IsString, IsOptional, IsNumber, IsBoolean, IsArray, IsEnum, IsDate, IsMongoId, min, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { SectionType } from 'src/common/schemas/sports-layouts.schema';
import { ApiProperty } from '@nestjs/swagger';

//SECTIONS
// ======================= Hero Slide DTO =======================
export class HeroSlideImageDto {
  @IsOptional()
  @IsString()
  desktopImage: string;

  @IsOptional()
  @IsString()
  mobileImage: string;

  @IsOptional()
  @IsString()
  desktopImageName: string;

  @IsOptional()
  @IsString()
  mobileImageName: string;

  @IsString()
  heading?: string;

  @IsString()
  subheading?: string;

  @IsString()
  primaryButtonText?: string;

  @IsString()
  primaryButtonLink?: string;

  @IsString()
  secondaryButtonText?: string;

  @IsString()
  secondaryButtonLink?: string;

  @IsString()
  tertiaryButtonText?: string;

  @IsString()
  tertiaryButtonLink?: string;

  @IsNumber()
  @Min(1)
  rank?: number;
}

export class HeroSlideRequestDto {

  @IsMongoId()
  sportId: string;
  @IsMongoId()
  _id: string;
  @IsMongoId()
  layoutId: string;
  
  @IsEnum(SectionType)
  type: SectionType;

  @Type(() => HeroSlideImageDto)
  heroImages?: HeroSlideImageDto[];

}


// ======================= Counter Section DTO =======================
export class CounterDto {

  @IsMongoId()
  sportId: string;
  @IsMongoId()
  _id: string;
  @IsMongoId()
  layoutId: string;

  @IsEnum(SectionType)
  type: SectionType;

  @IsNumber()
  @Min(1)
  rank?: number;

  @IsString()
  heading: string;

  @IsOptional()
  @IsString()
  subHeading?: string;

  @Type(() => Date)
  @IsDate()
  startDate?: Date;

  @Type(() => Date)
  @IsDate()
  endDate?: Date;

  @IsString()
  primaryButtonText: string;

  @IsString()
  primaryButtonLink: string;

  @IsOptional()
  @IsString()
  secondaryButtonText?: string;

  @IsOptional()
  @IsString()
  secondaryButtonLink?: string;
}

export class CounterSectionDto {
  @IsMongoId()
  sportId: string;
  @IsMongoId()
  _id: string;
  @IsMongoId()
  layoutId: string;
  
  @IsEnum(SectionType)
  type: SectionType;

  @IsNumber()
  @Min(1)
  rank?: number;

  @Type(() => CounterDto)
  counterDetails: CounterDto

}

// ======================= Tournament Details DTO =======================
export class TournamentDetailsDto {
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
  imageUrl?: string;
}

export class TournamentDetailsSectionDto {
  @IsMongoId()
  sportId: string;
  @IsMongoId()
  _id: string;
  @IsMongoId()
  layoutId: string;
  
  @IsEnum(SectionType)
  type: SectionType;

  @IsNumber()
  @Min(1)
  rank?: number;

  @Type(() => TournamentDetailsDto)
  tournamentDetails: TournamentDetailsDto

}

// ======================= Player List DTO =======================
export class playerListSectionDto {
  @IsMongoId()
  sportId: string;
  @IsMongoId()
  _id: string;
  @IsMongoId()
  layoutId: string;
  
  @IsEnum(SectionType)
  type: SectionType;

  @IsNumber()
  @Min(1)
  rank?: number;

}


// ======================= About Section DTO =======================
export class AboutDto {
  @IsOptional()
  @IsString()
  title?: string;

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
}

export class AboutSectionDto {
  @IsMongoId()
  sportId: string;
  @IsMongoId()
  _id: string;
  @IsMongoId()
  layoutId: string;
  
  @IsEnum(SectionType)
  type: SectionType;

  @IsNumber()
  @Min(1)
  rank?: number;

  @Type(() => AboutDto)
  aboutDetails: AboutDto

}

// ======================= Handbook DTO =======================
export class HandBookDto {
  @IsString()
  heading: string;

  @IsOptional()
  @IsString()
  subHeading?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;

  imageName: string;
  handBookName: string;

  @IsOptional()
  @IsString()
  handBookUrl?: string;

  @IsArray()
  @IsString({ each: true })
  points: string[];

  @IsOptional()
  @IsString()
  buttonText?: string;

  @IsOptional()
  @IsString()
  buttonLink?: string;
}

export class HandBookSectionDto {
  @IsMongoId()
  sportId: string;
  @IsMongoId()
  _id: string;
  @IsMongoId()
  layoutId: string;
  
  @IsEnum(SectionType)
  type: SectionType;

  @IsNumber()
  @Min(1)
  rank?: number;

  @Type(() => HandBookDto)
  handBookDetails: HandBookDto

}

// ======================= sponsors DTO =======================
export class SponsorsSectionDto {
  @IsMongoId()
  sportId: string;
  @IsMongoId()
  _id: string;
  @IsMongoId()
  layoutId: string;
  
  @IsEnum(SectionType)
  type: SectionType;

  @IsNumber()
  @Min(1)
  rank?: number;

}


// ======================= Photo Item DTO =======================
export class PhotoItemDto {
  @IsString()
  title: string;

  @IsString()
  imageUrl: string;

  imageName: string

  @IsOptional()
  @IsString()
  caption?: string;

  @IsNumber()
  rank: number;
}

export class PhotoSectionDto {
  @IsMongoId()
  sportId: string;
  @IsMongoId()
  _id: string;
  @IsMongoId()
  layoutId: string;
  
  @IsEnum(SectionType)
  type: SectionType;

  @IsNumber()
  @Min(1)
  rank?: number;

  @Type(() => PhotoItemDto)
  photos?: PhotoItemDto[];

}


// ======================= Video Item DTO =======================
export class VideoItemDto {
  @IsString()
  title: string;

  @IsString()
  videoUrl: string;
  videoName: string

  @IsOptional()
  @IsString()
  thumbnailUrl?: string;

  @IsOptional()
  @IsNumber()
  duration?: number;

  @IsNumber()
  rank: number;
}

export class VideoSectionDto {
  @IsMongoId()
  sportId: string;
  @IsMongoId()
  _id: string;
  @IsMongoId()
  layoutId: string;
  
  @IsEnum(SectionType)
  type: SectionType;

  @IsNumber()
  @Min(1)
  rank?: number;

  @Type(() => PhotoItemDto)
  photos?: PhotoItemDto[];

}


// ======================= CTA Band DTO =======================
export class CtaBandDto {
  @IsString()
  heading: string;

  @IsOptional()
  @IsString()
  subheading?: string;

  @IsOptional()
  @IsString()
  backgroundImage?: string;

  backgroundImageName: string

  @IsString()
  primaryButtonText: string;

  @IsString()
  primaryButtonLink: string;

  @IsOptional()
  @IsString()
  secondaryButtonText?: string;

  @IsOptional()
  @IsString()
  secondaryButtonLink?: string;
}


export class CtaBandSectionDto {
  @IsMongoId()
  sportId: string;
  @IsMongoId()
  _id: string;
  @IsMongoId()
  layoutId: string;
  
  @IsEnum(SectionType)
  type: SectionType;

  @IsNumber()
  @Min(1)
  rank?: number;

  @Type(() => CtaBandDto)
  ctaBand: CtaBandDto

}


export class SportLayoutSectionParamsDto {
  @ApiProperty()
  @IsMongoId()
  @Type(() => String)
  id: string;

  @ApiProperty()
  @IsMongoId()
  sectionId: string;
}
