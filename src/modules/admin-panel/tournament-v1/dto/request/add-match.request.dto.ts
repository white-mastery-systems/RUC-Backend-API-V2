import { ApiProperty } from '@nestjs/swagger';
import { IsMongoId, IsNotEmpty, IsString, IsBoolean, IsDateString, IsNumber, ValidateNested, IsArray } from 'class-validator';
import { Type } from 'class-transformer';

export class AddMatchRoundDto {
  @ApiProperty({ description: 'Round number' })
  @IsNumber()
  matchIndex: number;

  @ApiProperty({ description: 'Participant 1 ID' })
  @IsMongoId()
  participant1: string;

  @ApiProperty({ description: 'Participant 2 ID' })
  @IsMongoId()
  participant2: string;

  @ApiProperty({ description: 'Participant 1 Status', example: 'Active' })
  @IsString()
  participant1Status: string;

  @ApiProperty({ description: 'Participant 2 Status', example: 'Active' })
  @IsString()
  participant2Status: string;

  @ApiProperty({ description: 'Match name' })
  @IsString()
  @IsNotEmpty()
  matchName: string;

  @ApiProperty({ description: 'Match date (YYYY-MM-DD)' })
  @IsDateString()
  date: string;

  @ApiProperty({ description: 'Match time (hh:mm AM/PM)' })
  @IsString()
  time: string;

  @ApiProperty({ description: 'Match duration in minutes' })
  @IsNumber()
  duration: number;

  @ApiProperty({ description: 'Venue ID' })
  @IsString()
  venue: string;

  @ApiProperty({ description: 'Court ID' })
  @IsString()
  court: string;

  @ApiProperty({ description: 'Delay/Advance subsequent matches', default: false })
  @IsBoolean()
  adjustSubsequentMatches: boolean;

  @ApiProperty({ description: 'Court open time (optional)', required: false })
  @IsString()
  openTime?: string;

  @ApiProperty({ description: 'Court close time (optional)', required: false })
  @IsString()
  closeTime?: string;

  @ApiProperty({ description: 'Player format ID' })
  @IsMongoId()
  playerFormatId: string;

  @ApiProperty({ description: 'Tournament ID' })
  @IsMongoId()
  tournamentId: string;

  p1Details
  p2Details

  @ApiProperty({ description: 'Tournament ID' })
  @IsMongoId()
  matchId: string
  

  @ApiProperty({ description: 'Tournament ID' })
  @IsMongoId()
  roundId: string

}
