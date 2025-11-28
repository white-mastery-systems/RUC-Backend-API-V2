import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Exclude, Expose } from 'class-transformer';

@Exclude()
export class EventResponseDto {
  @Expose()
  @ApiProperty({ description: 'Event ID' })
  _id: string;

  @Expose()
  @ApiProperty({ description: 'Event name', example: 'Tech Conference 2025' })
  name: string;

  @Expose()
  @ApiPropertyOptional({ description: 'Event description', example: 'A global technology event' })
  description?: string;

  @Expose()
  @ApiProperty({ description: 'Event image URL', example: 'https://example.com/event.jpg' })
  imageUrl: string;

  @Expose()
  @ApiPropertyOptional({ description: 'Event venue', example: 'Bangalore Convention Center' })
  venue?: string;

  @Expose()
  @ApiProperty({
    description: 'Event Type',
    example: 'events',
    enum: ['sports', 'events'],
  })
  eventType: 'sports' | 'events';

  @Expose()
  @ApiPropertyOptional({
    description: 'Event start date',
    example: '2025-01-10T09:00:00.000Z',
  })
  eventStartDate?: Date;

  @Expose()
  @ApiPropertyOptional({
    description: 'Event end date',
    example: '2025-01-12T18:00:00.000Z',
  })
  eventEndDate?: Date;

  @Expose()
  @ApiPropertyOptional({
    description: 'Event page URL',
    example: 'tech-conference-2025',
  })
  pageurl?: string;

  @Expose()
  @ApiProperty({
    description: 'Is the event active?',
    example: true,
  })
  isActive: boolean;

  @Expose()
  @ApiProperty({
    description: 'Is the event deleted?',
    example: false,
  })
  isDeleted: boolean;

  @Expose()
  @ApiProperty({ description: 'Creation timestamp' })
  createdAt: Date;

  @Expose()
  @ApiProperty({ description: 'Last updated timestamp' })
  updatedAt: Date;

  @Expose()
  @ApiProperty()
  webPage: boolean
}
