import { Type } from 'class-transformer';
import { IsMongoId, IsOptional, IsNumber, Min, IsIn, IsArray, ValidateNested } from 'class-validator';

class Set {
  
  @IsNumber()
  @Min(0)
  score: number;
}
export class UpdateMatchScoreDto {
  @IsMongoId()
  matchId: string;

  @IsMongoId()
  liveMatchId: string;

  @IsMongoId()
  roundId: string;

  // @IsMongoId()
  // participantId: string;

  // @IsNumber()
  // @Min(0)
  // score: number;


  // @IsOptional()
  // @IsNumber()
  // setIndex: number; // if provided, update that set; if missing, push new set

  @IsOptional()
  @IsIn(['none', 'injury', 'foul'])
  penalty?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => Set)
  p1sets: Set[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => Set)
  p2sets: Set[];

}