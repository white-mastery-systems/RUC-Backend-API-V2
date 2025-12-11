import { IsOptional, IsString, IsNumber, IsArray, IsMongoId, IsEnum, ValidateNested, Min, IsBoolean } from "class-validator";
import { Transform, Type } from "class-transformer";
import { EventSectionType } from 'src/common/schemas/events-layout.schema';

//SECTIONS
export class HeroSlideImageDto {
  @IsString() desktopImage: string;
  @IsString() mobileImage: string;

  @IsOptional() @IsString() heading?: string;
  @IsOptional() @IsString() subheading?: string;

  @IsOptional() @IsString() primaryButtonText?: string;
  @IsOptional() @IsString() primaryButtonLink?: string;
  @IsOptional() @IsString() secondaryButtonText?: string;
  @IsOptional() @IsString() secondaryButtonLink?: string;
  @IsOptional() @IsString() tertiaryButtonText?: string;
  @IsOptional() @IsString() tertiaryButtonLink?: string;
  @IsNumber() @Min(1) rank: number;

  @IsOptional() @IsBoolean() isActive?: boolean;
}

export class CounterPayloadDto {
  @IsString() heading: string;
  @IsOptional() @IsString() subHeading?: string;

  @IsOptional()
  @Type(() => Date)
  startDate?: Date;

  @IsOptional()
  @Type(() => Date)
  endDate?: Date;

  @IsString() primaryButtonText: string;
  @IsString() primaryButtonLink: string;

  @IsOptional() @IsString() secondaryButtonText?: string;
  @IsOptional() @IsString() secondaryButtonLink?: string;
}

export class EventDetailsPayloadDto {
  @IsOptional() @IsString() primaryButtonText?: string;
  @IsOptional() @IsString() primaryButtonLink?: string;
  @IsOptional() @IsString() secondaryButtonText?: string;
  @IsOptional() @IsString() secondaryButtonLink?: string;
  @IsOptional() @IsString() imageUrl?: string;
}

export class AboutPayloadDto {
  @IsOptional() @IsString() title?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() primaryButtonText?: string;
  @IsOptional() @IsString() primaryButtonLink?: string;
  @IsOptional() @IsString() secondaryButtonText?: string;
  @IsOptional() @IsString() secondaryButtonLink?: string;
}

export class SponsorsPayloadDto {
  @IsOptional() @IsString() heading?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() logoUrl?: string;
}

export class PhotoItemDto {
  @IsString() title: string;
  @IsString() imageUrl: string;
  @IsOptional() @IsString() caption?: string;
  @IsNumber() rank: number;
}

export class VideoItemDto {
  @IsString() title: string;
  @IsString() videoUrl: string;
  @IsOptional() @IsString() thumbnailUrl?: string;
  @IsOptional() @IsNumber() duration?: number;
  @IsNumber() rank: number;
}

export class CtaBandPayloadDto {
  @IsString() heading: string;
  @IsOptional() @IsString() subheading?: string;
  @IsOptional() @IsString() backgroundImage?: string;
  @IsString() primaryButtonText: string;
  @IsString() primaryButtonLink: string;
  @IsOptional() @IsString() secondaryButtonText?: string;
  @IsOptional() @IsString() secondaryButtonLink?: string;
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

  @IsNumber()
  rank: number;
}

export class BaseSectionDto {
  @IsMongoId()
  eventId: string;

  @IsMongoId()
  layoutId: string;

  @IsOptional()
  @IsMongoId()
  _id?: string;   // ⬅ only required for Edit, ignored on Add

  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  heading?: string;

  @IsOptional()
  @IsString()
  subHeading?: string;

  @IsEnum(EventSectionType)
  type: EventSectionType;

  @IsNumber()
  @Min(1)
  rank: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class SaveLayoutSectionDto extends BaseSectionDto {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => HeroSlideImageDto)
  heroImages?: HeroSlideImageDto[];

  @IsOptional()
  @ValidateNested()
  @Type(() => CounterPayloadDto)
  counterDetails?: CounterPayloadDto;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PosterCardItemDto)
  posterCards?: PosterCardItemDto[];

  @IsOptional()
  @ValidateNested()
  @Type(() => EventDetailsPayloadDto)
  eventDetails?: EventDetailsPayloadDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => AboutPayloadDto)
  aboutDetails?: AboutPayloadDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => SponsorsPayloadDto)
  sponsorsDetails?: SponsorsPayloadDto;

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

  @IsOptional()
  @ValidateNested()
  @Type(() => CtaBandPayloadDto)
  ctaBand?: CtaBandPayloadDto;
}
