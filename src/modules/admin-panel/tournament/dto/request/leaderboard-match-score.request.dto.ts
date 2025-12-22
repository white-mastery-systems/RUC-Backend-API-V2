import { Type } from 'class-transformer';
import { IsMongoId, IsOptional, IsNumber, Min, IsIn, IsArray, ValidateNested, IsString, ValidateIf } from 'class-validator';
import { scoreType } from 'src/common/schemas/tournament/tournaments.schema';

class Set {

  @IsString()
  name: string;

  @IsNumber()
  @Min(0)
  score: number;

  @ValidateIf((o) => o.scoreType === scoreType.TIME)
  @IsNumber()
  @Min(1)
  time: number; // Only validate if scoreType is 'time'

  @ValidateIf((o) => o.scoreType === scoreType.DISTANCE)
  @IsNumber()
  @Min(1)
  distance: number; // Only validate if scoreType is 'distance'

  @ValidateIf((o) => o.scoreType === scoreType.HEIGHT)
  @IsNumber()
  @Min(1)
  height: number; // Only validate if scoreType is 'height'
}
export class LeaderboardMatchScoreDto {
  @IsMongoId()
  matchId: string;

  @IsOptional()
  @IsIn(['none', 'injury', 'foul'])
  penalty?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => Set)
  sets: Set[];

}