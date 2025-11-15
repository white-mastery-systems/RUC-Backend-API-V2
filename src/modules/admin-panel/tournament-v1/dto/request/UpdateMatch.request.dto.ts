import { ApiProperty } from "@nestjs/swagger";
import { IsMongoId , IsString, IsNotEmpty, IsNumber, IsOptional, IsBoolean} from "class-validator";

export class UpdateMatchDto {
  @IsString()
  @IsNotEmpty()
  tournamentId: string;

  @IsString()
  @IsNotEmpty()
  playerFormatId: string;

  @IsString()
  @IsNotEmpty()
  roundId: string;

  @IsNumber()
  @IsOptional()
  roundNumber?: number;

  @IsNumber()
  @IsOptional()
  matchIndex?: number;

  @IsString()
  @IsOptional()
  participant1?: string;

  @IsString()
  @IsOptional()
  participant2?: string;

  @IsString()
  @IsOptional()
  participant1Status?: string;

  @IsString()
  @IsOptional()
  participant2Status?: string;

  @IsString()
  @IsOptional()
  matchName?: string;

  @IsString()
  @IsOptional()
  date?: string;

  @IsString()
  @IsOptional()
  time?: string;

  @IsNumber()
  @IsOptional()
  duration?: number;

  @IsString()
  @IsOptional()
  venue?: string;

  @IsString()
  @IsOptional()
  court?: string;

  @IsBoolean()
  @IsOptional()
  adjustSubsequentMatches?: boolean;

  @IsString()
  @IsOptional()
  openTime?: string;

  @IsString()
  @IsOptional()
  closeTime?: string;
}