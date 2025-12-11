import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';


import { ParticipantCategory, ParticipantSchema, RegistrationStatus, Sports, SportsCategory, TournamentStatus } from 'src/common/schemas';
import {  } from '../dto';
import { Tournament } from 'src/common/schemas/tournament/tournaments.schema';
import { tournamentParticipant } from 'src/common/schemas/tournament/tournament-participant.schema';
import { Participantv1 } from 'src/common/schemas/tournament/participant.schema';

@Injectable()
export class Registerv2Repository {
  constructor(
    @InjectModel(Tournament.name)
    private readonly tournamentModel: Model<Tournament>,
    @InjectModel(Sports.name)
    private readonly sportsModel: Model<Sports>,
    @InjectModel(SportsCategory.name)
    private readonly sportsCategoryModel: Model<SportsCategory>,
    @InjectModel(Participantv1.name)
    private readonly participantModel: Model<Participantv1>,
    @InjectModel(tournamentParticipant.name)
    private readonly tournamentParticipantModel: Model<tournamentParticipant>,
  ) { }

  async findOne(id: string): Promise<Tournament | null> {
    try {
      return await this.tournamentModel.findOne(
        { _id: new Types.ObjectId(id), 
          isDeleted: false, 
          status: TournamentStatus.ACTIVE, 
          registrationStatus: RegistrationStatus.OPEN 
        }).lean().exec()
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async participantFindByMail(mail): Promise<Participantv1[] | null> {
    try {
      return await this.participantModel.find(
        { email: { $in: mail },
        }).lean().exec()
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }


  async findTournamentParticipant(sportId, tournamentId, categoryIds): Promise<tournamentParticipant[] | null> {
    try {
      return await this.tournamentParticipantModel.find(
        { sportId: new Types.ObjectId(sportId), tournamentId: new Types.ObjectId(tournamentId), participantCategoryId: { $in: categoryIds }
        }).lean().exec()
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  } 

  async bulkUpdateParticipant(bulkParticipant): Promise<any> {
    try {
      const result = await this.participantModel.bulkWrite(bulkParticipant);
      return {
      success: true,
      inserted: result.insertedCount,
      modified: result.modifiedCount,
      upserted: result.upsertedCount,
    };
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  } 


  async updateTournamentParticipant(CategoryPaticipant): Promise<any> {
  try {
    const bulkOps = CategoryPaticipant.map((category) => ({
      updateOne: {
        filter: {
          participantCategoryId: new Types.ObjectId(category.participantCategoryId),
          tournamentId: new Types.ObjectId(category.tournamentId),
          sportId: new Types.ObjectId(category.sportId),
        },
        update: {
          $push: {
            participant: {
              memberIds: category.memberIds,
              teamName: category.teamName || '',
              teamlogo: category.teamlogo || '',
              totalMatch: 0,
              win: 0,
              lose: 0,
              selected: false,
              scheduled: false,
            },
          },
        },
        upsert: true,
      },
    }));

    return await this.tournamentParticipantModel.bulkWrite(bulkOps);
  } catch (error) {
    throw new InternalServerErrorException(error.message);
  }
}

  //----------

  async participantFindByIds(ids): Promise<Participantv1[] | null> {
    try {
      return await this.participantModel.find(
        { _id: { $in: ids },
        }).lean().exec()
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async participantBulkCreate(list): Promise<Types.ObjectId[] | null> {
    try {
      const ops = list.map(dto => ({
      insertOne: {
        document: {
          ...dto,
        }
      }
    }));
    const bulkWrite = await this.participantModel.bulkWrite(ops);

    return Object.values(bulkWrite.insertedIds);
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async participantPushTourId(ids, tournamentId): Promise<{ acknowledged: boolean, modifiedCount: number } | null> {
  try {
    return await this.participantModel.updateMany(
      { _id: { $in: ids } },
      { $push: { tournamentId: tournamentId } }
    ).lean().exec();
  } catch (error) {
    throw new InternalServerErrorException(error.message);
  }
}

  async updatePaticipant(_id, participantCategories): Promise<Tournament | null> {
    try {
      return await this.tournamentModel.findOneAndUpdate(
        { _id,
          isDeleted: false, 
          status: TournamentStatus.ACTIVE, 
          registrationStatus: RegistrationStatus.OPEN 
        },{ $set: { participantCategories } }).lean().exec()
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async CheckCategory(cateId): Promise<SportsCategory | null> {
    try {
      return await this.sportsCategoryModel.findOne(
        { _id: new Types.ObjectId(cateId),
        }).lean().exec()
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }
}
