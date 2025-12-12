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
          return await this.matcheModel.find({ tournamentId: new Types.ObjectId(tournaId), participantCategoryId: new Types.ObjectId(categoryd)});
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

    async checkP1P2(id, p1, p2, roundIndex, matchIndex): Promise<any> {
      try {
          return await this.matcheModel.find(
            { _id: new Types.ObjectId(id), participant1: new Types.ObjectId(p1), participant2: new Types.ObjectId(p2),
              roundIndex, matchIndex
             },
          );
        } catch (error) {
          throw new InternalServerErrorException(error.message);
        }
    }

}