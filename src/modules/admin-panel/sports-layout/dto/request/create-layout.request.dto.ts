import { IsString, IsOptional, IsMongoId, IsNotEmpty } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateLayoutSportRequestDto {
  
  @ApiProperty({
    description: 'Name of the layout',
    example: 'Default Layout'
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({
    description: 'Description of the layout',
    example: 'Used for tournament UI'
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Slug name for the layout',
    example: 'default-layout'
  })
  @IsString()
  @IsNotEmpty()
  slugName: string;

  @ApiProperty({
    description: 'Sport ID reference (MongoId)',
    example: '65bd2c6fcb7fd15c0fcd932a'
  })
  @IsMongoId()
  @IsNotEmpty()
  sportId: string;

  createdBy?: string;
  updatedBy?: string;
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