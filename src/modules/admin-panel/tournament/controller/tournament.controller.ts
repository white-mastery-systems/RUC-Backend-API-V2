import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Put,
  ValidationPipe,
  Request,
  Query,
  UseInterceptors,
  UploadedFiles,
  BadRequestException,
} from '@nestjs/common';
import { ApiObjectResponse, ApiPaginatedResponse, Auth, Permissions } from 'src/common/decorators';
import { MSG, TITLE } from 'src/common/constants';
import { ApiConsumes, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { IsMongoIdDto, ListRequestDto, StringResponseDto } from 'src/common/dtos';
import { AuthRequest } from 'src/common/interfaces';
import { FileFieldsInterceptor, FilesInterceptor } from '@nest-lab/fastify-multer';

import { TournamentService } from '../service';
import {
  CreateTournamentDto,
  UpdateTournamentDto,
  UpdateTournamentStatusDto,
  TournamentResponseDto,
  UpdatePlayerSelectDto,
  AddMatchRoundDto,
  ScheduleMatchDto,
  UpdateMatchScoreDto,
  StartMatchDto,
  GetPlayerSelectDto,
  UpdateServerMatchDto,
  StopMatchDto,
  MatchTimeUpdateDto,
  UpdateSponsorDto
} from '../dto';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { GetRoundListRequestDto } from '../dto/request/get-rount-list.request.dto';
import { GenerateMatchDto } from '../dto/request/generate-match.request.dto';
import { AddPlayerMatchRequestDto } from '../dto/request/add-player-match.request.dto';

@Auth()
@Controller('admin/tournament')
export class TournamentController {
  constructor(private readonly tournamentService: TournamentService) { }

  @Permissions('Tournament:Edit')
  @Post()
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: TITLE.COMMON.CREATE('Tournament') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.CREATE('Tournament'),
    type: StringResponseDto,
  })
  @UseInterceptors(FileFieldsInterceptor([
    { name: "scheduleFileUrl", maxCount: 1 },
    { name: "bannerImage", maxCount: 1 },
    { name: "logo", maxCount: 1 },
    { name: "rulebookUrl", maxCount: 1 }
  ]))
  async create(@Request() req: AuthRequest, @Body() body: any, @UploadedFiles() files: {
    scheduleFileUrl?: Express.Multer.File[];
    bannerImage?: Express.Multer.File[];
    logo?: Express.Multer.File[];
    rulebookUrl?: Express.Multer.File[];
  }) {

    if (typeof body.formdata === 'string') {
      body.formdata = JSON.parse(body.formdata);
    }
    // if (!files?.sponsorsLogo) {
    //   throw new BadRequestException('No sponsorsLogo files uploaded');
    // }

    // if (!body?.formdata?.sponsorsLogoName) {
    //   throw new BadRequestException('No sponsorsLogoName provided');
    // }

    // if (files.sponsorsLogo.length !== body.formdata.sponsorsLogoName.length) {
    //   throw new BadRequestException('The file and its filename do not match');
    // }
    let createRequestDto = plainToInstance(
      CreateTournamentDto,
      body.formdata,
    );

    const errors = await validate(createRequestDto);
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
    return this.tournamentService.create(createRequestDto, files, req.user);
  }

  @Get()
  @ApiOperation({ summary: TITLE.COMMON.FETCH_ALL('Tournament') })
  @ApiPaginatedResponse(TournamentResponseDto, MSG.COMMON.FETCH_ALL('Tournament'))
  getAll(@Request() req: AuthRequest) {
    return this.tournamentService.getAll();
  }

  @Permissions('Tournament:View')
  @Get('list')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_PAGINATE('Tournament') })
  @ApiPaginatedResponse(TournamentResponseDto, MSG.COMMON.FETCH_PAGINATED('Tournament'))
  getPaginated(@Request() req: AuthRequest, @Query(ValidationPipe) listRequestDto: ListRequestDto) {
    return this.tournamentService.getPaginated(listRequestDto);
  }

  @Permissions('Tournament:Edit')
  @Get(':id')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_ONE('Tournament') })
  @ApiObjectResponse(TournamentResponseDto, MSG.COMMON.FETCH_ONE('Tournament'))
  async findOne(@Request() req: AuthRequest, @Param(ValidationPipe) { id }: IsMongoIdDto) {
    return this.tournamentService.findOne(id);
  }

  @Permissions('Tournament:Edit')
  @Put()
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: TITLE.COMMON.UPDATE('Tournament') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.UPDATE('Tournament'),
    type: StringResponseDto,
  })
  @UseInterceptors(FileFieldsInterceptor([
    { name: "scheduleFileUrl", maxCount: 1 },
    { name: "bannerImage", maxCount: 1 },
    { name: "logo", maxCount: 1 },
    { name: "rulebookUrl", maxCount: 1 },
    { name: "sponsorsLogo", maxCount: 1 }
  ]))
  async update(@Request() req: AuthRequest, @Body() body: any, @UploadedFiles() files: {
    scheduleFileUrl?: Express.Multer.File[];
    bannerImage?: Express.Multer.File[];
    logo?: Express.Multer.File[];
    rulebookUrl?: Express.Multer.File[];
    sponsorsLogo?: Express.Multer.File[];
  }) {
    if (typeof body.formdata === 'string') {
      body.formdata = JSON.parse(body.formdata);
    }

    let updateRequestDto = plainToInstance(
      UpdateTournamentDto,
      body.formdata,
    );

    const errors = await validate(updateRequestDto);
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
    return this.tournamentService.update(updateRequestDto, files, req.user);
  }

  @Permissions('Tournament:Edit')
  @Post('status')
  @ApiOperation({ summary: TITLE.COMMON.STATUS_UPDATE('Tournament') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.STATUS_UPDATE('Tournament'),
    type: StringResponseDto,
  })
  statusUpdate(
    @Request() req: AuthRequest,
    @Body(ValidationPipe)
    updateTournamenStatusDto: UpdateTournamentStatusDto,
  ) {
    return this.tournamentService.statusUpdate(updateTournamenStatusDto, req.user.id, req.user.userName);
  }

  @Permissions('Tournament:Edit')
  @Patch(':id')
  @ApiOperation({ summary: TITLE.COMMON.DELETE('Tournament') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.DELETE('Tournament'),
    type: StringResponseDto,
  })
  async delete(@Request() req: AuthRequest, @Param(ValidationPipe) { id }: IsMongoIdDto) {
    return await this.tournamentService.delete(id, req.user.id, req.user.userName);
  }

  @Get('selected-player/:id')
  @ApiOperation({ summary: TITLE.COMMON.STATUS_UPDATE('Player') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.STATUS_UPDATE('Player'),
    type: StringResponseDto,
  })
  getSelectedPlayerByCategory(
    @Request() req: AuthRequest, @Param(ValidationPipe) { id }: IsMongoIdDto
  ) {
    return this.tournamentService.getSelectedPlayer(id);
  }


  @Post('get-player-category')
  @ApiOperation({ summary: TITLE.COMMON.STATUS_UPDATE('Player') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.STATUS_UPDATE('Player'),
    type: StringResponseDto,
  })
  getPlayerByCategory(
    @Request() req: AuthRequest,
    @Body(ValidationPipe)
    getPlayerSelectDto: GetPlayerSelectDto,
  ) {
    return this.tournamentService.getPlayerByCategory(getPlayerSelectDto);
  }

  @Post('player-select')
  @ApiOperation({ summary: TITLE.COMMON.STATUS_UPDATE('Player') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.STATUS_UPDATE('Player'),
    type: StringResponseDto,
  })
  playerSelect(
    @Request() req: AuthRequest,
    @Body(ValidationPipe)
    updatePlayerSelectDto: UpdatePlayerSelectDto,
  ) {
    return this.tournamentService.playerSelect(updatePlayerSelectDto, req.user);
  }


  @Post('generate-match')
  @ApiOperation({ summary: TITLE.COMMON.STATUS_UPDATE('Player') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.STATUS_UPDATE('Player'),
    type: StringResponseDto,
  })
  generateMatch(
    @Request() req: AuthRequest,
    @Body(ValidationPipe)
    generateMatchDto: GenerateMatchDto,
  ) {
    return this.tournamentService.generateMatch(generateMatchDto, req.user);
  }

  @Post('add-player-match')
  @ApiOperation({ summary: TITLE.COMMON.STATUS_UPDATE('Add Match') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.STATUS_UPDATE('Add Match'),
    type: StringResponseDto,
  })
  addPlayerToMatch(
    @Request() req: AuthRequest,
    @Body(ValidationPipe)
    addPlayerMatchRequestDto: AddPlayerMatchRequestDto,
  ) {
    return this.tournamentService.addPlayerToMatch(addPlayerMatchRequestDto, req.user);
  }

  @Post('add-match')
  @ApiOperation({ summary: TITLE.COMMON.STATUS_UPDATE('Add Match') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.STATUS_UPDATE('Add Match'),
    type: StringResponseDto,
  })
  addMatch(
    @Request() req: AuthRequest,
    @Body(ValidationPipe)
    addMatchRoundDto: AddMatchRoundDto,
  ) {
    return this.tournamentService.addMatch(addMatchRoundDto, req.user);
  }


  @Post('update-match')
  @ApiOperation({ summary: TITLE.COMMON.STATUS_UPDATE('Add Match') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.STATUS_UPDATE('Add Match'),
    type: StringResponseDto,
  })
  updateMatch(
    @Request() req: AuthRequest,
    @Body(ValidationPipe)
    addMatchRoundDto: any,
  ) {
    return this.tournamentService.updateMatch(addMatchRoundDto, req.user);
  }



  @Post('schedule-match')
  @ApiOperation({ summary: TITLE.COMMON.STATUS_UPDATE('Add Match') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.STATUS_UPDATE('Add Match'),
    type: StringResponseDto,
  })
  ScheduleMatch(
    @Request() req: AuthRequest,
    @Body(ValidationPipe)
    scheduleMatchDto: ScheduleMatchDto,
  ) {
    return this.tournamentService.ScheduleMatch(scheduleMatchDto, req.user);
  }

  @Post('start-match')
  @ApiOperation({ summary: TITLE.COMMON.STATUS_UPDATE('Add Match') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.STATUS_UPDATE('Add Match'),
    type: StringResponseDto,
  })
  startMatch(
    @Request() req: AuthRequest,
    @Body(ValidationPipe)
    startMatchDto: StartMatchDto,
  ) {
    return this.tournamentService.startMatch(startMatchDto, req.user);
  }

  @Post('stop-match')
  @ApiOperation({ summary: TITLE.COMMON.STATUS_UPDATE('Add Match') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.STATUS_UPDATE('Add Match'),
    type: StringResponseDto,
  })
  stopMatch(
    @Request() req: AuthRequest,
    @Body(ValidationPipe)
    stopMatchDto: StopMatchDto,
  ) {
    return this.tournamentService.stopMatch(stopMatchDto, req.user);
  }

  @Post('match-time-update')
  @ApiOperation({ summary: TITLE.COMMON.STATUS_UPDATE('Add Match') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.STATUS_UPDATE('Add Match'),
    type: StringResponseDto,
  })
  matchTimeUpdate(
    @Request() req: AuthRequest,
    @Body(ValidationPipe)
    matchTimeUpdateDto: MatchTimeUpdateDto,
  ) {
    return this.tournamentService.matchTimeUpdate(matchTimeUpdateDto, req.user);
  }


  @Post('update-score')
  @ApiOperation({ summary: TITLE.COMMON.STATUS_UPDATE('Add Match') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.STATUS_UPDATE('Add Match'),
    type: StringResponseDto,
  })
  updateScore(
    @Request() req: AuthRequest,
    @Body(ValidationPipe)
    UpdateMatchScoreDto: UpdateMatchScoreDto,
  ) {
    return this.tournamentService.updateScore(UpdateMatchScoreDto, req.user);
  }

  @Post('get-match-details')
  @ApiOperation({ summary: TITLE.COMMON.STATUS_UPDATE('Add Match') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.STATUS_UPDATE('Add Match'),
    type: StringResponseDto,
  })
  getMatchDetails(
    @Request() req: AuthRequest,
    @Body(ValidationPipe)
    UpdateMatchScoreDto,
  ) {
    return this.tournamentService.getMatchDetails(UpdateMatchScoreDto, req.user);
  }

  @Post('update-serve')
  @ApiOperation({ summary: TITLE.COMMON.STATUS_UPDATE('Add Match') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.STATUS_UPDATE('Add Match'),
    type: StringResponseDto,
  })
  updateServe(
    @Request() req: AuthRequest,
    @Body(ValidationPipe)
    updateServerMatchDto: UpdateServerMatchDto,
  ) {
    return this.tournamentService.updateServeMatch(updateServerMatchDto, req.user);
  }


  // get match list 

  @Get('get-round')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_PAGINATE('Tournament') })
  @ApiPaginatedResponse(TournamentResponseDto, MSG.COMMON.FETCH_PAGINATED('Tournament'))
  getRountList(@Request() req: AuthRequest, @Query(ValidationPipe) listRequestDto: GetRoundListRequestDto) {
    return this.tournamentService.getRountList(listRequestDto);
  }

  @Get('get-live-detail')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_PAGINATE('Tournament') })
  @ApiPaginatedResponse(TournamentResponseDto, MSG.COMMON.FETCH_PAGINATED('Tournament'))
  getLiveDetails(@Request() req: AuthRequest) {
    return this.tournamentService.getLiveDetails();
  }

  @Get('live-tournament-details/:id')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_PAGINATE('Tournament') })
  @ApiPaginatedResponse(TournamentResponseDto, MSG.COMMON.FETCH_PAGINATED('Tournament'))
  getLiveTournamentDetails(@Request() req: AuthRequest, @Param(ValidationPipe) { id }: IsMongoIdDto) {
    return this.tournamentService.getLiveTournamentDetails(id);
  }


  @Get('dashboard')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_PAGINATE('Tournament') })
  @ApiPaginatedResponse(TournamentResponseDto, MSG.COMMON.FETCH_PAGINATED('Tournament'))
  getDashboard(@Request() req: AuthRequest) {
    return this.tournamentService.getDashboard();
  }


  @Put('sponsor')
  @UseInterceptors(FilesInterceptor('files'))
  async updateSponsor(
    @Request() req: AuthRequest,
    @Body() body: any,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    if (typeof body.formdata === 'string') {
      body.formdata = JSON.parse(body.formdata);
    }

    const { action } = body.formdata;

    // DELETE SPONSOR IN SAME API
    if (action === 'delete') {
      return this.tournamentService.deleteSponsor(
        body.formdata.tournamentId,
        body.formdata.type,
        req.user.id,
      );
    }

    // EXISTING UPDATE LOGIC CONTINUES HERE
    if (files.length !== body.formdata.fileNames.length) {
      throw new BadRequestException('Files and filenames count mismatch');
    }

    const dto = plainToInstance(UpdateSponsorDto, body.formdata);
    const errors = await validate(dto, { whitelist: true });

    if (errors.length) {
      const messages: string[] = [];

      const walk = (e: any) => {
        if (e.constraints && typeof e.constraints === 'object') {
          messages.push(
            ...Object.values(e.constraints as Record<string, string>)
          );
        }

        if (Array.isArray(e.children)) {
          e.children.forEach((child: any) => walk(child));
        }
      };

      errors.forEach((item: any) => walk(item));

      throw new BadRequestException(messages);
    }

    return this.tournamentService.updateSponsor(dto, files, req.user.id);
  }


  @Put('partner')
  @UseInterceptors(FilesInterceptor('files'))
  async updatePartner(
    @Request() req: AuthRequest,
    @Body() body: any,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    if (typeof body.formdata === 'string') {
      body.formdata = JSON.parse(body.formdata);
    }

    const { action } = body.formdata;

    // DELETE PARTNER IN SAME API
    if (action === 'delete') {
      return this.tournamentService.deletePartner(
        body.formdata.tournamentId,
        body.formdata.type,
        req.user.id,
      );
    }

    // EXISTING UPDATE LOGIC CONTINUES HERE
    if (files.length !== body.formdata.fileNames.length) {
      throw new BadRequestException('Files and filenames count mismatch');
    }

    const dto = plainToInstance(UpdateSponsorDto, body.formdata);
    const errors = await validate(dto, { whitelist: true });

    if (errors.length) {
      const messages: string[] = [];

      const walk = (e: any) => {
        if (e.constraints && typeof e.constraints === 'object') {
          messages.push(
            ...Object.values(e.constraints as Record<string, string>)
          );
        }

        if (Array.isArray(e.children)) {
          e.children.forEach((child: any) => walk(child));
        }
      };

      errors.forEach((item: any) => walk(item));

      throw new BadRequestException(messages);
    }

    return this.tournamentService.updatePartner(dto, files, req.user.id);
  }


  @Get('category-participant/:id')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_ONE('Tournament') })
  @ApiObjectResponse(TournamentResponseDto, MSG.COMMON.FETCH_ONE('Tournament'))
  async findCategoryParticipantOne(@Request() req: AuthRequest, @Param(ValidationPipe) { id }: IsMongoIdDto) {
    return this.tournamentService.findTournamentParticipant(id);
  }


  @Get('remove-match-round')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_PAGINATE('Tournament') })
  @ApiPaginatedResponse(TournamentResponseDto, MSG.COMMON.FETCH_PAGINATED('Tournament'))
  removeMatchRound(@Request() req: AuthRequest, @Query(ValidationPipe) listRequestDto: GetRoundListRequestDto) {
    return this.tournamentService.removeMatchRound(listRequestDto);
  }

}
