import { Injectable, InternalServerErrorException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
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

}