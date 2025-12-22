import { ApiProperty } from '@nestjs/swagger';

export class EventsResponseDto {
  @ApiProperty({ description: 'Event ID' })
  _id: string;

  @ApiProperty({ description: 'Name of the event' })
  name: string;

  @ApiProperty({ description: 'Description of the event' })
  description: string;

  @ApiProperty({ description: 'Image URL of the event' })
  imageUrl: string;

  @ApiProperty({ description: 'Venue of the event' })
  venue: string;

  @ApiProperty({ description: 'Created timestamp' })
  createdAt: Date;

  @ApiProperty({ description: 'Updated timestamp' })
  updatedAt: Date;


  slugName: string
}
