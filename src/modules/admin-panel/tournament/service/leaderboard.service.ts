import { HttpException, Injectable, InternalServerErrorException } from "@nestjs/common";
import { ACTIVITY, MSG, NOTIFICATION_TEXT } from "src/common/constants";
import { ArrayResponseDto, ObjectResponseDto, StringResponseDto } from "src/common/dtos";
import { TournamentRepository } from "../repository";
import { TournamentParticipantRepository } from "../repository/tournament-participant.repository";
import { LeaderboardRepository } from "../repository/leaderboard.repository";
import { AdminSSEService } from "src/modules/common/sse/service";
import { LeaderboardMatchScoreDto } from "../dto/request/leaderboard-match-score.request.dto";
import { MatchRepository } from "../repository/match.repository";
import { MatchStatus, TournamentStatus } from "src/common/schemas";
import { ActivityLogService } from "src/modules/common/activity-log/service";
import { scoreType } from "src/common/schemas/tournament/tournaments.schema";
import { LeaderboardStopMatchDto } from "../dto";
import { Types } from "mongoose";
import { SportsCategoryRepository } from "../../sport-category/repository";
import { GetRoundListRequestDto } from "../dto/request/get-rount-list.request.dto";

@Injectable()
export class LeaderboardService {
  
  constructor(
    private readonly tournamentRepository: TournamentRepository,
    private readonly tournamentParticipantRepository: TournamentParticipantRepository,
    private readonly leaderboardRepository: LeaderboardRepository,
    private readonly matchRepository: MatchRepository,
    private readonly adminSSEService: AdminSSEService,
    private readonly activityLogService: ActivityLogService,
    private readonly sportsCategoryRepository: SportsCategoryRepository
  ){}

    async generateMatch(leaderboardGenerateMatchDto, userDetails): Promise<StringResponseDto> {
      try {

        const { participantCategoriesId, tournamentId } = leaderboardGenerateMatchDto;

        const tournament = await this.tournamentRepository.findOne(tournamentId);
        if (!tournament) throw new InternalServerErrorException(MSG.ERROR.INVALID('Tournament'));  
        
        const tournamentParticipant = await this.tournamentParticipantRepository.findByCategory(tournamentId, participantCategoriesId);
        if (!tournamentParticipant) throw new InternalServerErrorException(MSG.ERROR.INVALID('participantCategoriesId'));

        const participantList: any = tournamentParticipant.participant;

        let participant: any = []
        for (let i = 0; i < participantList.length; i++) {
          const leaderboard = {
            tournamentId: tournamentId,
            sportId: tournament.sportsId,
            participantCategoryId: participantCategoriesId,
            scoreType: tournament.scoreType,
            participantId: participantList[i]._id,
            memberIds: participantList[i].memberIds,
          }
          participant.push(leaderboard);
        }

        const updatedMListatch = await this.leaderboardRepository.bulkInsert(participant);
        if (!updatedMListatch) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Match'));

        this.adminSSEService.notifyUser(userDetails.id,
          { message:NOTIFICATION_TEXT.MATCH.GENERATE (userDetails.userName)}, 'match'
        );
        
        return { message: MSG.COMMON.CREATE('match') };
      } catch (error) {
        throw new InternalServerErrorException(error.message);
      }
    }

