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
} from 'class-validator';
import { Type } from 'class-transformer';
import { AgreementsDto } from './add.request.dto';

export class UpdatePlayerDto {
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

  @ApiProperty({description: 'participant ID'})
  @IsMongoId()
  _id:string
}
