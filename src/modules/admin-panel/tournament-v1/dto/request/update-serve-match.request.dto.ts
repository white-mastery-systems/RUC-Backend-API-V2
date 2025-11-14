import { ApiProperty } from "@nestjs/swagger";
import { IsMongoId } from "class-validator";

export class UpdateServerMatchDto {

  @ApiProperty({ description: 'match Id' })
  @IsMongoId()
  matchId: string;

  @ApiProperty({ description: 'round Id' })
  @IsMongoId()
  serverId: string;

  @ApiProperty({ description: 'live match Id' })
  @IsMongoId()
  liveMatchId: string;
}