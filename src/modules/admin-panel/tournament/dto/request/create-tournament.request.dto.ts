import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsMongoId,
  IsArray,
  ValidateNested,
  IsEnum,
  IsBoolean,
  IsNumber,
  Min,
  Max,
  ValidateIf,
} from 'class-validator';
import { Type } from 'class-transformer';
import { RegistrationStatus, TournamentStatus } from 'src/common/schemas';
import { FormatStage, TournamentStructureType } from 'src/common/schemas/tournament/tournaments.schema';


class StageDetailsDto {
  @ApiProperty({ enum: TournamentStructureType})
  @IsEnum(TournamentStructureType)
  tournamentStructure: TournamentStructureType;

  @ApiProperty({ description: 'Number of legs', minimum: 1, maximum: 2 })
  @ValidateIf(o => o.tournamentStructure === TournamentStructureType.ROUND_ROBIN)
  @IsNumber()
  @Min(1)
  @Max(2)
  numberofLegs: number;

  @ApiProperty({ description: 'Group number', minimum: 1 })
  @ValidateIf(o => o.tournamentStructure === TournamentStructureType.ROUND_ROBIN)
  @IsNumber()
  @Min(1)
  group: number;
}
class ParticipantCategoryDto {
  @ApiProperty({ description: 'Player format ID' })
  @IsMongoId()
  FormatId: string;

  // @ApiProperty({ description: 'Name', example: "Men's Singles" })
  // @IsString()
  // name: string;

  @ApiProperty({ description: 'Number of rounds', example: 3 })
  @IsNumber()
  rounds: number;
}

class SubLocationDto {
  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsString()
  description: string;

  @ApiProperty()
  @IsNumber()
  capacity: number;
}

class VenueDto {
  @ApiProperty()
  @IsString()
  mainLocation: string;

  @ApiProperty()
  @IsString()
  venueDetails: string;

  @ApiProperty()
  @IsBoolean()
  hasCourts: boolean;

  @ApiProperty({ type: [SubLocationDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SubLocationDto)
  subLocations: SubLocationDto[];
}

class ScheduleInfoDto {
  @ApiProperty()
  startDate: Date;

  @ApiProperty()
  endDate: Date;

  @ApiProperty()
  timezone: string;

  @ApiProperty()
  scheduleDescription: string;

  @ApiProperty()
  scheduleFileUrl: string;
}

class RegistrationSettingsDto {
  @ApiProperty()
  startDate: Date;

  @ApiProperty()
  endDate: Date;

  @ApiProperty()
  @IsNumber()
  entryFee: number;

  @ApiProperty()
  @IsNumber()
  maxParticipants: number;

  @ApiProperty()
  eligibilityCriteria: string;
}

class MediaAssetsDto {
  @ApiProperty()
  bannerImage: string;

  @ApiProperty()
  logo: string;

  @ApiProperty()
  livestreamUrl: string;
}

class TournamentRulesDto {
  @ApiProperty()
  generalRules: string;

  @ApiProperty()
  rulebookUrl: string;
}

class SponsorInfoDto {
  @ApiProperty()
  name: string;

  @ApiProperty()
  logo: string;

  @ApiProperty()
  website: string;
}

export class CreateTournamentDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty()
  shortName: string;

  @ApiProperty()
  description: string;

  @ApiProperty()
  tagline: string;

  @ApiProperty()
  @IsMongoId()
  sportsCategoryId: string;

  @ApiProperty()
  @IsMongoId()
  sportsId: string;

  // @ApiProperty({ type: [String], description: 'Array of tournament StructureId MongoDB ObjectIds' })
  // @IsArray()
  // @IsMongoId({ each: true })
  // tournamentStructureId: string[];

  @ApiProperty({ type: [String], description: 'Array of participant category MongoDB ObjectIds' })
  @IsArray()
  @IsMongoId({ each: true })
  participantCategoryId: string[];

  @ApiProperty()
  matchDuration: string;

  @ApiProperty()
  @IsBoolean()
  hasPrizePool: boolean;

  @ApiProperty()
  prize: string;

  @ApiProperty({ type: [VenueDto] })
  @ValidateNested({ each: true })
  @Type(() => VenueDto)
  venues: VenueDto[];

  @ApiProperty({ type: ScheduleInfoDto })
  @ValidateNested()
  @Type(() => ScheduleInfoDto)
  schedule: ScheduleInfoDto;

  @ApiProperty({ type: RegistrationSettingsDto })
  @ValidateNested()
  @Type(() => RegistrationSettingsDto)
  registration: RegistrationSettingsDto;

  @ApiProperty({ type: MediaAssetsDto })
  @ValidateNested()
  @Type(() => MediaAssetsDto)
  mediaAssets: MediaAssetsDto;

  @ApiProperty({ type: TournamentRulesDto })
  @ValidateNested()
  @Type(() => TournamentRulesDto)
  rules: TournamentRulesDto;

  // @ApiProperty({ type: [SponsorInfoDto] })
  // sponsors: SponsorInfoDto[];

  // @ApiProperty({ enum: TournamentStatus, default: TournamentStatus.ACTIVE })
  // @IsEnum(TournamentStatus)
  // status: TournamentStatus;

  @ApiProperty({ enum: RegistrationStatus, default: RegistrationStatus.OPEN })
  @IsEnum(RegistrationStatus)
  registrationStatus: RegistrationStatus;

  @ApiProperty({ enum: FormatStage, default: FormatStage.SINGLE })
  @IsEnum(FormatStage)
  stage: FormatStage;

  @ApiProperty({ type: [StageDetailsDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => StageDetailsDto)
  stageDetails: StageDetailsDto[];

  @ApiProperty()
  @IsNumber()
  @Min(0)
  @Max(100)
  progress: number;

  @ApiProperty()
  @IsNumber()
  @Min(2)
  participantCount: number;

  @ApiProperty()
  @IsBoolean()
  isActive: boolean;

  sponsorsLogoName: string[]
  sportType: string;
}
