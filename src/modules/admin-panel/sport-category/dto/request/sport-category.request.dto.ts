import {
  IsString,
  IsNotEmpty,
  IsBoolean,
  IsOptional,
  IsArray,
  ArrayUnique,
  ValidateNested,
  IsEnum,
  IsNumber
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsMongoId } from 'class-validator';

// Sub DTO: PlayerFormat
export class PlayerFormatDto {
  @ApiProperty({ description: 'Format name', example: '5v5' })
  @IsString()
  @IsNotEmpty()
  formatName: string;

  @ApiProperty({ description: 'Player Count', example: 10 })
  @IsNumber()
  @IsNotEmpty()
  @Transform(({ value }) => Number(value))
  memberCount: number;

  @ApiProperty({ description: 'Format type', enum: ['Singles', 'Team'], example: 'Team' })
  @IsEnum(['Singles', 'Team'])
  type: 'Singles' | 'Team';
}

// Main DTO: SportsCategory
export class CreateSportsCategoryDto {
  @ApiProperty({ description: 'Category name', example: 'Racket Sports' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'Category description',
    example: 'Sports played with rackets or paddles (Tennis, Badminton, etc.)',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Supported player formats',
    type: [PlayerFormatDto],
    example: [
      { formatName: 'Singles', type: 'Singles' },
      { formatName: 'Doubles', type: 'Team' },
      { formatName: '5v5', type: 'Team' },
    ],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PlayerFormatDto)
  @ArrayUnique((o: PlayerFormatDto) => o.formatName, {
    message: 'Each formatName must be unique',
  })
  playerFormats?: PlayerFormatDto[];

  @ApiProperty({ description: 'Active status of category', example: true, default: true })
  @IsBoolean()
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'boolean') return value;
    if (value === 'true') return true;
    if (value === 'false') return false;
    return undefined;
  })
  isActive?: boolean;

  @ApiProperty({ description: 'Soft delete status of category', example: false, default: false })
  @IsBoolean()
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'boolean') return value;
    if (value === 'true') return true;
    if (value === 'false') return false;
    return undefined;
  })
  isDeleted?: boolean;
}

// Update DTO
export class UpdateSportsCategoryDto extends CreateSportsCategoryDto {
  @IsMongoId({ message: 'Invalid id' })
  @IsNotEmpty()
  @Transform(({ value }) => value.toString())
  @ApiProperty({
    description: 'Role ID (ObjectId)',
    example: '60d5f9a2e13e4c3f8c4a7b9d',
  })
  _id: string;
}



// Update Status DTO
export class UpdateSportsCategoryStatusDto {

  @IsNotEmpty()
  @Transform(({ value }) => value.toString())
  @IsMongoId({ message: 'Invalid id' })
  @ApiProperty({
    description: 'Role ID (ObjectId)',
    example: '60d5f9a2e13e4c3f8c4a7b9d',
  })
  _id: string;

  @ApiProperty({ description: 'Active status of category', example: true, default: true })
  @IsBoolean()
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'boolean') return value;
    if (value === 'true') return true;
    if (value === 'false') return false;
    return undefined;
  })
  isActive?: boolean;
}
