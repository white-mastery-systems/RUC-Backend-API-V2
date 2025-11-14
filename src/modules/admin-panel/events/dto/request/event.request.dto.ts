import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsMongoId } from 'class-validator';
import { Transform } from 'class-transformer';


export class CreateEventDto {
  @ApiProperty({ description: 'Event name', example: 'Tech Conference 2025' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Event description', example: 'A global tech meetup' })
  @IsString()
  @IsOptional()
  description?: string;

  imageUrl: string;

  @ApiProperty({ description: 'Event venue', example: 'Bangalore Convention Center' })
  @IsString()
  @IsOptional()
  venue?: string;
   userId: string;

}


export class UpdateEventDto extends CreateEventDto {
  @ApiProperty({ description: 'MongoDB ObjectId of the event', example: '507f1f77bcf86cd799439013' })
  @IsMongoId({ message: 'Invalid event ID' })
  @IsNotEmpty()
  _id: string;
}
