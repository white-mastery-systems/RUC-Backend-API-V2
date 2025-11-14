import {
  Controller,
  Get,
  Param,
  ValidationPipe,
  Request,
  Query,
} from '@nestjs/common';
import { ApiObjectResponse, ApiPaginatedResponse, Auth } from 'src/common/decorators';
import { MSG, TITLE } from 'src/common/constants';
import { ApiOperation } from '@nestjs/swagger';
import { IsMongoIdDto } from 'src/common/dtos';
import { AuthRequest } from 'src/common/interfaces';

import { TournamentService } from '../service';
import {
  ListRequestDto,
  TournamentResponseDto
} from '../dto';

@Controller('web/tournament')
export class TournamentController {
  constructor(private readonly tournamentService: TournamentService) {}

  @Get('list')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_PAGINATE('Tournament') })
  @ApiPaginatedResponse(TournamentResponseDto, MSG.COMMON.FETCH_PAGINATED('Tournament'))
  getPaginated(@Request() req: AuthRequest, @Query(ValidationPipe) listRequestDto: ListRequestDto) {
    return this.tournamentService.getPaginated(listRequestDto);
  }
  
  @Get()
  @ApiOperation({ summary: TITLE.COMMON.FETCH_ALL('Tournament') })
  @ApiPaginatedResponse(TournamentResponseDto, MSG.COMMON.FETCH_ALL('Tournament'))
  getAll(@Request() req: AuthRequest) {
    return this.tournamentService.getAll();
  }

  @Get(':id')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_ONE('Tournament') })
  @ApiObjectResponse(TournamentResponseDto, MSG.COMMON.FETCH_ONE('Tournament'))
  async findOne(@Request() req: AuthRequest, @Param(ValidationPipe) { id }: IsMongoIdDto) {
    return this.tournamentService.findOne(id);
  }

  @Get('live-tournament-details/:id')
    @ApiOperation({ summary: TITLE.COMMON.FETCH_PAGINATE('Tournament') })
    @ApiPaginatedResponse(TournamentResponseDto, MSG.COMMON.FETCH_PAGINATED('Tournament'))
    getLiveTournamentDetails(@Request() req: AuthRequest, @Param(ValidationPipe) { id }: IsMongoIdDto) {
      return this.tournamentService.getLiveTournamentDetails(id);
    }

    @Get('live-tournament-player/:id')
    @ApiOperation({ summary: TITLE.COMMON.FETCH_PAGINATE('Tournament') })
    @ApiPaginatedResponse(TournamentResponseDto, MSG.COMMON.FETCH_PAGINATED('Tournament'))
    getLiveTournamentplayerDetails(@Request() req: AuthRequest, @Param(ValidationPipe) { id }: IsMongoIdDto) {
      return this.tournamentService.getLiveTournamentPlayerList(id);
    }

    
    @Get('live-match')
    @ApiOperation({ summary: TITLE.COMMON.FETCH_PAGINATE('Tournament') })
    @ApiPaginatedResponse(TournamentResponseDto, MSG.COMMON.FETCH_PAGINATED('Tournament'))
    liveMatch(@Request() req: AuthRequest) {
      return this.tournamentService.getLiveMatchDetails();
    }

}
