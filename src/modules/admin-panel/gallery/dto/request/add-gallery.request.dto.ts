import {
  IsString,
  IsOptional,
  IsEnum,
  IsArray,
  IsBoolean,
  ValidateNested,
  IsUrl,
  ArrayMaxSize,
  Length,
  IsMongoId,
  IsDate,
} from 'class-validator';
import { Type } from 'class-transformer';

class ImageDto {
  @IsOptional()
  @IsString({ message: 'imageUrl must be a string' })
  @IsUrl({}, { message: 'imageUrl must be a valid URL' })
  imageUrl?: string;

  @IsOptional()
  @IsString({ message: 'name must be a string' })
  name?: string;
}

class VideoDto {
  @IsOptional()
  @IsString({ message: 'videoUrl must be a string' })
  @IsUrl({}, { message: 'videoUrl must be a valid URL' })
  videoUrl?: string;

  @IsEnum(['file', 'youtube'], { message: 'videoSource must be file or youtube' })
  videoSource: 'file' | 'youtube';

  @IsOptional()
  @IsString({ message: 'name must be a string' })
  name?: string;
}

export class CreateGalleryDto {
  @IsString({ message: 'title must be a string' })
  @Length(3, 100, { message: 'title must be between 3 and 100 characters' })
  title: string;

  @IsOptional()
  @IsString({ message: 'description must be a string' })
  @Length(0, 500, { message: 'description must not exceed 500 characters' })
  description?: string;

  @IsEnum(['sports', 'events'], { message: 'galleryType must be either sports or events' })
  galleryType: 'sports' | 'events';

  @IsOptional()
  @IsString()
  coverImage?: string;

  @IsOptional()
  @IsArray({ message: 'imageUrls must be an array of objects' })
  @ValidateNested({ each: true })
  @Type(() => ImageDto)
  @ArrayMaxSize(50, { message: 'imageUrls cannot contain more than 50 images' })
  imageUrls?: ImageDto[];

  @IsOptional()
  @IsArray({ message: 'videos must be an array' })
  @ValidateNested({ each: true })
  @Type(() => VideoDto)
  @ArrayMaxSize(20, { message: 'videos cannot contain more than 20 items' })
  videos?: VideoDto[];

  @IsOptional()
  @IsBoolean({ message: 'isActive must be a boolean value' })
  isActive?: boolean;

  @IsDate()
  date: Date;

  @IsString({ message: 'subTitle must be a string' })
  subTitle: String;

  @IsString({ message: 'location must be a string' })
  location: string
}

export class UpdateGalleryDto extends CreateGalleryDto {
  @IsString()
  @IsMongoId({ message: 'Invalid gallery ID format' })
  _id: string;
}
