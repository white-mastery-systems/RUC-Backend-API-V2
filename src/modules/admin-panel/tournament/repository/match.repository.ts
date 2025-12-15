import { Injectable, InternalServerErrorException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { Match } from "src/common/schemas/tournament/match.schema";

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


}