import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';
import { Types } from 'mongoose';

@Exclude()
export class ImageResponseDto {
  @Expose()
  @ApiProperty({
    description: 'Image URL of the gallery',
    example: 'https://example.com/gallery/image1.jpg',
  })
  imageUrl: string;
}


@Exclude()
export class VideoResponseDto {
  @Expose()
  @ApiProperty({
    description: 'Video URL (YouTube or uploaded file)',
    example: 'https://example.com/video.mp4',
  })
  videoUrl: string;

  @Expose()
  @ApiProperty({
    description: 'Source of the video',
    enum: ['file', 'youtube'],
    example: 'file',
  })
  videoSource: 'file' | 'youtube';
}

@Exclude()
export class GalleryResponseDto {
  @Expose()
  @ApiProperty({
    description: 'Unique ID of the gallery',
    example: '6718f2d56f3a7b1e78d6a912',
  })
  _id: string | Types.ObjectId;

  @Expose()
  @ApiProperty({
    description: 'Title of the gallery',
    example: 'Football Tournament 2025',
  })
  title: string;

  @Expose()
  @ApiPropertyOptional({
    description: 'Description of the gallery',
    example: 'Highlights from the 2025 football tournament.',
  })
  description?: string;

  @Expose()
  @ApiProperty({
    description: 'Type of gallery',
    enum: ['sports', 'events'],
    example: 'sports',
  })
  galleryType: 'sports' | 'events';

  @Expose()
  @ApiProperty({
    description: 'Cover image URL of the gallery',
    example: 'https://example.com/cover.jpg',
  })
  coverImage: string;

  @Expose()
  @ApiPropertyOptional({
    description: 'List of gallery images as objects',
    type: [ImageResponseDto],
  })
  @Type(() => ImageResponseDto)
  imageUrls?: ImageResponseDto[];

  @Expose()
  @ApiPropertyOptional({
    description: 'List of videos (YouTube or uploaded)',
    type: [VideoResponseDto],
  })
  @Type(() => VideoResponseDto)
  videos?: VideoResponseDto[];

  @Expose()
  @ApiProperty({
    description: 'Indicates if the gallery is active',
    example: true,
  })
  isActive: boolean;

  @Expose()
  @ApiProperty({
    description: 'Creation timestamp',
    example: '2025-10-23T10:15:30.000Z',
  })
  createdAt: Date;

  @Expose()
  @ApiProperty({
    description: 'Last updated timestamp',
    example: '2025-10-23T11:45:10.000Z',
  })
  updatedAt: Date;

  @Expose()
  date: Date;

  @Expose()
  subTitle: String;

  @Expose()
  location: string

  @Expose()
  refId: string

  @Expose()
  @ApiPropertyOptional({
    description: 'Name of the referenced tournament or event based on galleryType',
    example: 'Premier League 2025',
  })
  refName?: string;
}
