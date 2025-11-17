import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsMongoId } from 'class-validator';
import { Transform } from 'class-transformer';


export class CreateNewsDto {
  @ApiProperty({ description: 'News name', example: 'Tech Conference 2025' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'News description', example: 'A global tech meetup' })
  @IsString()
  @IsOptional()
  description?: string;

  imageUrl: string;

  @ApiProperty({ description: 'News venue', example: 'Bangalore Convention Center' })
  @IsString()
  @IsOptional()
  venue?: string;
   userId: string;

}


export class UpdateNewsDto extends CreateNewsDto {
  @ApiProperty({ description: 'MongoDB ObjectId of the news', example: '507f1f77bcf86cd799439013' })
  @IsMongoId({ message: 'Invalid news ID' })
  @IsNotEmpty()
  _id: string;
}
