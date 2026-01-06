import { IsString, IsOptional, IsMongoId, IsNotEmpty, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateLayoutSportRequestDto {

  @ApiPropertyOptional({
    description: 'Name of the layout',
    example: 'Default Layout'
  })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({
    description: 'Description of the layout',
    example: 'Used for tournament UI'
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Slug name for the layout',
    example: 'default-layout'
  })
  @IsOptional()
  @IsString()
  slugName?: string;

  @ApiProperty({
    description: 'Sport ID reference (MongoId)',
    example: '65bd2c6fcb7fd15c0fcd932a'
  })
  @IsMongoId()
  @IsNotEmpty()
  sportId: string;

  @ApiPropertyOptional({
    description: 'Active status of the layout',
    example: true,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({
    description: 'Soft delete flag of the layout',
    example: false,
    default: false,
  })
  @IsOptional()
  @IsBoolean()
  isDeleted?: boolean;

  @ApiPropertyOptional({
    description: 'Created by admin user id',
    example: '65bd2c6fcb7fd15c0fcd932a',
  })
  @IsOptional()
  @IsMongoId()
  createdBy?: string;

  @ApiPropertyOptional({
    description: 'Updated by admin user id',
    example: '65bd2c6fcb7fd15c0fcd932a',
  })
  @IsOptional()
  @IsMongoId()
  updatedBy?: string;

  @IsOptional()
  @IsString()
  primaryColor: string

  @IsOptional()
  @IsString()
  secondaryColor: string

  logo: string
}


export class UpdateLayoutSportRequestDto extends CreateLayoutSportRequestDto {
  @ApiProperty({
    description: 'Sport ID reference (MongoId)',
    example: '65bd2c6fcb7fd15c0fcd932a'
  })
  @IsMongoId()
  @IsNotEmpty()
  _id: string;

}