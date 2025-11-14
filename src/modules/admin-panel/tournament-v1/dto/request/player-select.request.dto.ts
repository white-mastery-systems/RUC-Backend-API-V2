import { ApiProperty } from "@nestjs/swagger";
import { IsMongoId } from "class-validator";


export class UpdatePlayerSelectDto {
  
  @ApiProperty({ description: 'participant Categories Id' })
  @IsMongoId()
  participantCategoriesId: string;

  @ApiProperty({ description: 'participant Ids' })
  @IsMongoId({each: true})
  participantIds: string[];

  @ApiProperty({ description: 'tournament Id' })
  @IsMongoId()
  tournamentId: string;
}