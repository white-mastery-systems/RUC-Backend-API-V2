import { Type } from 'class-transformer';
import { IsMongoId, IsOptional, IsNumber, Min, IsIn, IsArray, ValidateNested, IsString } from 'class-validator';

class Set {

  @IsString()
  name: string;

  @IsNumber()
  @Min(0)
  score: number;
}
export class UpdateMatchScoreDto {
  @IsMongoId()
  matchId: string;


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