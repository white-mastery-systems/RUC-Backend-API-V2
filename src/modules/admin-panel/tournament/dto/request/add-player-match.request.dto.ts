import { Type } from 'class-transformer';
import {
  IsString,
  IsOptional,
  IsMongoId,
  IsDateString,
  IsNumber,
  IsBoolean
} from 'class-validator';

class PDetailsDto {
  @IsMongoId()
  participantId: string;

  @IsMongoId({ each: true })
  memberIds: string[];

  @IsOptional()
  @IsString()
  teamName?: string;
}

export class AddPlayerMatchRequestDto {

  @IsMongoId()
  _id: string

  @IsOptional()
  @IsMongoId()
  participant1?: string;

  @IsOptional()
  @IsMongoId()
  participant2?: string;

  @IsOptional()
  @Type(() => PDetailsDto)
  p1Details?: PDetailsDto;

  @IsOptional()
  @Type(() => PDetailsDto)
  p2Details?: PDetailsDto;

  @IsOptional()
  @IsString()
  participant1Status?: string;

  @IsOptional()
  @IsString()
  participant2Status?: string;

  @IsOptional()
  @IsString()
  matchName?: string;

  @IsOptional()
  @IsDateString()
  date?: string;

  @IsOptional()
  @IsString()
  time?: string; // "08:00 AM"

  @IsOptional()
  @IsNumber()
  duration?: number; // minutes

  @IsOptional()
  @IsString()
  venue?: string;

  @IsOptional()
  @IsString()
  court?: string;

  @IsOptional()
  @IsBoolean()
  isUpdate?: boolean;


  status:string
}
