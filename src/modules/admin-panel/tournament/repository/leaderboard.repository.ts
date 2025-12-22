import { Injectable, InternalServerErrorException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { Leaderboard } from "src/common/schemas/tournament/leaderboard.schema";
import { Match, MatchStatus } from "src/common/schemas/tournament/match.schema";

@Injectable()
export class LeaderboardRepository {
  constructor(
    @InjectModel(Leaderboard.name)
    private readonly leaderboardModel: Model<Leaderboard>){}

    async bulkInsert(matchList): Promise<any> {
      try {
          return await this.leaderboardModel.insertMany(matchList);
        } catch (error) {
          throw new InternalServerErrorException(error.message);
        }
    }

    async bulkWrite(matchList): Promise<any> {
      try {
          return await this.leaderboardModel.bulkWrite(matchList);
        } catch (error) {
          throw new InternalServerErrorException(error.message);
        }
    }

    async findByCategory(tournaId, categoryd): Promise<any> {
      try {
          return await this.leaderboardModel.find({ tournamentId: new Types.ObjectId(tournaId), participantCategoryId: new Types.ObjectId(categoryd)}).lean().exec();
        } catch (error) {
          throw new InternalServerErrorException(error.message);
        }
    }

    async findOne(id): Promise<any> {
      try {
          return await this.leaderboardModel.findOne({ _id: new Types.ObjectId(id) });
        } catch (error) {
          throw new InternalServerErrorException(error.message);
        }
    }

      async UpdateStatusLiveMatch(updateScoreDto): Promise<Leaderboard|null>{
        try {
          const { matchId, liveMatchId, status, serverId } = updateScoreDto;
         return await this.leaderboardModel.findOneAndUpdate({ _id: new Types.ObjectId(matchId)},
          { $set: { status, startTime: new Date(), server: serverId } }, { new: true }
          ).lean().exec();
        } catch (error) {
          throw new InternalServerErrorException(error.message);
        }
      }

  async UpdateHistoryScoreLiveMatch(matchId, historyDetails): Promise<Leaderboard|null>{
    try {
     return await this.leaderboardModel.findOneAndUpdate({_id: new Types.ObjectId(matchId)},
      { $push:  { history: historyDetails } }
      ).lean().exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }
    async checkP1P2(p1, p2, roundIdx): Promise<any> {
      try {
          return await this.leaderboardModel.find(
            { participant1: p1, participant2: p2,
              roundIdx
             },
          );
        } catch (error) {
          throw new InternalServerErrorException(error.message);
        }
    }

    async updateMatch(match): Promise<any> {
      try {
          return await this.leaderboardModel.findOneAndUpdate(
            { _id: new Types.ObjectId(match._id)}, { $set: match }, { new: true }
          );
        } catch (error) {
          throw new InternalServerErrorException(error.message);
        }
    }


    async removeByCategory(tournaId, categoryd): Promise<any> {
      try {
          return await this.leaderboardModel.deleteMany({ tournamentId: new Types.ObjectId(tournaId), participantCategoryId: new Types.ObjectId(categoryd)}).lean().exec();
        } catch (error) {
          throw new InternalServerErrorException(error.message);
        }
    }

      async UpdateLeaderboardScoreLiveMatch(updateScoreDto): Promise<Leaderboard|null>{
    try {
      const { matchId, sets } = updateScoreDto;
     return await this.leaderboardModel.findOneAndUpdate({ _id: new Types.ObjectId(matchId)},
      { $set: { ...updateScoreDto } },{ new: true }
      ).lean().exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  } 

  async UpdateMatchTime(updateScoreDto): Promise<Leaderboard|null>{
    try {
      const { matchId, timeFiled } = updateScoreDto;
     return await this.leaderboardModel.findOneAndUpdate({ _id: new Types.ObjectId(matchId)},
      { $set: {  [timeFiled]: new Date() } }, { new: true }
      ).lean().exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async StopLiveMatch(updateScoreDto): Promise<Leaderboard|null>{
    try {
      const { matchId, status, winnerId } = updateScoreDto;
     return await this.leaderboardModel.findOneAndUpdate({ _id: new Types.ObjectId(matchId)},
      { $set: { status, EndTime: new Date()  } }, { new: true }
      ).lean().exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }  

  async UpdateServerLiveMatch(updateScoreDto): Promise<Leaderboard|null>{
    try {
      const { matchId, matchStatus, serverId } = updateScoreDto;
     return await this.leaderboardModel.findOneAndUpdate({ _id: new Types.ObjectId(matchId)},
      { $set: { server: serverId } }
      ).lean().exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async UpdateScoreLiveMatch(updateScoreDto): Promise<Leaderboard|null>{
    try {
      const { matchId, p1sets, p2sets } = updateScoreDto;
     return await this.leaderboardModel.findOneAndUpdate({ _id: new Types.ObjectId(matchId)},
      { $set: {  "p1Details.sets" : p1sets, "p2Details.sets" : p2sets } },{ new: true }
      ).lean().exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }  

  async findManyMatch(tournamentIds): Promise<Leaderboard[]|null>{
    try {
     return await this.leaderboardModel.find(
      {
        tournamentId: { $in: tournamentIds  },
      }
     ).lean().exec()
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }  
  
  async findManyByCategory(tournamentId, categoryId): Promise<Leaderboard[]|null>{
    try {
     return await this.leaderboardModel.find(
      {
        tournamentId: new Types.ObjectId(tournamentId), participantCategoryId: new Types.ObjectId(categoryId), 
      }
     ).lean().exec()
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }     

  async findWinner(tournamentId, categoryId, winnerCount, scoreType): Promise<any>{
    try {
      const matchCondition: any = { 
        scoreType, 
        tournamentId: new Types.ObjectId(tournamentId), participantCategoryId: new Types.ObjectId(categoryId)
       };
       const sortCondition: any = {};
    if (scoreType === 'time') {
      sortCondition.time = 1;  // Ascending order for time (lower is better)
    } else if (scoreType === 'distance' || scoreType === 'height') {
      sortCondition[scoreType] = -1;  // Descending order for distance or height (higher is better)
    }
     
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }      

  async UpdateFinalLiveMatch(updateScoreDto): Promise<Leaderboard|null>{
    try {
      const { matchId, liveMatchId, winnerId } = updateScoreDto;
     return await this.leaderboardModel.findOneAndUpdate({ matchId, _id: new Types.ObjectId(liveMatchId)},
      { $set: { winnerId, status: MatchStatus.COMPLETED } }
      ).lean().exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

}