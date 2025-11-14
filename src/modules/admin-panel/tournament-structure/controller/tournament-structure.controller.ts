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
} from '@nestjs/common';
import { ApiObjectResponse, ApiPaginatedResponse, Auth } from 'src/common/decorators';
import { MSG, TITLE } from 'src/common/constants';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import { IsMongoIdDto, ListRequestDto, StringResponseDto } from 'src/common/dtos';
import { AuthRequest } from 'src/common/interfaces';

import { TournamentStructureService } from '../service';
import {
  CreateTournamentStructureDto,
  UpdateTournamentStructureDto,
  UpdateTournamentStructureStatusDto,
  TournamentStructureResponseDto
} from '../dto';

@Auth()
@Controller('admin/tournament-structure')
export class TournamentStructureController {
  constructor(private readonly tournamentStructureService: TournamentStructureService) {}

  @Post()
  @ApiOperation({ summary: TITLE.COMMON.CREATE('Tournament Structure') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.CREATE('Tournament Structure'),
    type: StringResponseDto,
  })
  create(@Request() req: AuthRequest, @Body(ValidationPipe) createTournamentStructureDto: CreateTournamentStructureDto) {
    return this.tournamentStructureService.create(createTournamentStructureDto, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: TITLE.COMMON.FETCH_ALL('Tournament Structure') })
  @ApiPaginatedResponse(TournamentStructureResponseDto, MSG.COMMON.FETCH_ALL('Tournament Structure'))
  getAll(@Request() req: AuthRequest) {
    return this.tournamentStructureService.getAll();
  }

  @Get('list')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_PAGINATE('Tournament Structure') })
  @ApiPaginatedResponse(TournamentStructureResponseDto, MSG.COMMON.FETCH_PAGINATED('Tournament Structure'))
  getPaginated(@Request() req: AuthRequest, @Query(ValidationPipe) listRequestDto: ListRequestDto) {
    return this.tournamentStructureService.getPaginated(listRequestDto);
  }

  @Get(':id')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_ONE('Tournament Structure') })
  @ApiObjectResponse(TournamentStructureResponseDto, MSG.COMMON.FETCH_ONE('Tournament Structure'))
  async findOne(@Request() req: AuthRequest, @Param(ValidationPipe) { id }: IsMongoIdDto) {
    return this.tournamentStructureService.findOne(id);
  }

  @Put()
  @ApiOperation({ summary: TITLE.COMMON.UPDATE('Tournament Structure') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.UPDATE('Tournament Structure'),
    type: StringResponseDto,
  })
  update(@Request() req: AuthRequest, @Body(ValidationPipe) updateTournamentStructureDto: UpdateTournamentStructureDto) {
    return this.tournamentStructureService.update(updateTournamentStructureDto, req.user.id);
  }

  @Post('status')
  @ApiOperation({ summary: TITLE.COMMON.STATUS_UPDATE('Tournament Structure') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.STATUS_UPDATE('Tournament Structure'),
    type: StringResponseDto,
  })
  statusUpdate(
    @Request() req: AuthRequest,
    @Body(ValidationPipe)
    updateTournamentStructureStatusDto: UpdateTournamentStructureStatusDto,
  ) {
    return this.tournamentStructureService.statusUpdate(updateTournamentStructureStatusDto, req.user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: TITLE.COMMON.DELETE('Tournament Structure') })
  @ApiResponse({
    status: 200,
    description: MSG.COMMON.DELETE('Tournament Structure'),
    type: StringResponseDto,
  })
  async delete(@Request() req: AuthRequest, @Param(ValidationPipe) { id }: IsMongoIdDto) {
    return await this.tournamentStructureService.delete(id, req.user.id);
  }
}
