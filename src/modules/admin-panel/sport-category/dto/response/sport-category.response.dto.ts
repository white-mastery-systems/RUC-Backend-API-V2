import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Exclude, Expose } from 'class-transformer';
import { Types } from 'mongoose';


@Exclude()
export class SportsCategoryResponseDto {

  @Expose()
  @ApiProperty({
    description: 'Sports Category ID',
    example: '61234567890abcdef1234567',
  })
  _id: string | Types.ObjectId;

  @Expose()
  @ApiProperty({ description: 'Category name', example: 'Racket Sports' })
  name: string;

  @Expose()
  @ApiPropertyOptional({
    description: 'Category description',
    example: 'Sports played with rackets or paddles (Tennis, Badminton, etc.)',
    nullable: true,
  })
  description?: string;

  @Expose()
  @ApiPropertyOptional({
    description: 'Supported player formats',
    example: ['Singles', 'Doubles', '5v5', '7v7'],
    type: [String],
    nullable: true,
  })
  playerFormats?: string[];

  @Expose()
  @ApiProperty({
    description: 'Active status of category',
    example: true,
  })
  isActive: boolean;

  @Expose()
  @ApiProperty({
    description: 'Soft delete status of category',
    example: false,
  })
  isDeleted: boolean;

  @Expose()
  @ApiProperty({
    description: 'Creation timestamp',
    example: '2023-01-01T12:00:00.000Z',
  })
  createdAt: Date;

  @Expose()
  @ApiProperty({
    description: 'Last update timestamp',
    example: '2023-01-02T12:00:00.000Z',
  })
  updatedAt: Date;
}
