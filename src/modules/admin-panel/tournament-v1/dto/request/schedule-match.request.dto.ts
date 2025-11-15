import { ApiProperty } from "@nestjs/swagger";
import { IsMongoId } from "class-validator";

export class ScheduleMatchDto {

  @ApiProperty({ description: 'tournament Id' })
  @IsMongoId()
  tournamentId: string;

  @ApiProperty({ description: 'player Format Id' })
  @IsMongoId()
  playerFormatId: string;

  @ApiProperty({ description: 'match Id' })
  @IsMongoId()
  matchId: string;

  @ApiProperty({ description: 'round Id' })
  @IsMongoId()
  roundId: string;
}