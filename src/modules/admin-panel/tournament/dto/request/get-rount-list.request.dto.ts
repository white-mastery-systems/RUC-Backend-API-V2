import { IsNumber, IsOptional, IsString, IsEnum, Max, IsMongoId } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { ListTypes, RequestStatus } from 'src/common/enums';

export class GetRoundListRequestDto {
    @ApiProperty({ description: 'participant Categories Id' })
    @IsMongoId()
    participantCategoryId: string;
  
    @ApiProperty({ description: 'tournament Id' })
    @IsMongoId()
    tournamentId: string;
}
