import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Exclude, Expose } from 'class-transformer';

@Exclude()
export class NewsResponseDto {
  @Expose()
  @ApiProperty({ description: 'News ID' })
  _id: string;

  @Expose()
  @ApiProperty({ description: 'News name', example: 'Tech Conference 2025' })
  name: string;

  @Expose()
  @ApiPropertyOptional({ description: 'News description', example: 'A global technology News' })
  description?: string;

  @Expose()
  @ApiProperty({ description: 'News image URL', example: 'https://example.com/News.jpg' })
  imageUrl: string;

  @Expose()
  @ApiPropertyOptional({ description: 'News venue', example: 'Bangalore Convention Center' })
  venue?: string;

  @Expose()
  @ApiProperty({
    description: 'News Type',
    example: 'events',
    enum: ['sports', 'events'],
  })
  newsType: 'sports' | 'events';

  @Expose()
  @ApiPropertyOptional({
    description: 'News start date',
    example: '2025-01-10T09:00:00.000Z',
  })
  newsStartDate?: Date;

  @Expose()
  @ApiPropertyOptional({
    description: 'News end date',
    example: '2025-01-12T18:00:00.000Z',
  })
  newsEndDate?: Date;

  @Expose()
  @ApiPropertyOptional({
    description: 'News page URL',
    example: 'tech-conference-2025',
  })
  pageurl?: string;

  @Expose()
  @ApiProperty({
    description: 'Is the News active?',
    example: true,
  })
  isActive: boolean;

  @Expose()
  @ApiProperty({
    description: 'Is the News deleted?',
    example: false,
  })
  isDeleted: boolean;

  @Expose()
  @ApiProperty({ description: 'Creation timestamp' })
  createdAt: Date;

  @Expose()
  @ApiProperty({ description: 'Last updated timestamp' })
  updatedAt: Date;
}
