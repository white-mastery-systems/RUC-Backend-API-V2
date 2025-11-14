import { Exclude, Expose, Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

@Exclude()
export class sportLayoutResponseDto {

  @Expose()
  _id: string

  @Expose()
  name: string;

  @Expose()
  slugName: string;

  @Expose()
  description: string;


  @Expose()
  sectionList: any[];


  @Expose()
  sportId: string;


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
}
