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
import { ApiOperation, ApiResponse } from "@nestjs/swagger";
import { MSG, TITLE } from "src/common/constants";
import { ApiPaginatedResponse, Auth } from "src/common/decorators";
import { StringResponseDto } from "src/common/dtos";
import { AuthRequest } from 'src/common/interfaces';
import { LeaderboardGenerateMatchDto, LeaderboardStopMatchDto, TournamentResponseDto } from '../dto';
import { LeaderboardService } from '../service';
import { LeaderboardMatchScoreDto } from '../dto/request/leaderboard-match-score.request.dto';
import { GetRoundListRequestDto } from '../dto/request/get-rount-list.request.dto';

@Auth()
@Controller('admin/leaderboard')
export class LeaderboardController {

  constructor(
    private readonly leaderboardService: LeaderboardService
  ){}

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
    leaderboardGenerateMatchDto: LeaderboardGenerateMatchDto,
  ) {
    return this.leaderboardService.generateMatch(leaderboardGenerateMatchDto, req.user);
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
    UpdateMatchScoreDto: LeaderboardMatchScoreDto,
  ) {
    return this.leaderboardService.updateScore(UpdateMatchScoreDto, req.user);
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
    stopMatchDto: LeaderboardStopMatchDto,
  ) {
    return this.leaderboardService.stopMatch(stopMatchDto, req.user);
  }

    @Get('get-live-detail')
    @ApiOperation({ summary: TITLE.COMMON.FETCH_PAGINATE('Tournament') })
    @ApiPaginatedResponse(TournamentResponseDto, MSG.COMMON.FETCH_PAGINATED('Tournament'))
    getLiveDetails(@Request() req: AuthRequest) {
      return this.leaderboardService.getLiveDetails();
    }

  @Get('get-round')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_PAGINATE('Tournament') })
  @ApiPaginatedResponse(TournamentResponseDto, MSG.COMMON.FETCH_PAGINATED('Tournament'))
  getRountList(@Request() req: AuthRequest, @Query(ValidationPipe) listRequestDto: GetRoundListRequestDto) {
    return this.leaderboardService.getRountList(listRequestDto);
  }

  
}