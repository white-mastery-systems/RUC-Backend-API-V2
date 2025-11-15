import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsMongoId, IsNumber, Min } from "class-validator";

export class StartMatchDto {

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

  @ApiProperty({ description: 'live match Id' })
  @IsMongoId()
  liveMatchId: string;

  @ApiProperty({ description: 'round Id' })
  @IsMongoId()
  serverId: string;
}


export class StopMatchDto {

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

  @ApiProperty({ description: 'live match Id' })
  @IsMongoId()
  liveMatchId: string;

  @ApiProperty({ description: 'winner Id' })
  @IsMongoId()
  winnerId: string;

  @IsNumber()
  @Min(0)
  roundNumber
}


export enum MatchTimeStatus {
  RESUME = 'resume',
  PAUSE = 'pause',
}

export class MatchTimeUpdateDto {

  @ApiProperty({ description: 'Live match Id' })
  @IsMongoId()
  matchId: string;

  @ApiProperty({ description: 'Live match Id' })
  @IsMongoId()
  liveMatchId: string;

  @ApiProperty({ enum: MatchTimeStatus, description: 'Match time update type' })
  @IsEnum(MatchTimeStatus)
  type: MatchTimeStatus;
}