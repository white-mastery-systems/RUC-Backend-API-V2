import { IsString, IsOptional, IsMongoId } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateLayoutRequestDto {
  @ApiProperty({ example: 'Default Layout', description: 'Name of the layout' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ example: 'Used for tournament UI', description: 'Description of the layout' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 'default-layout', description: 'Slug name for the layout' })
  @IsString()
  slugName: string;

  @ApiProperty({ example: '65bd2c6fcb7fd15c0fcd932a', description: 'Sport ID reference' })
  @IsMongoId()
  sportId: string;
}


export class UpdateLayoutRequestDto {
  @ApiProperty({ example: 'Default Layout', description: 'Name of the layout' })
  @IsString()
  name: string;

  @ApiPropertyOptional({ example: 'Used for tournament UI', description: 'Description of the layout' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 'default-layout', description: 'Slug name for the layout' })
  @IsString()
  slugName: string;

  @ApiProperty({ example: '65bd2c6fcb7fd15c0fcd932a', description: 'Sport ID reference' })
  @IsMongoId()
  sportId: string;

  @ApiProperty({ example: '65bd3d95ab4b9211c1d932be', description: 'Layout ID' })
  @IsMongoId()
  _id: string;
}
