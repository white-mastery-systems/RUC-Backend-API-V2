import { IsOptional, IsString, IsNumber, IsArray, IsMongoId, IsEnum, ValidateNested, Min, IsBoolean } from "class-validator";
import { Transform, Type } from "class-transformer";
import { SectionType } from 'src/common/schemas/sports-layouts.schema';

//SECTIONS
export class HeroSlideImageDto {
  @IsString() desktopImage: string;
  @IsString() mobileImage: string;

  @IsOptional() @IsString() desktopImageName?: string;
  @IsOptional() @IsString() mobileImageName?: string;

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

export class TournamentDetailsPayloadDto {
  @IsOptional() @IsString() primaryButtonText?: string;
  @IsOptional() @IsString() primaryButtonLink?: string;
  @IsOptional() @IsString() secondaryButtonText?: string;
  @IsOptional() @IsString() secondaryButtonLink?: string;
  @IsOptional() @IsString() imageUrl?: string;
}


export class HandBookPayloadDto {
  @IsString() heading: string;
  @IsOptional() @IsString() subHeading?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() imageUrl?: string;
  @IsOptional() @IsString() handBookUrl?: string;

  @IsArray() @IsString({ each: true }) points: string[];
  @IsOptional() @IsString() buttonText?: string;
  @IsOptional() @IsString() buttonLink?: string;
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

export class AboutPayloadDto {
  @IsOptional() @IsString() title?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() primaryButtonText?: string;
  @IsOptional() @IsString() primaryButtonLink?: string;
  @IsOptional() @IsString() secondaryButtonText?: string;
  @IsOptional() @IsString() secondaryButtonLink?: string;
}


export class BaseSectionDto {
  @IsMongoId()
  sportId: string;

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

  @IsEnum(SectionType)
  type: SectionType;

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
  @ValidateNested()
  @Type(() => TournamentDetailsPayloadDto)
  tournamentDetails?: TournamentDetailsPayloadDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => AboutPayloadDto)
  aboutDetails?: AboutPayloadDto;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => HandBookPayloadDto)
  @Transform(({ value }) => {
    if (value === undefined || value === null) return undefined;
    return Array.isArray(value) ? value : [value];
  })
  handBookDetails?: HandBookPayloadDto[];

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