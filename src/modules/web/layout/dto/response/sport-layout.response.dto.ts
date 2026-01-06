import { Exclude, Expose, Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

@Exclude()
export class sportLayoutResponseDto {

  @Expose()
  _id: string

  @Expose()
  name: string;

  @Expose()
  sectionList: any[];

  @Expose()
  createdBy: string;

  @Expose()
  updatedBy: string;

  
  @Expose()
  isActive: boolean;

  @Expose()
  isDelete: boolean;

  @Expose()
  tournamentDetails: any

  @Expose()
  layouts: boolean

  @Expose()
  primaryColor

  @Expose()
  secondaryColor

  @Expose()
  logo  
}
