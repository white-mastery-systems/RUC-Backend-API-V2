import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsMongoId, IsOptional, IsArray, IsBoolean, ArrayNotEmpty, ArrayUnique } from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateSportsDto {
  @ApiProperty({ description: 'Sport name', example: 'Tennis' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Category ID', example: '507f1f77bcf86cd799439013' })
  @IsMongoId()
  categoryId: string;

  @ApiPropertyOptional({
   description: 'Tournament format IDs',
   example: ['609e125c8d1dfb3dfc123456', '609e125c8d1dfb3dfc654321'],
   type: [String],
  })
  @IsArray()
  @IsMongoId({ each: true })
  @ArrayUnique()
  @ArrayNotEmpty()
  tournamentFormats: string[];

  @ApiPropertyOptional({
    description: 'Rules and regulations',
    example: 'Follow ITF rules for tennis matches.',
  })
  @IsOptional()
  @IsString()
  rulesAndRegulations?: string;

  @ApiPropertyOptional({ description: 'Active status', example: true, default: true })
  @IsBoolean()
  @Transform(({ value }) => (value === 'true' || value === true ? true : value === 'false' || value === false ? false : undefined))
  isActive?: boolean;
}

export class UpdateSportsDto extends CreateSportsDto {
  @ApiProperty({ description: 'Sport ID', example: '507f1f77bcf86cd799439013' })
  @IsMongoId()
  _id: string;
}

export class UpdateSportsStatusDto {
  @ApiProperty({ description: 'Sport ID', example: '507f1f77bcf86cd799439013' })
  @IsMongoId()
  _id: string;

  @ApiProperty({ description: 'Active status', example: true })
  @IsBoolean()
  isActive: boolean;
}
