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
  Put,
} from '@nestjs/common';
import { ApiObjectResponse, ApiPaginatedResponse, Auth, Permissions } from 'src/common/decorators';
import { MSG, TITLE } from 'src/common/constants';
import { ApiConsumes, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { IsMongoIdDto, StringResponseDto, ListRequestDto } from 'src/common/dtos';
import { AuthRequest } from 'src/common/interfaces';

import { PlayerManagementService } from '../service';
import {
  RegistrationDto,
  PlayerResponseDto,
  UpdatePlayerDto
} from '../dto';
import { FileFieldsInterceptor, FilesInterceptor } from '@nest-lab/fastify-multer';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';

@Auth()
@Controller('admin/player')
export class PlayerManagementController {
  constructor(private readonly playerManagementService: PlayerManagementService) { }

  @Permissions('Player:Edit')
  @Post()
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: TITLE.COMMON.CREATE('Players') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.CREATE('Players'),
    type: StringResponseDto,
  })
  @UseInterceptors(FilesInterceptor('files'))
  async AddPlayer(
    @Request() req: AuthRequest,
    @Body() body: any,
    @UploadedFiles() files: Express.Multer.File[]
  ) {
    // fileNames is sent as JSON string
    const fileNames = JSON.parse(body.fileNames || '[]');
    // const categoriesId = JSON.parse(body.categoriesId || '[]');
    const participant = JSON.parse(body.participant || '[]');

    if (files?.length !== fileNames.length) {
      throw new BadRequestException('The files and its filenames do not match');
    }

    // Combine parsed values into DTO
    const createRequestDto = plainToInstance(RegistrationDto, {
      participant,
      tournamentId: body.tournamentId,
      fileNames: fileNames,
    });

    const errors = await validate(createRequestDto);

    if (errors.length) {
      const errorMessages = errors.flatMap((error) => {
        const messages: string[] = [];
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

    return this.playerManagementService.registerNew(createRequestDto, files, req.user.userName,req.user.id);
  }

  @Permissions('Player:Edit')
  @Put()
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: TITLE.COMMON.CREATE('Players') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.CREATE('Players'),
    type: StringResponseDto,
  })
  @UseInterceptors(FilesInterceptor('files'))
  async updatePlayer(
    @Request() req: AuthRequest,
    @Body() body: any,
    @UploadedFiles() files: Express.Multer.File[]
  ) {
    // fileNames is sent as JSON string
    const fileNames = JSON.parse(body.fileNames || '[]');
    // const categoriesId = JSON.parse(body.categoriesId || '[]');
    const participant = JSON.parse(body.participant || '[]');

    if (files?.length !== fileNames.length) {
      throw new BadRequestException('The files and its filenames do not match');
    }

    // Combine parsed values into DTO
    const createRequestDto = plainToInstance(RegistrationDto, {
      participant,
      tournamentId: body.tournamentId,
      fileNames: fileNames,
      _id: body._id,
    });

    const errors = await validate(createRequestDto);

    if (errors.length) {
      const errorMessages = errors.flatMap((error) => {
        const messages: string[] = [];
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

    return this.playerManagementService.updateRegistration(createRequestDto, files, req.user.userName,req.user.id);
  }


  @Get()
  @ApiOperation({ summary: TITLE.COMMON.FETCH_ALL('Players') })
  @ApiPaginatedResponse(PlayerResponseDto, MSG.COMMON.FETCH_ALL('Players'))
  getAll(@Request() req: AuthRequest) {
    return this.playerManagementService.getAll();
  }

  @Permissions('Player:View')
  @Get('list')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_PAGINATE('Players') })
  @ApiPaginatedResponse(PlayerResponseDto, MSG.COMMON.FETCH_PAGINATED('Players'))
  getPaginated(@Request() req: AuthRequest, @Query(ValidationPipe) listRequestDto: ListRequestDto) {
    return this.playerManagementService.getPaginated(listRequestDto);
  }

  @Permissions('Player:Delete')
  @Get(':id')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_ONE('Players') })
  @ApiObjectResponse(PlayerResponseDto, MSG.COMMON.FETCH_ONE('Players'))
  async findOne(@Request() req: AuthRequest, @Param(ValidationPipe) { id }: IsMongoIdDto) {
    return this.playerManagementService.findOne(id);
  }

}
