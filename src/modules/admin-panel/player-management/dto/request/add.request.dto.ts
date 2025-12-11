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
  agreeToRules: boolean;

  @ApiProperty()
  @IsBoolean()
  waiverConsent: boolean;

  @ApiProperty()
  @IsBoolean()
  acceptRisks: boolean;

  @ApiProperty()
  @IsBoolean()
  mediaUseConsent: boolean;

  @ApiProperty()
  @IsBoolean()
  declareAccurate: boolean;
}


export class ParticipantDto {

   @ApiProperty({
  type: [String],
  description: 'List of category IDs (MongoDB ObjectIds)',
  example: [
    "650f1d2b8c7a4a9c2d1b3f9a",
    "650f1d3e9b5c8d2f4a6b7c1d"
  ]
})
@IsArray()
@ArrayNotEmpty()
@IsMongoId({ each: true })   
categoriesId: string[];
 
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  middleName: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty()
  @IsDateString()
  @IsNotEmpty()
  dateOfBirth: Date;

  @ApiProperty({ enum: ['Male', 'Female', 'Other'] })
  @IsEnum(['Male', 'Female', 'Other'])
  gender: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  nationality: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  passportNumber: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  passportCopy: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  passportPhoto: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  tshirtSize: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  email: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  mobile: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  whatsapp: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  address: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  emergencyContactName: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  emergencyContactNumber: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  duprRating: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  pwrRanking: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  experienceLevel: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  yearsOfExperience: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  lastTournamentName: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  tournamentCountry: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  tournamentCity: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  tournamentResults: string;

  @ApiProperty({ type: AgreementsDto })
  @ValidateNested()
  @Type(() => AgreementsDto)
  agreements: AgreementsDto;

  signatureFile: string;
}


export class RegistrationDto {

  @ApiProperty({description: 'Tournament ID'})
  @IsMongoId()
  tournamentId:string

  @ApiProperty({ type: [ParticipantDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ParticipantDto)
  participant: ParticipantDto[];

  @ApiProperty({ type: [ParticipantDto] })
  @IsOptional()
  fileNames: string[]
}
