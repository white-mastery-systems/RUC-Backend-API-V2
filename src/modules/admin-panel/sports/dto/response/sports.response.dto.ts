import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';
import { Types } from 'mongoose';

@Exclude()
export class TournamentFormatResponseDto {
  @Expose()
  @ApiProperty({
    description: 'Tournament format ID',
    example: '61234567890abcdef1234567',
  })
  _id: string | Types.ObjectId;

  @Expose()
  @ApiProperty({ description: 'Tournament format name', example: 'Single Elimination' })
  name: string;

  @Expose()
  @ApiPropertyOptional({
    description: 'Tournament format description',
    example: 'Players are eliminated after one loss.',
    nullable: true,
  })
  description?: string;
}

@Exclude()
export class SportsCategoryLightResponseDto {
  @Expose()
  @ApiProperty({
    description: 'Sports Category ID',
    example: '61234567890abcdef1234567',
  })
  _id: string | Types.ObjectId;

  @Expose()
  @ApiProperty({ description: 'Category name', example: 'Racket Sports' })
  name: string;
}

@Exclude()
export class SportsResponseDto {
  @Expose()
  @ApiProperty({
    description: 'Sport ID',
    example: '61234567890abcdef1234567',
  })
  _id: string | Types.ObjectId;

  @Expose()
  @ApiProperty({ description: 'Sport name', example: 'Tennis' })
  name: string;

  @Expose()
  @ApiProperty({
    description: 'Linked category',
    type: () => SportsCategoryLightResponseDto,
  })
  @Type(() => SportsCategoryLightResponseDto)
  categoryId: SportsCategoryLightResponseDto | string;

  // @Expose()
  // @ApiPropertyOptional({
  //   description: 'Linked tournament formats',
  //   type: () => [TournamentFormatResponseDto],
  //   nullable: true,
  // })
  // @Type(() => TournamentFormatResponseDto)
  // tournamentFormats?: TournamentFormatResponseDto[];

  @Expose()
  @ApiPropertyOptional({
    description: 'Rules and regulations',
    example: 'Follow ITF rules for tennis matches.',
    nullable: true,
  })
  rulesAndRegulations?: string;

  @Expose()
  @ApiProperty({
    description: 'Active status of sport',
    example: true,
  })
  isActive: boolean;

  @Expose()
  @ApiProperty({
    description: 'status of cumulativePoints',
    example: true,
  })
  cumulativePoints: boolean;

  @Expose()
  @ApiProperty({
    description: 'Soft delete status of sport',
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

  @Expose()
  webPage: boolean

  @Expose()
  @ApiPropertyOptional({
    description: 'Sport Type',
    example: 'versus',
    nullable: true,
  })
  sportType?: string;
}
