import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsMongoId,
  IsArray,
  ValidateNested,
  IsEnum,
  IsBoolean,
  IsDateString,
  ArrayNotEmpty,
  IsOptional,
} from 'class-validator';
import { Type } from 'class-transformer';

export class AgreementsDto {
  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  agreeToRules?: boolean;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  waiverConsent?: boolean;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  acceptRisks?: boolean;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  mediaUseConsent?: boolean;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  declareAccurate?: boolean;
}


export class ParticipantDto {

  @ApiProperty({
    type: [String],
    description: 'List of category IDs (MongoDB ObjectIds)'
  })
  @IsArray()
  @ArrayNotEmpty()
  @IsMongoId({ each: true })
  categoriesId: string[];

  @ApiProperty()
  @IsString()
  @IsOptional()
  firstName?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  middleName?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  lastName?: string;

  @ApiProperty()
  @IsDateString()
  @IsOptional()
  dateOfBirth?: Date;

  @ApiProperty({ enum: ['Male', 'Female', 'Other'] })
  @IsEnum(['Male', 'Female', 'Other'])
  gender: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  nationality?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  passportNumber?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  passportCopy?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  passportPhoto?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  tshirtSize?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  email?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  mobile?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  whatsapp?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  address?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  emergencyContactName?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  emergencyContactNumber?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  duprRating?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  pwrRanking?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  experienceLevel?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  yearsOfExperience?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  lastTournamentName?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  tournamentCountry?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  tournamentCity?: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  tournamentResults?: string;

  @ApiProperty({ type: AgreementsDto })
  @ValidateNested()
  @Type(() => AgreementsDto)
  @IsOptional()
  agreements?: AgreementsDto;

  @ApiProperty()
  @IsString()
  @IsOptional()
  signatureFile?: string;
}


export class RegistrationDto {

  @ApiProperty({ description: 'Tournament ID' })
  @IsMongoId()
  tournamentId: string;

  @ApiProperty({ type: [ParticipantDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ParticipantDto)
  participant: ParticipantDto[];

  @ApiProperty({ type: [String] })
  @IsOptional()
  fileNames?: string[];
}
