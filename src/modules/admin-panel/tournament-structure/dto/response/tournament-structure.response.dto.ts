import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Exclude, Expose } from 'class-transformer';
import { Types } from 'mongoose';

@Exclude()
export class TournamentStructureResponseDto {
  @Expose()
  @ApiProperty({ description: 'Tournament structure ID', example: '650f4c9f3b8d2e0012a5c7d1' })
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

  @Expose()
  @ApiProperty({ description: 'Active status', example: true })
  isActive: boolean;

  @Expose()
  @ApiProperty({ description: 'Soft delete flag', example: false })
  isDeleted: boolean;

  @Expose()
  @ApiProperty({ description: 'Creation timestamp', example: '2025-09-01T10:30:00.000Z' })
  createdAt: Date;

  @Expose()
  @ApiProperty({ description: 'Last update timestamp', example: '2025-09-10T14:15:00.000Z' })
  updatedAt: Date;
}
