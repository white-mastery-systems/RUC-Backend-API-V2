import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsMongoId } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';

export class CreateTournamentStructureDto {
  @ApiProperty({ description: 'Tournament format name', example: 'Single Elimination' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'Tournament format description',
    example: 'Players are eliminated after one loss.',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: 'Active status of the tournament format', example: true, default: true })
  @IsBoolean()
  @IsOptional()
  @Transform(({ value }) => (value === 'true' || value === true))
  isActive?: boolean;

  @ApiProperty({ description: 'Soft delete flag', example: false, default: false })
  @IsBoolean()
  @IsOptional()
  @Transform(({ value }) => (value === 'true' || value === true))
  isDeleted?: boolean;
}


// Update DTO
export class UpdateTournamentStructureDto extends CreateTournamentStructureDto {
  @ApiProperty({
    description: 'MongoDB ObjectId of the tournament structure',
    example: '507f1f77bcf86cd799439013',
  })
  @IsMongoId()
  _id: string;
}



// Update Status DTO
export class UpdateTournamentStructureStatusDto {
  @ApiProperty({
    description: 'MongoDB ObjectId of the tournament structure',
    example: '507f1f77bcf86cd799439013',
  })
  @IsMongoId()
  _id: string;

  @ApiProperty({ description: 'Active status', example: true })
  @IsBoolean()
  @Transform(({ value }) => (value === 'true' || value === true))
  isActive: boolean;
}
