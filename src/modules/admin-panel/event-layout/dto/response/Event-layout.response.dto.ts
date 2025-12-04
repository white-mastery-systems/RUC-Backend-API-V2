import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';
import { Types } from 'mongoose';
import { EventSectionType } from 'src/common/schemas/events-layout.schema';

@Exclude()
export class HeroSlideResponseDto {
  @Expose() @ApiProperty() desktopImage: string;
  @Expose() @ApiProperty() mobileImage: string;
  @Expose() @ApiPropertyOptional() heading?: string;
  @Expose() @ApiPropertyOptional() subheading?: string;
}

@Exclude()
export class CounterSectionResponseDto {
  @Expose() @ApiProperty() heading: string;
  @Expose() @ApiPropertyOptional() subHeading?: string;
  @Expose() @ApiPropertyOptional() startDate?: Date;
  @Expose() @ApiPropertyOptional() endDate?: Date;
}

@Exclude()
export class SectionListResponseDto {
  @Expose()
  @ApiProperty({ enum: EventSectionType, description: 'Type of the section' })
  type: EventSectionType;

  @Expose()
  @ApiPropertyOptional({
    description: 'Name',
    example: 'Hero Banner',
  })
  name?: string;

  @Expose()
  @ApiPropertyOptional({ description: 'Rank or order', example: 1 })
  rank?: number;

  @Expose()
  @ApiPropertyOptional({ description: 'Active status', example: true })
  isActive?: boolean;

  @Expose()
  @ApiPropertyOptional({ type: () => [HeroSlideResponseDto] })
  @Type(() => HeroSlideResponseDto)
  heroImages?: HeroSlideResponseDto[];

  @Expose()
  @ApiPropertyOptional({ type: () => CounterSectionResponseDto })
  @Type(() => CounterSectionResponseDto)
  counterDetails?: CounterSectionResponseDto;

  @Expose()
  @ApiPropertyOptional({ description: 'Other nested section data', type: Object })
  otherDetails?: any;
}


@Exclude()
export class EventLayoutResponseDto {
  @Expose()
  @ApiProperty({
    description: 'Layout ID',
    example: '61234567890abcdef1234567',
  })
  _id: string | Types.ObjectId;

  @Expose()
  @ApiProperty({
    description: 'Layout name',
    example: 'Rise Up Championship Layout',
  })
  name?: string;

  @Expose()
  @ApiPropertyOptional({
    description: 'Slug name',
    example: 'rise-up-championship',
  })
  slugName?: string;

  @Expose()
  @ApiPropertyOptional({
    description: 'Layout description',
    example: 'Main layout for Rise Up Championship 2025',
  })
  description?: string;

  @Expose()
  @ApiProperty({
    description: 'Associated event ID',
    example: '68ca3a54d660b6c1f1e3da1c',
  })
  eventId: Types.ObjectId;

  @Expose()
  @ApiProperty({
    description: 'List of sections in this layout',
    type: () => [SectionListResponseDto],
  })
  sectionList: SectionListResponseDto[];

  @Expose()
  @ApiProperty({
    description: 'Created by user ID',
    example: '61234567890abcdef1234567',
  })
  createdBy: Types.ObjectId;

  @Expose()
  @ApiProperty({
    description: 'Updated by user ID',
    example: '61234567890abcdef1234567',
  })
  updatedBy: Types.ObjectId;

  @Expose()
  @ApiProperty({
    description: 'Active status of the layout',
    example: true,
  })
  isActive: boolean;

  @Expose()
  @ApiProperty({
    description: 'Soft delete status of the layout',
    example: false,
  })
  isDeleted: boolean;

  @Expose()
  @ApiProperty({
    description: 'Creation timestamp',
    example: '2025-10-14T12:00:00.000Z',
  })
  createdAt: Date;

  @Expose()
  @ApiProperty({
    description: 'Last update timestamp',
    example: '2025-10-14T12:30:00.000Z',
  })
  updatedAt: Date;
}

