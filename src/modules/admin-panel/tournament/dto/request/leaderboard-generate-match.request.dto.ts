import { ApiProperty } from "@nestjs/swagger";
import { IsMongoId, IsNumber, Min } from "class-validator";


export class LeaderboardGenerateMatchDto {
  
  @ApiProperty({ description: 'participant Categories Id' })
  @IsMongoId()
  participantCategoriesId: string;

  @ApiProperty({ description: 'tournament Id' })
  @IsMongoId()
  tournamentId: string;
}