import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { ListRequestDto } from 'src/common/dtos';
import { Participant, ParticipantSchema, RegistrationStatus, Sports, SportsCategory, TournamentStatus } from 'src/common/schemas';
import { } from '../dto';
import { Tournament } from 'src/common/schemas/tournament/tournaments.schema';
import { tournamentParticipant } from 'src/common/schemas/tournament/tournament-participant.schema';

@Injectable()
export class PlayerManagementRepository {
  constructor(
    @InjectModel(Tournament.name)
    private readonly tournamentModel: Model<Tournament>,
    @InjectModel(Sports.name)
    private readonly sportsModel: Model<Sports>,
    @InjectModel(SportsCategory.name)
    private readonly sportsCategoryModel: Model<SportsCategory>,
    @InjectModel(Participant.name)
    private readonly participantModel: Model<Participant>,
    @InjectModel(tournamentParticipant.name)
    private readonly tournamentParticipantModel: Model<tournamentParticipant>,
  ) { }

  async findOne(id: string): Promise<Tournament | null> {
    try {
      return await this.tournamentModel.findOne(
        {
          _id: new Types.ObjectId(id),
          isDeleted: false,
          status: TournamentStatus.ACTIVE,
          registrationStatus: RegistrationStatus.OPEN
        }).lean().exec()
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async findPlayer(id: string): Promise<Participant | null> {
    try {
      return await this.participantModel.findOne(
        {
          _id: new Types.ObjectId(id)
        }).lean().exec()
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }


  async participantFindByMail(data): Promise<Participant[] | null> {
    try {
      return await this.participantModel.find({
        "participantList.email": { $in: data.emailList },
        "participantList.mobile": { $in: data.mobileList },
        "participantList.whatsapp": { $in: data.whatsappList }
      })
        .lean()
        .exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async participantFindById(id): Promise<Participant | null> {
    try {
      return await this.participantModel.findOne({ _id: new Types.ObjectId(id) })
        .lean()
        .exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async UpdateOneparticipant(
    _id: string,
    participantList: any[]
  ): Promise<Participant | null> {
    try {
      return await this.participantModel.findOneAndUpdate(
        { _id: new Types.ObjectId(_id) },
        { $set: { participantList } },
        { new: true }       // returns updated document
      ).lean();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async ParticipantfindOne(id: string): Promise<Tournament | null> {
    try {
      return await this.tournamentModel.findOne(
        {
          _id: new Types.ObjectId(id),
          isDeleted: false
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

  async participantListCreate(registerDto: any): Promise<Participant> {
    try {
      const doc = await this.participantModel.create(registerDto);
      return doc;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async getPaticipantByIds(participantIds): Promise<Participant[] | null> {
    try {
      return await this.participantModel.find(
        {
          _id: { $in: participantIds }
        }).lean().exec()
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async updatePaticipant(_id, participantCategories): Promise<Tournament | null> {
    try {
      return await this.tournamentModel.findOneAndUpdate(
        {
          _id,
          isDeleted: false,
          status: TournamentStatus.ACTIVE,
          registrationStatus: RegistrationStatus.OPEN
        }, { $set: { participantCategories } }).lean().exec()
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async updateCategoryPaticipant(_id, participantCategories, categoriesId, newParticipants): Promise<Tournament | null> {
    try {
      return await this.tournamentModel.findOneAndUpdate(
        {
          _id,
          isDeleted: false,
          status: TournamentStatus.ACTIVE,
          registrationStatus: RegistrationStatus.OPEN
        }, { $push: { 'participantCategories.$[f].participant': newParticipants } },
        {
          new: true,
          arrayFilters: [{ 'f.FormatId': { $in: categoriesId }, }]
        }
      ).lean().exec()
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async CheckCategory(cateId): Promise<SportsCategory | null> {
    try {
      return await this.sportsCategoryModel.findOne(
        {
          _id: new Types.ObjectId(cateId),
        }).lean().exec()
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async getAll() {
    try {
      return await this.participantModel
        .find()
        .sort({ _id: -1 })
        .lean()
        .exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async getPaginated(
    listRequestDto: ListRequestDto
  ): Promise<{ count: number; list: any[] }> {
    try {
      const query: any = {};

      if (listRequestDto.listType === 'active') {
        query.isActive = true;
      } else if (listRequestDto.listType === 'inactive') {
        query.isActive = false;
      }

      if (listRequestDto.search && listRequestDto.search.trim() !== '') {
        query['$or'] = [
          { name: { $regex: listRequestDto.search, $options: 'i' } },
          { email: { $regex: listRequestDto.search, $options: 'i' } },
          { mobile: { $regex: listRequestDto.search, $options: 'i' } },
        ];
      }

      const totalCount = this.participantModel.countDocuments(query);

      // sort
      let sortQuery: Record<string, 1 | -1> = { createdAt: -1, _id: -1 };
      if (listRequestDto.sort) {
        const [field, order] = listRequestDto.sort.split(':');
        if (field && ['asc', 'desc'].includes(order)) {
          sortQuery = {
            [field]: order === 'asc' ? 1 : -1,
            _id: order === 'asc' ? 1 : -1,
          };
        }
      }

      const List = this.participantModel.aggregate([
        { $match: query },
        { $sort: sortQuery },
        { $skip: listRequestDto.skip },
        { $limit: listRequestDto.limit },

        // Lookup tournament to get tournament name
        {
          $lookup: {
            from: 'tournaments', // Collection name (usually lowercase plural of model name)
            localField: 'tournamentId',
            foreignField: '_id',
            as: 'tournamentInfo',
          },
        },

        // 🔑 Unwind the tournament info (converts array to object)
        {
          $unwind: {
            path: '$tournamentInfo',
            preserveNullAndEmptyArrays: true, // Keep records even if tournament not found
          },
        },

        // 🔑 Add tournamentName field and remove tournamentInfo
        {
          $addFields: {
            tournamentName: { $ifNull: ['$tournamentInfo.name', 'Unknown Tournament'] },
          },
        },

        {
          $project: {
            tournamentInfo: 0,
          },
        },
      ]);

      const [count, list] = await Promise.all([totalCount, List]);

      return { count, list };
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async gettournamentParticipant(tournamentId) {
    try {
      return await this.tournamentParticipantModel
        .find({ tournamentId: new Types.ObjectId(tournamentId) })
        .lean()
        .exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async blkeWritetournamentParticipant(tournamentParticipantList) {
    try {
      const ops = tournamentParticipantList.map((item) => ({
        updateOne: {
          filter: { _id: new Types.ObjectId(item._id) },
          update: { $set: item }
        }
      }));

      return await this.tournamentParticipantModel.bulkWrite(ops);
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async updateTournamentParticipant(CategoryPaticipant): Promise<any> {
    try {
      const ops = CategoryPaticipant.map((item) => ({
        updateOne: {
          filter: { _id: new Types.ObjectId(item._id) },
          update: { $set: item }
        }
      }));

      return await this.tournamentParticipantModel.bulkWrite(ops);
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

}
