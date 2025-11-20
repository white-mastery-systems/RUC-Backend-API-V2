import { IsString, IsOptional, IsNumber, IsBoolean, IsArray, IsEnum, IsDate, IsMongoId, min, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { EventSectionType } from 'src/common/schemas/events-layout.schema';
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
  _id: string;
  
  @IsMongoId()
  sportId: string;

  @IsMongoId()
  layoutId: string;
  
  @IsEnum(EventSectionType)
  type: EventSectionType;

  @Type(() => HeroSlideImageDto)
  heroImages?: HeroSlideImageDto[];

}

// ======================= Event Day DTO =======================
export class EventDayDto {
  @IsString()
  date: string; // "26 September 2025"

  @IsString()
  time: string; // "9:30 PM"

  @IsString()
  name: string; // "RUC Music Festival"

  @IsNumber()
  day: number; // 1, 2, 3

  @IsOptional()
  @IsString()
  imageUrl: string; // performer image URL/path

  @IsOptional()
  @IsString()
  imageName: string; // performer image URL/path

  @IsOptional()
  @IsString()
  description?: string;
}

// ======================= Event Details DTO =======================
export class EventDetailsDto {
  @IsString()
  heading: string; // "MUSIC FESTIVAL"

  @IsOptional()
  @IsString()
  description?: string; // optional section description

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EventDayDto)
  eventDays: EventDayDto[];
}

// ======================= Event Section DTO =======================
export class EventDetailsSectionDto {

  @IsMongoId()
  _id: string;

  @IsMongoId()
  sportId: string;

  @IsMongoId()
  layoutId: string;

  @IsEnum(EventSectionType)
  type: EventSectionType;

  @IsOptional()
  @IsNumber()
  @Min(1)
  rank?: number;

  @ValidateNested()
  @Type(() => EventDetailsDto)
  eventDetails: EventDetailsDto;
}

// ======================= Sponsor Details DTO =======================
export class SponsorDetailsDto {
  @IsString()
  heading: string; // "MUSIC FESTIVAL"

  @IsOptional()
  @IsString()
  description?: string; // "Get ready for a spectacular three-day..."

  @IsOptional()
  @IsString()
  logoUrl: string; // sponsor logo path or URL

  @IsOptional()
  @IsString()
  logoName: string
}

export class SponsorDetailsSectionDto {
  @IsMongoId()
  sportId: string;

  @IsMongoId()
  layoutId: string;

  @IsEnum(EventSectionType)
  type: EventSectionType;

  @IsOptional()
  @IsNumber()
  @Min(1)
  rank?: number;

  @ValidateNested()
  @Type(() => SponsorDetailsDto)
  sponsorDetails: SponsorDetailsDto;

  @IsMongoId()
  _id: string;  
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
  layoutId: string;
  
  @IsEnum(EventSectionType)
  type: EventSectionType;

  @IsNumber()
  @Min(1)
  rank?: number;

  @Type(() => PhotoItemDto)
  photos?: PhotoItemDto[];

  @IsMongoId()
  _id: string;  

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
  layoutId: string;
  
  @IsEnum(EventSectionType)
  type: EventSectionType;

  @IsNumber()
  @Min(1)
  rank?: number;

  @Type(() => PhotoItemDto)
  photos?: PhotoItemDto[];

  @IsMongoId()
  _id: string;  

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

  @IsOptional()
  @IsString()
  backgroundColor?: string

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
  layoutId: string;
  
  @IsEnum(EventSectionType)
  type: EventSectionType;

  @IsNumber()
  @Min(1)
  rank?: number;

  @Type(() => CtaBandDto)
  ctaBand: CtaBandDto

  @IsMongoId()
  _id: string;

}


export class UpdateEventSectionParamsDto {
  @ApiProperty()
  @IsMongoId()
  @Type(() => String)
  id: string;

  @ApiProperty()
  @IsString()
  sectionId: string;
}
