import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsMongoId, IsNotEmpty } from 'class-validator';

export class CreateEventLayoutRequestDto {

  @ApiProperty({
    description: 'Name of the event layout',
    example: 'Opening Ceremony Layout'
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({
    description: 'Description about the event layout',
    example: 'This layout is used for highlighting event sections'
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Slug identifier for the layout',
    example: 'opening-ceremony-layout'
  })
  @IsString()
  @IsNotEmpty()
  slugName: string;

  @ApiProperty({
    description: 'Related Sport ID (MongoId)',
    example: '65bd2c6fcb7fd15c0fcd932a'
  })
  @IsMongoId()
  @IsNotEmpty()
  sportId: string;
}


export class UpdateEventLayoutRequestDto {

  @ApiProperty({
    description: 'Name of the event layout',
    example: 'Opening Ceremony Layout Updated'
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({
    description: 'Description about the event layout',
    example: 'Updated layout description'
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Slug identifier for the layout',
    example: 'opening-ceremony-layout'
  })
  @IsString()
  @IsNotEmpty()
  slugName: string;

  @ApiProperty({
    description: 'Related Sport ID (MongoId)',
    example: '65bd2c6fcb7fd15c0fcd932a'
  })
  @IsMongoId()
  @IsNotEmpty()
  sportId: string;

  @ApiProperty({
    description: 'Event Layout ID (MongoId)',
    example: '65bd3d95ab4b9211c1d932be'
  })
  @IsMongoId()
  @IsNotEmpty()
  _id: string;
}