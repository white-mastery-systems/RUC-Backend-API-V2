import { ApiProperty } from '@nestjs/swagger';
import { Exclude, Expose, Type } from 'class-transformer';
import { IsArray, IsBoolean, IsEnum, IsMongoId, IsNotEmpty, IsNumber, IsString, Max, Min, ValidateNested } from 'class-validator';
import { RegistrationStatus, TournamentStatus } from 'src/common/schemas';

@Exclude()
class ParticipantCategoryDto {
  @Expose()
  @ApiProperty({ description: 'Player format ID' })
  @IsMongoId()
  FormatId: string;

  // @ApiProperty({ description: 'Name', example: "Men's Singles" })
  // @IsString()
  // name: string;
  
  @Expose()
  @ApiProperty({ description: 'Number of rounds', example: 3 })
  @IsNumber()
  rounds: number;
}

@Exclude()
class SubLocationDto {
  @Expose()
  @ApiProperty()
  @IsString()
  name: string;

  @Expose()
  @ApiProperty()
  @IsString()
  description: string;

  @Expose()
  @ApiProperty()
  @IsNumber()
  capacity: number;
}

@Exclude()
class VenueDto {
  @Expose()
  @ApiProperty()
  @IsString()
  mainLocation: string;

  @Expose()
  @ApiProperty()
  @IsString()
  venueDetails: string;

  @Expose()
  @ApiProperty()
  @IsBoolean()
  hasCourts: boolean;

  @Expose()
  @ApiProperty({ type: [SubLocationDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SubLocationDto)
  subLocations: SubLocationDto[];
}

@Exclude()
class ScheduleInfoDto {
  @Expose()
  @ApiProperty()
  startDate: Date;

  @Expose()
  @ApiProperty()
  endDate: Date;

  @Expose()
  @ApiProperty()
  timezone: string;

  @Expose()
  @ApiProperty()
  scheduleDescription: string;

  @Expose()
  @ApiProperty()
  scheduleFileUrl: string;
}


@Exclude()
class RegistrationSettingsDto {
  @Expose()
  @ApiProperty()
  startDate: Date;

  @Expose()
  @ApiProperty()
  endDate: Date;

  @Expose()
  @ApiProperty()
  @IsNumber()
  entryFee: number;

  @Expose()
  @ApiProperty()
  @IsNumber()
  maxParticipants: number;

  @Expose()
  @ApiProperty()
  eligibilityCriteria: string;
}

@Exclude()
class MediaAssetsDto {
  @Expose()
  @ApiProperty()
  bannerImage: string;

  @Expose()
  @ApiProperty()
  logo: string;

  @Expose()
  @ApiProperty()
  livestreamUrl: string;
}

@Exclude()
class TournamentRulesDto {
  @Expose()
  @ApiProperty()
  generalRules: string;

  @Expose()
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

@Exclude()
export class UpdateTournamentDto {
  @Expose()
  @ApiProperty({ description: 'Player format ID' })
  @IsMongoId()
  _id: string;

  @Expose()
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;

  @Expose()
  @ApiProperty()
  shortName: string;

  @Expose()
  @ApiProperty()
  description: string;

  @Expose()
  @ApiProperty()
  tagline: string;

  @Expose()
  @ApiProperty()
  @IsMongoId()
  sportsCategoryId: string;

  @Expose()
  @ApiProperty()
  @IsMongoId()
  sportsId: string;

  @Expose()
  @ApiProperty()
  @IsMongoId()
  tournamentStructureId: string;

  @Expose()
  @ApiProperty({ type: [String], description: 'Array of participant category MongoDB ObjectIds' })
  @IsArray()
  @IsMongoId({ each: true })
  participantCategoryId: string[];

  @Expose()
  @ApiProperty()
  matchDuration: string;

  @Expose()
  @ApiProperty()
  @IsBoolean()
  hasPrizePool: boolean;

  @Expose()
  @ApiProperty()
  prize: string;

  @Expose()
  @ApiProperty({ type: [VenueDto] })
  @ValidateNested({ each: true })
  @Type(() => VenueDto)
  venues: VenueDto[];

  @Expose()
  @ApiProperty({ type: ScheduleInfoDto })
  @ValidateNested()
  @Type(() => ScheduleInfoDto)
  schedule: ScheduleInfoDto;

  
  @Expose()
  @ApiProperty({ type: RegistrationSettingsDto })
  @ValidateNested()
  @Type(() => RegistrationSettingsDto)
  registration: RegistrationSettingsDto;

  @Expose()
  @ApiProperty({ type: MediaAssetsDto })
  @ValidateNested()
  @Type(() => MediaAssetsDto)
  mediaAssets: MediaAssetsDto;

  @Expose()
  @ApiProperty({ type: TournamentRulesDto })
  @ValidateNested()
  @Type(() => TournamentRulesDto)
  rules: TournamentRulesDto;

  // @ApiProperty({ type: [SponsorInfoDto] })
  // sponsors: SponsorInfoDto[];

  // @ApiProperty({ enum: TournamentStatus, default: TournamentStatus.ACTIVE })
  // @IsEnum(TournamentStatus)
  // status: TournamentStatus;

  @Expose()
  @ApiProperty({ enum: RegistrationStatus, default: RegistrationStatus.OPEN })
  @IsEnum(RegistrationStatus)
  registrationStatus: RegistrationStatus;

  @Expose()
  @ApiProperty()
  @IsNumber()
  @Min(0)
  @Max(100)
  progress: number;

  @Expose()
  @ApiProperty()
  @IsBoolean()
  isActive: boolean;

  sponsorsLogoName: string[]
}



export class UpdateTournamentStatusDto {
  @ApiProperty({ enum: TournamentStatus })
  @IsEnum(TournamentStatus)
  isActive: TournamentStatus;

    @ApiProperty({ description: 'Player format ID' })
  @IsMongoId()
  _id: string;
}


export class DeleteTournamentDto {
  @ApiProperty({ description: 'Soft delete flag', example: true })
  @IsBoolean()
  isDeleted: boolean;
}
