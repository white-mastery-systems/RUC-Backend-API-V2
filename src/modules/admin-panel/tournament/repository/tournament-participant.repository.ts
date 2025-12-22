import { Injectable, InternalServerErrorException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { tournamentParticipant } from "src/common/schemas/tournament/tournament-participant.schema";

@Injectable()
export class TournamentParticipantRepository {
  constructor(
    @InjectModel(tournamentParticipant.name)
    private readonly tournamentParticipantModel: Model<tournamentParticipant>
  ) { }

  async createBulk(matchDto): Promise<tournamentParticipant[]>{
    try {
      const matches = await this.tournamentParticipantModel.insertMany(matchDto)
      return matches.map(m => m._id.toString());
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async findMany(tournaId, sportId): Promise<tournamentParticipant[]>{
    try {
      return await this.tournamentParticipantModel.find({ tournamentId: new Types.ObjectId(tournaId), sportsId: new Types.ObjectId(sportId) })
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async bulkUpdateParticipants(addCategories: any, removeCategories: any): Promise<any> {
  try {
    const operations: any = [];

    // Bulk insert (create)
    if (addCategories.length) {
      operations.push(
        ...addCategories.map(cat => ({
          insertOne: { document: cat }
        }))
      );
    }

    // Bulk delete (remove)
    if (removeCategories.length) {
      operations.push(
        ...removeCategories.map(cat => ({
          deleteOne: {
            filter: {
              participantCategoryId: new Types.ObjectId(cat.participantCategoryId),
              tournamentId: new Types.ObjectId(cat.tournamentId),
            }
          }
        }))
      );
    }

    if (!operations.length) return { message: 'No changes' };

    const result = await this.tournamentParticipantModel.bulkWrite(operations);
    return {
      inserted: result.insertedCount || 0,
      deleted: result.deletedCount || 0,
      result
    };
  } catch (error) {
    throw new InternalServerErrorException(error.message);
  }
}


  async findByCategory(tournaId, categoryId): Promise<tournamentParticipant |  null>{
    try {
      return await this.tournamentParticipantModel.findOne({ tournamentId: new Types.ObjectId(tournaId), participantCategoryId: new Types.ObjectId(categoryId) }).lean().exec()
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

    async findOneUpdate(tournaId, categoryId, playerCount): Promise<tournamentParticipant |  null>{
    try {
      return await this.tournamentParticipantModel.findOneAndUpdate(
        { tournamentId: new Types.ObjectId(tournaId), participantCategoryId: new Types.ObjectId(categoryId) },
        { $set: { playerCount } })
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async UpdateSchedule(tournaId, categoryId): Promise<tournamentParticipant |  null>{
    try {
      return await this.tournamentParticipantModel.findOneAndUpdate(
        { tournamentId: new Types.ObjectId(tournaId), participantCategoryId: new Types.ObjectId(categoryId) },
        { $set: { isSchedule: true } })
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async findManyTournamentId(tournaId): Promise<tournamentParticipant[]>{
    try {
      return await this.tournamentParticipantModel.find({ tournamentId: new Types.ObjectId(tournaId) })
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async selectTournamentParticipant(tournaId, categoryId, participantIds): Promise<tournamentParticipant|null>{
    try {
      return await this.tournamentParticipantModel.findOneAndUpdate({ 
        tournamentId: new Types.ObjectId(tournaId),
        participantCategoryId: new Types.ObjectId(categoryId),
      },{
        $set: {
          'participant.$[p].selected': true
        }
      },{ arrayFilters: [ { "p._id": { $in: participantIds } } ]})
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async scheduledTournamentParticipant(tournaId, categoryId, participantIds): Promise<tournamentParticipant|null>{
    try {
      return await this.tournamentParticipantModel.findOneAndUpdate({ 
        tournamentId: new Types.ObjectId(tournaId),
        participantCategoryId: new Types.ObjectId(categoryId),
      },{
        $set: {
          'participant.$[p].scheduled': true
        }
      },{ arrayFilters: [ { "p._id": { $in: participantIds } } ]})
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }


async updateMatchTournamentParticipant(tournaId, categoryId, participantId, field): Promise<tournamentParticipant|null>{
    try {
      return await this.tournamentParticipantModel.findOneAndUpdate({ 
        tournamentId: new Types.ObjectId(tournaId),
        participantCategoryId: new Types.ObjectId(categoryId),
      },{
        $inc: {
          [`participant.$[p].${field}`]: 1,
        }
      },{ arrayFilters: [ { "p._id": { $in: [participantId] } } ]})
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

      async bulkWrite(matchList): Promise<any> {
        try {
            return await this.tournamentParticipantModel.bulkWrite(matchList);
          } catch (error) {
            throw new InternalServerErrorException(error.message);
          }
      }
  
}