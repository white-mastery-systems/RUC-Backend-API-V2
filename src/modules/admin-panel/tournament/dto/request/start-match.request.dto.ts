import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsMongoId, IsNumber, Min } from "class-validator";

export class StartMatchDto {

  @ApiProperty({ description: 'tournament Id' })
  @IsMongoId()
  tournamentId: string;

  @ApiProperty({ description: 'player Format Id' })
  @IsMongoId()
  participantCategoryId: string;

  @ApiProperty({ description: 'match Id' })
  @IsMongoId()
  matchId: string;

  @ApiProperty({ description: 'Match schema participant Id' })
  @IsMongoId()
  serverId: string;
}


export class StopMatchDto {

  @ApiProperty({ description: 'tournament Id' })
  @IsMongoId()
  tournamentId: string;

  @ApiProperty({ description: 'player Format Id' })
  @IsMongoId()
  participantCategoryId: string;

  @ApiProperty({ description: 'match Id' })
  @IsMongoId()
  matchId: string;

  @ApiProperty({ description: 'winner Id' })
  @IsMongoId()
  winnerId: string;
  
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