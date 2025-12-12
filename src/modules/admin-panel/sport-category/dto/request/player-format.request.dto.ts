import { ApiProperty } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsEnum, IsMongoId, IsNotEmpty, IsString, IsNumber } from "class-validator";

export class CreatePlayerFormatDto {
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

  @IsMongoId({ message: 'Invalid id' })
  @IsNotEmpty()
  @Transform(({ value }) => value.toString())
  @ApiProperty({
    description: 'Category ID (ObjectId)',
    example: '60d5f9a2e13e4c3f8c4a7b9d',
  })
  categoryId: string;
}


// Update DTO
export class UpdatePlayerFormatDto extends CreatePlayerFormatDto {
  @IsMongoId({ message: 'Invalid id' })
  @IsNotEmpty()
  @Transform(({ value }) => value.toString())
  @ApiProperty({
    description: 'Role ID (ObjectId)',
    example: '60d5f9a2e13e4c3f8c4a7b9d',
  })
  _id: string;

}

export class CategoryAndFormatIdDto {
  @ApiProperty({ description: 'Sports category ID', example: '507f1f77bcf86cd799439013' })
  @IsMongoId()
  categoryId: string;

  @ApiProperty({ description: 'Player format ID', example: '609e125c8d1dfb3dfc123456' })
  @IsMongoId()
  id: string;
}