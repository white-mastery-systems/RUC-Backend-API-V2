import { Injectable, InternalServerErrorException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { Match, MatchStatus } from "src/common/schemas/tournament/match.schema";

@Injectable()
export class MatchRepository {
  constructor(
    @InjectModel(Match.name)
    private readonly matcheModel: Model<Match>){}

    async bulkInsert(matchList): Promise<any> {
      try {
          return await this.matcheModel.insertMany(matchList);
        } catch (error) {
          throw new InternalServerErrorException(error.message);
        }
    }

    async findByCategory(tournaId, categoryd): Promise<any> {
      try {
          return await this.matcheModel.find({ tournamentId: new Types.ObjectId(tournaId), participantCategoryId: new Types.ObjectId(categoryd)}).lean().exec();
        } catch (error) {
          throw new InternalServerErrorException(error.message);
        }
    }

    async findOne(id): Promise<any> {
      try {
          return await this.matcheModel.findOne({ _id: new Types.ObjectId(id) });
        } catch (error) {
          throw new InternalServerErrorException(error.message);
        }
    }

      async UpdateStatusLiveMatch(updateScoreDto): Promise<Match|null>{
        try {
          const { matchId, liveMatchId, status, serverId } = updateScoreDto;
         return await this.matcheModel.findOneAndUpdate({ _id: new Types.ObjectId(matchId)},
          { $set: { status, startTime: new Date(), server: serverId } }, { new: true }
          ).lean().exec();
        } catch (error) {
          throw new InternalServerErrorException(error.message);
        }
      }

  async UpdateHistoryScoreLiveMatch(matchId, historyDetails): Promise<Match|null>{
    try {
     return await this.matcheModel.findOneAndUpdate({_id: new Types.ObjectId(matchId)},
      { $push:  { history: historyDetails } }
      ).lean().exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }
    async checkP1P2(p1, p2, roundIdx): Promise<any> {
      try {
          return await this.matcheModel.find(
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
          return await this.matcheModel.findOneAndUpdate(
            { _id: new Types.ObjectId(match._id)}, { $set: match }, { new: true }
          );
        } catch (error) {
          throw new InternalServerErrorException(error.message);
        }
    }


    async removeByCategory(tournaId, categoryd): Promise<any> {
      try {
          return await this.matcheModel.deleteMany({ tournamentId: new Types.ObjectId(tournaId), participantCategoryId: new Types.ObjectId(categoryd)}).lean().exec();
        } catch (error) {
          throw new InternalServerErrorException(error.message);
        }
    }

  async UpdateMatchTime(updateScoreDto): Promise<Match|null>{
    try {
      const { matchId, timeFiled } = updateScoreDto;
     return await this.matcheModel.findOneAndUpdate({ _id: new Types.ObjectId(matchId)},
      { $set: {  [timeFiled]: new Date() } }, { new: true }
      ).lean().exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async StopLiveMatch(updateScoreDto): Promise<Match|null>{
    try {
      const { matchId, status, winnerId } = updateScoreDto;
     return await this.matcheModel.findOneAndUpdate({ _id: new Types.ObjectId(matchId)},
      { $set: { status, EndTime: new Date(), winner: winnerId  } }, { new: true }
      ).lean().exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }  

  async UpdateServerLiveMatch(updateScoreDto): Promise<Match|null>{
    try {
      const { matchId, matchStatus, serverId } = updateScoreDto;
     return await this.matcheModel.findOneAndUpdate({ _id: new Types.ObjectId(matchId)},
      { $set: { server: serverId } }
      ).lean().exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async UpdateScoreLiveMatch(updateScoreDto): Promise<Match|null>{
    try {
      const { matchId, p1sets, p2sets } = updateScoreDto;
     return await this.matcheModel.findOneAndUpdate({ _id: new Types.ObjectId(matchId)},
      { $set: {  "p1Details.sets" : p1sets, "p2Details.sets" : p2sets } },{ new: true }
      ).lean().exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }  

  async findManyMatch(tournamentIds): Promise<Match[]|null>{
    try {
     return await this.matcheModel.find(
      {
        tournamentId: { $in: tournamentIds  },
      }
     ).lean().exec()
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }   

  async UpdateFinalLiveMatch(updateScoreDto): Promise<Match|null>{
    try {
      const { matchId, liveMatchId, winnerId } = updateScoreDto;
     return await this.matcheModel.findOneAndUpdate({ matchId, _id: new Types.ObjectId(liveMatchId)},
      { $set: { winnerId, status: MatchStatus.COMPLETED } }
      ).lean().exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

}