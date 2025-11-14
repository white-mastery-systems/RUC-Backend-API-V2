import { IsString, IsOptional, IsMongoId } from 'class-validator';

export class CreateLayoutRequestDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsString()
  slugName: string;

  @IsMongoId()
  sportId: string;
}


export class UpdateLayoutRequestDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsString()
  slugName: string;

  @IsMongoId()
  sportId: string;

  @IsMongoId()
  _id: string;
}