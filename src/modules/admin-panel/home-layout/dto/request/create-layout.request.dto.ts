import { IsString, IsMongoId, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateHomeLayoutRequestDto {
  @ApiProperty({
    description: 'Name of the layout',
    example: 'Default Home Layout'
  })
  @IsString()
  @IsNotEmpty()
  name: string;
}

export class UpdateHomeLayoutRequestDto {
  @ApiProperty({
    description: 'Layout unique ID (MongoId)',
    example: '65bd3d95ab4b9211c1d932be'
  })
  @IsMongoId()
  @IsNotEmpty()
  _id: string;

  @ApiProperty({
    description: 'Name of the layout',
    example: 'Updated Home Layout'
  })
  @IsString()
  @IsNotEmpty()
  name: string;
}
