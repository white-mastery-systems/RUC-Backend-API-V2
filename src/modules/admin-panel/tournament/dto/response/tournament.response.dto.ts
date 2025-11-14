import { ApiProperty } from '@nestjs/swagger';

export class TournamentResponseDto {
  @ApiProperty({ description: 'Tournament ID', example: '64b2fa8f9c8d1e1a8f4e9999' })
  id: string;

  @ApiProperty({ description: 'Tournament name', example: 'Australian Open 2025' })
  name: string;

  @ApiProperty({ description: 'Sport ID', example: '64b2fa8f9c8d1e1a8f4e1234' })
  sportId: string;

  @ApiProperty({ description: 'Category ID', example: '507f1f77bcf86cd799439013' })
  categoryId: string;

  @ApiProperty({
    description: 'Tournament format ID',
    example: '609e125c8d1dfb3dfc123456',
  })
  formatId: string;

  @ApiProperty({
    description: 'Location of the tournament',
    example: 'Melbourne, Australia',
  })
  location: string;

  @ApiProperty({
    description: 'Start date of the tournament',
    example: '2025-01-15T09:00:00.000Z',
  })
  startDate: Date;

  @ApiProperty({
    description: 'End date of the tournament',
    example: '2025-01-30T18:00:00.000Z',
  })
  endDate: Date;

  @ApiProperty({ description: 'Active status', example: true, default: true })
  isActive: boolean;

  @ApiProperty({ description: 'Created date', example: '2025-09-17T10:15:30.000Z' })
  createdAt: Date;

  @ApiProperty({ description: 'Last updated date', example: '2025-09-17T10:20:30.000Z' })
  updatedAt: Date;
}
