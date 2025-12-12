import { ApiProperty } from "@nestjs/swagger";
import { IsMongoId, IsNumber, Min } from "class-validator";


export class GenerateMatchDto {
  
  @ApiProperty({ description: 'participant Categories Id' })
  @IsMongoId()
  participantCategoriesId: string;

  @ApiProperty({ description: 'participant Ids' })
  @IsNumber()
  @Min(2)
  playerCount: number;

  @ApiProperty({ description: 'tournament Id' })
  @IsMongoId()
  tournamentId: string;
}