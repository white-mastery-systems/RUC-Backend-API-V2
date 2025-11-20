import { IsString, IsOptional, IsNumber, IsBoolean, IsArray, IsEnum, IsDate, IsMongoId, min, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { HomeSectionType } from 'src/common/schemas/home-layout.schema';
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
  layoutId: string;
  
  @IsEnum(HomeSectionType)
  type: HomeSectionType;

  @Type(() => HeroSlideImageDto)
  heroImages?: HeroSlideImageDto[];

}


// ======================= About Section DTO =======================

export class AboutPhotoItemDto {

  @IsString()
  imageUrl: string;

  imageName
}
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
  
  @Type(() => AboutPhotoItemDto)
  images?: AboutPhotoItemDto[];
}

export class AboutSectionDto {

  @IsMongoId()
  _id: string;

  @IsMongoId()
  layoutId: string;
  
  @IsEnum(HomeSectionType)
  type: HomeSectionType;

  @IsNumber()
  @Min(1)
  rank?: number;

  @Type(() => AboutDto)
  aboutDetails: AboutDto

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
  _id: string;

  @IsMongoId()
  layoutId: string;
  
  @IsEnum(HomeSectionType)
  type: HomeSectionType;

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
  subTitle: string;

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
  _id: string;

  @IsMongoId()
  layoutId: string;
  
  @IsEnum(HomeSectionType)
  type: HomeSectionType;


  @Type(() => PhotoItemDto)
  photos?: PhotoItemDto[];

}

// ======================= RUC MOVEMENT DTO =======================
export class RucMovementCardDto {
  @IsString()
  title: string; // e.g., "Register"

  @IsString()
  description: string; // e.g., "Show your game — register today..."

  @IsString()
  buttonLabel: string; // e.g., "Join Now"

  @IsString()
  buttonLink: string; // e.g., "/register"
}

export class RucMovementDto {
  @IsString()
  heading: string; // e.g., "JOIN RUC MOVEMENT"

  @IsOptional()
  @IsString()
  subheading?: string; // e.g., "Experience the power of sport..."

  @IsOptional()
  @IsString()
  backgroundImage?: string; // background banner image

  @IsOptional()
  @IsString()
  backgroundImageName?: string; // image file name if uploaded

  @IsOptional()
  @IsString()
  mainButtonLabel?: string; // e.g., "Follow & Watch"

  @IsOptional()
  @IsString()
  mainButtonLink?: string; // e.g., "/follow"

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RucMovementCardDto)
  cards: RucMovementCardDto[];
}

export class RucMovementSectionDto {
  @IsMongoId()
  _id: string;
  @IsMongoId()
  layoutId: string;

  @IsEnum(HomeSectionType)
  type: HomeSectionType;

  @IsOptional()
  @IsNumber()
  rank?: number;

  @ValidateNested()
  @Type(() => RucMovementDto)
  rucMovementDetails: RucMovementDto;
}

// ======================= NEWS & EVENTS DTO =======================
export class NewsEventsDto {
  @IsString()
  sectionTitle: string; // e.g., "NEWS & EVENTS"

  @IsOptional()
  @IsString()
  sectionSubtitle?: string; // e.g., "Stay updated with the latest news..."

  @IsOptional()
  @IsNumber()
  rank?: number;
}

export class NewsEventsSectionDto {
  @IsMongoId()
  _id: string;
  @IsMongoId()
  layoutId: string;

  @IsEnum(HomeSectionType)
  type: HomeSectionType;

  @IsOptional()
  @IsNumber()
  rank?: number;

  @ValidateNested()
  @Type(() => NewsEventsDto)
  newsEventsDetails: NewsEventsDto;
}

export class UpdateHomeSectionParamsDto {
  @ApiProperty()
  @IsMongoId()
  @Type(() => String)
  id: string;

  @ApiProperty()
  @IsMongoId()
  sectionId: string;
}
