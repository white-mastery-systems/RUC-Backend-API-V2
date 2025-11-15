import {
  Controller,
  Get,
  Param,
  ValidationPipe,
  Request,
  Query,
  Post,
  UseInterceptors,
  Body,
  UploadedFiles,
  BadRequestException,
} from '@nestjs/common';
import { ApiObjectResponse, ApiPaginatedResponse, Auth } from 'src/common/decorators';
import { MSG, TITLE } from 'src/common/constants';
import { ApiConsumes, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { IsMongoIdDto, StringResponseDto } from 'src/common/dtos';
import { AuthRequest } from 'src/common/interfaces';

import { RegisterService } from '../service';
import {
  RegistrationDto,
} from '../dto';
import { FileFieldsInterceptor, FilesInterceptor } from '@nest-lab/fastify-multer';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { Registerv2Service } from '../service/registerv2.service ';

@Controller('web/register')
export class RegisterController {
  constructor(private readonly registerService: RegisterService, private readonly registerv2Service: Registerv2Service) {}

  @Post()
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: TITLE.COMMON.CREATE('Tournament') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.CREATE('Tournament'),
    type: StringResponseDto,
  })
  @UseInterceptors(FilesInterceptor('files'))
  async register(@Request() req: AuthRequest, @Body() body: any, @UploadedFiles() files: Express.Multer.File[]) {
    if (typeof body.formdata === 'string') {
      body.formdata = JSON.parse(body.formdata);
    }
    if(files?.length != body.formdata.fileNames.length){
      throw new BadRequestException('The files and its filenames do not match');
    }
    let createRequestDto = plainToInstance(
        RegistrationDto,
        body.formdata,
      );

    const errors = await validate(createRequestDto);
    console.log(errors);
    if (errors.length) {
      const errorMessages = errors.flatMap((error) => {
        const messages: any = [];
        if (error.constraints) {
          messages.push(...Object.values(error.constraints));
        }
        if (error.children?.length) {
          for (const child of error.children) {
            if (child.constraints) {
              messages.push(...Object.values(child.constraints));
            }
          }
        }
        return messages;
      });
      throw new BadRequestException(errorMessages);
    }
    return this.registerv2Service.registerv2(createRequestDto, files);
  }

}
