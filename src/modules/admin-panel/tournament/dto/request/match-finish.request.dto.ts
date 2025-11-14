import { ApiProperty } from "@nestjs/swagger";
import { IsMongoId } from "class-validator";

export class finishMatchDto {

  @ApiProperty({ description: 'match Id' })
  @IsMongoId()
  matchId: string;

  @ApiProperty({ description: 'live match Id' })
  @IsMongoId()
  liveMatchId: string;

  @ApiProperty({ description: 'round Id' })
  @IsMongoId()
  winnerId: string;
}