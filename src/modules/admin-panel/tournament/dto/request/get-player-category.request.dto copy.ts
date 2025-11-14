import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean, IsMongoId } from "class-validator";


export class GetPlayerSelectDto {
  
  @ApiProperty({ description: 'participant Categories Id' })
  @IsMongoId()
  participantCategoriesId: string;

  @ApiProperty({ description: 'tournament Id' })
  @IsMongoId()
  tournamentId: string;

  @ApiProperty({ description: 'select player' })
  @IsBoolean()
  isSelected: boolean

  @ApiProperty({ description: 'select player' })
  @IsBoolean()
  scheduled: boolean
}