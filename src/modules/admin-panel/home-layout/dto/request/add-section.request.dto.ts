import { IsString, IsOptional, IsNumber, IsBoolean, IsArray, IsEnum, IsMongoId, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { HomeSectionType } from 'src/common/schemas/home-layout.schema';
import { ApiProperty } from '@nestjs/swagger';

// ======================= Hero Slide DTO =======================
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

// ======================= About Section DTO =======================
export class AboutPhotoItemDto {
  @IsString() imageUrl: string;
  @IsOptional() imageName?: string;
}

export class AboutPayloadDto {
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() primaryButtonText?: string;
  @IsOptional() @IsString() primaryButtonLink?: string;
  @IsOptional() @IsString() secondaryButtonText?: string;
  @IsOptional() @IsString() secondaryButtonLink?: string;
  
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AboutPhotoItemDto)
  images?: AboutPhotoItemDto[];
}

// ======================= Photo Item DTO =======================
export class PhotoItemDto {
  @IsString() title: string;
  @IsOptional() @IsString() subTitle?: string;
  @IsString() imageUrl: string;
  @IsOptional() imageName?: string;
  @IsNumber() @Min(1) rank: number;
}

// ======================= Video Item DTO =======================
export class VideoItemDto {
  @IsString() title: string;
  @IsOptional() @IsString() subTitle?: string;
  @IsString() videoUrl: string;
  @IsOptional() videoName?: string;
  @IsOptional() @IsString() thumbnailUrl?: string;
  @IsNumber() @Min(1) rank: number;
}

// ======================= CTA (Call to Action) DTO =======================
export class CtaCardDto {
  @IsString() title: string;
  @IsString() description: string;
  @IsString() buttonLabel: string;
  @IsString() buttonLink: string;
}

export class CtaMainButtonDto {
  @IsString() label: string;
  @IsString() link: string;
}

export class CtaPayloadDto {
  @ValidateNested()
  @Type(() => CtaMainButtonDto)
  mainButton: CtaMainButtonDto;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CtaCardDto)
  cards: CtaCardDto[];

  @IsOptional() @IsString() backgroundImage?: string;
  @IsOptional() @IsString() backgroundImageName?: string;
}

// ======================= Base Section DTO =======================
export class BaseSectionDto {
  @IsMongoId()
  layoutId: string;

  @IsOptional()
  @IsMongoId()
  _id?: string;   // ⬅ only required for Edit, ignored on Add

  @IsOptional()
  @IsString()
  name?: string;

  @IsString()
  heading: string;

  @IsOptional()
  @IsString()
  subheading?: string;

  @IsEnum(HomeSectionType)
  type: HomeSectionType;

  @IsNumber()
  @Min(1)
  rank: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

// ======================= Unified Save Section DTO =======================
export class SaveHomeLayoutSectionDto extends BaseSectionDto {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => HeroSlideImageDto)
  heroImages?: HeroSlideImageDto[];

  @IsOptional()
  @ValidateNested()
  @Type(() => AboutPayloadDto)
  aboutDetails?: AboutPayloadDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => CtaPayloadDto)
  ctaDetails?: CtaPayloadDto;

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

// ======================= Params DTO =======================
export class UpdateHomeSectionParamsDto {
  @ApiProperty()
  @IsMongoId()
  @Type(() => String)
  id: string;

  @ApiProperty()
  @IsMongoId()
  sectionId: string;
}