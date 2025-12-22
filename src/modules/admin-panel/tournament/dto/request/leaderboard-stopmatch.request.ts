import { ApiProperty } from "@nestjs/swagger";
import { IsMongoId } from "class-validator";

export class LeaderboardStopMatchDto {

  @ApiProperty({ description: 'tournament Id' })
  @IsMongoId()
  tournamentId: string;

  @ApiProperty({ description: 'player Format Id' })
  @IsMongoId()
  participantCategoryId: string;

  // @ApiProperty({ description: 'match Id' })
  // @IsMongoId()
  // matchId: string;
}