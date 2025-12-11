import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';


import { Participant, ParticipantSchema, RegistrationStatus, Sports, SportsCategory, Tournament, TournamentStatus } from 'src/common/schemas';
import {  } from '../dto';

@Injectable()
export class RegisterRepository {
  constructor(
    @InjectModel(Tournament.name)
    private readonly tournamentModel: Model<Tournament>,
    @InjectModel(Sports.name)
    private readonly sportsModel: Model<Sports>,
    @InjectModel(SportsCategory.name)
    private readonly sportsCategoryModel: Model<SportsCategory>,
    @InjectModel(Participant.name)
    private readonly participantModel: Model<Participant>,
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

  async participantFindByMail(mail): Promise<Participant[] | null> {
    try {
      return await this.participantModel.find(
        { email: { $in: mail },
        }).lean().exec()
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async participantFindByIds(ids): Promise<Participant[] | null> {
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