  async updateScore(
    updateMatchScoreDto: LeaderboardMatchScoreDto,
    userDetails,
  ): Promise<StringResponseDto> {
    try {
      const { matchId, sets } =
        updateMatchScoreDto;

      const liveMatchDetails =
        await this.leaderboardRepository.findOne(
          matchId,
        );
      if (!liveMatchDetails)
        throw new InternalServerErrorException(MSG.ERROR.INVALID('live match'));

      // if (liveMatchDetails.status != MatchStatus.LIVE)
      //   throw new InternalServerErrorException(MSG.ERROR.INVALID('live'));

      const tournament = await this.tournamentRepository.findOne(liveMatchDetails.tournamentId);
      if(!tournament) throw new InternalServerErrorException(MSG.ERROR.INVALID('tournament'));

      const updateScoreDetails: any = {
        matchId,
        sets,
      };

      if(liveMatchDetails.scoreType==scoreType.TIME)
        updateScoreDetails.time = sets[sets.length-1].time
      if(liveMatchDetails.scoreType==scoreType.DISTANCE)
        updateScoreDetails.distance = sets[sets.length-1].distance
      if(liveMatchDetails.scoreType==scoreType.HEIGHT)
        updateScoreDetails.height = sets[sets.length-1].height

      const updateScoreResult =
        await this.leaderboardRepository.UpdateLeaderboardScoreLiveMatch(
          updateScoreDetails,
        );
      if (!updateScoreResult)
        throw new InternalServerErrorException(
          MSG.ERROR.UPDATE_ERROR('Match Score'),
        );

        await this.updateRanks(liveMatchDetails.tournamentId, liveMatchDetails.participantCategoryId, tournament?.scoreType);

      // this.sSEService.broadcastToAll({ message: 'Match score Updated' })
      await this.activityLogService.logActivity(
        userDetails.id,
        ACTIVITY.MATCH.SCORE.action,
        ACTIVITY.MATCH.SCORE.description,
      );
                      this.adminSSEService.notifyUser(
                        userDetails.id,
                        { message:NOTIFICATION_TEXT.MATCH.SCORE(userDetails.userName)}, 'match'
                      );
      return { message: MSG.COMMON.UPDATE('Match score Updated') };
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }   

  async stopMatch(
    stopMatchDto: LeaderboardStopMatchDto,
    userDetails,
  ): Promise<StringResponseDto> {
    try {
      const {
        tournamentId,
        participantCategoryId
      } = stopMatchDto;

      const tournament = await this.tournamentRepository.findOne(tournamentId);
      if (!tournament)
        throw new InternalServerErrorException(MSG.ERROR.INVALID('Tournament'));

      const tournamentParticipant = await this.tournamentParticipantRepository.findByCategory(tournamentId, participantCategoryId);
      if(!tournamentParticipant)   throw new InternalServerErrorException(MSG.ERROR.INVALID('participant Category'));

      let participantScoreList: any = await this.leaderboardRepository.findManyByCategory(tournamentId, participantCategoryId);
      if(!participantScoreList?.length) throw new InternalServerErrorException(MSG.ERROR.INVALID('participant Category'));

      participantScoreList = participantScoreList.sort((a, b)=> a.rank - b.rank);

      const winners = participantScoreList.slice(0, tournament.winnerCount);

      const bulkOps = winners.map((p, index) => ({
      updateOne: {
        filter: { _id: p._id },
        update: { $set: { winnerRank: index + 1 } }, // Winner 1 = rank 1, Winner 2 = rank 2, etc.
      },
    }));

      const bulkTournamentParticipant = winners.map((p, index) => ({
  updateOne: {
    filter: {
      tournamentId: new Types.ObjectId(tournamentId),
      participantCategoryId: new Types.ObjectId(participantCategoryId),
      'participant._id': new Types.ObjectId(p.participantId),
    },
    update: {
      $set: {
        'participant.$.winnerRank': index + 1,
      },
    },
  },
}));


    await this.leaderboardRepository.bulkWrite(bulkOps);
    await this.tournamentParticipantRepository.bulkWrite(bulkTournamentParticipant);

      await this.activityLogService.logActivity(
        userDetails.id,
        ACTIVITY.MATCH.STOP.action,
        ACTIVITY.MATCH.STOP.description,
      );
                            this.adminSSEService.notifyUser(
                        userDetails.id,
                        { message:NOTIFICATION_TEXT.MATCH.STOP(userDetails.userName)}, 'match'
                      );

      return { message: MSG.COMMON.UPDATE('Match Completed') };
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

async  updateRanks(tournamentId: any, participantCategoryId: any, scoreType: scoreType) {

  const entries: any = await this.leaderboardRepository.findManyByCategory(tournamentId, participantCategoryId);
  if (entries && !entries.length) throw new InternalServerErrorException(MSG.ERROR.INVALID('participant Category'));;

  // Sort based on scoreType
  const sorted = entries.sort((a, b) => {
    const aVal = scoreType === 'time' ? a.time ?? Infinity : scoreType === 'distance' ? a.distance ?? -Infinity : a.height ?? -Infinity;
    const bVal = scoreType === 'time' ? b.time ?? Infinity : scoreType === 'distance' ? b.distance ?? -Infinity : b.height ?? -Infinity;
    return scoreType === 'time' ? aVal - bVal : bVal - aVal;
  });

  // Assign ranks with tie handling
  let rank = 1, skip = 1;
  const ops = sorted.map((p, i) => {
    if (i > 0) {
      const prevVal = scoreType === 'time' ? sorted[i - 1].time : scoreType === 'distance' ? sorted[i - 1].distance : sorted[i - 1].height;
      const currVal = scoreType === 'time' ? p.time : scoreType === 'distance' ? p.distance : p.height;
      if (currVal !== prevVal) { rank += skip; skip = 1; } else { skip++; }
    }
    return { updateOne: { filter: { _id: p._id }, update: { $set: { rank } } } };
  });

  await this.leaderboardRepository.bulkWrite(ops);
}


    async getLiveDetails(): Promise<ArrayResponseDto<any>> {
    try {
      const tournamentList: any = await this.tournamentRepository.getAll();
      if (!tournamentList) throw new InternalServerErrorException(MSG.ERROR.INVALID('Tournament'));

      let tournamentIds = tournamentList.map((el) => el._id.toString());
      const categoryIds = [...new Set(tournamentList.map((el) => el.sportsCategoryId))];

      const categoryList: any = await this.sportsCategoryRepository.findByIds(categoryIds);

      const formatList = categoryList?.flatMap((el) => el.playerFormats) ?? [];

      tournamentIds = tournamentIds.map((el) => new Types.ObjectId(el))

      const matchList = await this.leaderboardRepository.findManyMatch(tournamentIds);
      if (!matchList) throw new InternalServerErrorException(MSG.ERROR.INVALID('Match'));

      const liveMatch = await this.tournamentRepository.findLiveMatchByTournamentId(tournamentIds);

      const tournamentListData = await this.tournamentData(tournamentList, matchList, liveMatch, formatList)

      return new ArrayResponseDto(MSG.COMMON.FETCH_ALL('Tournament'), tournamentListData);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

    async tournamentData(list, matchList, liveMatch, formatList): Promise<any> {
      try {
        let matchCount = { live: 0, completed: 0, total: 0 }
        for (const el of list) {
          if (el.status != TournamentStatus.ACTIVE) continue;
  
          el.live = 0;
          el.completed = 0;
          el.total = 0;
          el.participantCategoriesName = [];
  
          const participantCategories = el.participantCategoryId || [];
          participantCategories.forEach((paca) => {
            if (formatList.length) {
              const format = formatList.find((f) => f._id.toString() == paca);
              if (format) {
                el.participantCategoriesName.push(format.formatName);
              }
            }
          });
  
          const tid = el._id.toString();
  
          const matchCount = matchList.reduce(
            (a, m) => {
              if (m.tournamentId.toString() !== tid) return a;
  
              a.total++;
              // if (m.matchStatus === MatchStatus.LIVE) a.live++;
              // else if (m.matchStatus === MatchStatus.COMPLETED) a.completed++;
  
              return a;
            },
            { live: 0, completed: 0, total: 0 }
          );
  
          el.completed = matchCount.completed;
          el.live = matchCount.live
          el.total = matchCount.total
  
          matchCount.completed += el.completed;
          matchCount.live += el.live;
          matchCount.total += el.total;
        }
        return { list, matchCount }
      } catch (error) {
        throw new HttpException(error.message, error.status);
      }
    }
  
      // get match list
      async getRountList(
        listRequestDto: GetRoundListRequestDto,
      ): Promise<ArrayResponseDto<any>> {
        try {
          const { tournamentId, participantCategoryId } = listRequestDto;
    
          const tournament = await this.tournamentRepository.findOne(tournamentId);
          if (!tournament)
            throw new InternalServerErrorException(MSG.ERROR.INVALID('Tournament'));
    
          let matchList: any = await this.leaderboardRepository.findByCategory(tournamentId, participantCategoryId);
          if (!matchList) throw new InternalServerErrorException(MSG.ERROR.INVALID('Category'));
    
          const participantIds = [
            ...new Set(
              matchList
                .flatMap(m => m.memberIds?.map(id => id.toString()) || [])
            )
          ];
    
          let playerList = await this.tournamentRepository.participantFindByIds(participantIds);
          if (!playerList) throw new InternalServerErrorException(MSG.ERROR.INVALID('Player'))
    
          const participantList = playerList.flatMap((el) => el.participantList)
          for (const match of matchList) {
    
            if (match?.memberIds?.length) {
              const memberIds = match.memberIds.map(id => id.toString());
    
              const participants = participantList.filter((p: any) =>
                memberIds.includes(p._id.toString())
              );
    
              match.name = participants
                .map(p => `${p.firstName} ${p.middleName} ${p.lastName}`)
                .join('/');
            }
    
            // if (match?.p2Details?.memberIds?.length) {
            //   const memberIds = match.p2Details.memberIds.map(id => id.toString());
    
            //   const participants = participantList.filter((p: any) =>
            //     memberIds.includes(p._id.toString())
            //   );
    
            //   match.p2Details.name = participants
            //     .map(p => `${p.firstName} ${p.middleName} ${p.lastName}`)
            //     .join('/');
            // }
          }
    
          return new ObjectResponseDto(MSG.COMMON.FETCH_ALL('Match Rount List'), matchList)
    
        } catch (error) {
          throw new HttpException(error.message, error.status);
        }
      }
}