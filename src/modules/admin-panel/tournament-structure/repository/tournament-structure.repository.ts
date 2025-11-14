import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { ListRequestDto } from 'src/common/dtos';
import { TournamentStructure } from 'src/common/schemas';

import {   
  CreateTournamentStructureDto,
  UpdateTournamentStructureDto,
  UpdateTournamentStructureStatusDto } from '../dto';

@Injectable()
export class TournamentStructureRepository {
  constructor(
    @InjectModel(TournamentStructure.name)
    private readonly tournamentStructureModel: Model<TournamentStructure>,
  ) { }

  async findByName(
    branchId: string,
    name: string,
  ): Promise<TournamentStructure[] | null> {
    try {
      const query: any = {
        name: { $regex: `^${name}$`, $options: 'i' },
        isDeleted: false,
      };
      if (branchId) {
        query._id = { $ne: new Types.ObjectId(branchId) };
      }
      const result = await this.tournamentStructureModel.find(query, { _id: 1 }).lean().exec();
      return result;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async create(createTournamentStructureDto: CreateTournamentStructureDto): Promise<TournamentStructure | null> {
    try {
      return await this.tournamentStructureModel.create(createTournamentStructureDto);
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async getAll() {
    try {
      return await this.tournamentStructureModel
        .find({ isDeleted: false })
        .sort({ _id: -1 })
        .lean()
        .exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async getPaginated(
    listRequestDto: ListRequestDto
  ): Promise<{ count: number; list: TournamentStructure[] }> {
    try {
      const query: any = {
        isDeleted: false,
      };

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

      const totalCount = this.tournamentStructureModel.countDocuments(query);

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

      const List = this.tournamentStructureModel.aggregate([
        { $match: query },
        { $sort: sortQuery },
        { $skip: listRequestDto.skip },
        { $limit: listRequestDto.limit },
      ]);

      const [count, list] = await Promise.all([totalCount, List]);

      return { count, list };
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async findOne(id: string): Promise<TournamentStructure | null> {
    try {
      return await this.tournamentStructureModel
        .findOne({
          _id: new Types.ObjectId(id),
          isDeleted: false,
        })
        .lean()
        .exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async findByIds(ids): Promise<TournamentStructure[] | null> {
    try {
      return await this.tournamentStructureModel
        .find({
          _id: { $in : ids },
          isDeleted: false,
        })
        .lean()
        .exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async update(updateTournamentStructureDto: UpdateTournamentStructureDto): Promise<TournamentStructure | null> {
    try {
      const { _id } = updateTournamentStructureDto;
      const record = await this.tournamentStructureModel.findOneAndUpdate(
        {
          _id: new Types.ObjectId(_id)
        },
        { $set: { ...updateTournamentStructureDto } },
        { new: true },
      ).lean().exec();
      return record;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async statusUpdate(
    updateTournamentStructureStatusDto: UpdateTournamentStructureStatusDto,
  ): Promise<TournamentStructure | null> {
    try {
      const { _id, isActive } = updateTournamentStructureStatusDto;
      return await this.tournamentStructureModel.findOneAndUpdate(
        {
          _id: new Types.ObjectId(_id)
        },
        { $set: { isActive: isActive } },
        { new: true },
      );
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      const result = await this.tournamentStructureModel.findOneAndUpdate(
        {
          _id: new Types.ObjectId(id)
        },
        { $set: { isDeleted: true } },
      );
      if (!result) return false;
      return true;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async getByIds(ids, companyId: string): Promise<TournamentStructure[] | null> {
    try {
      return await this.tournamentStructureModel
        .find({
          _id: { $in: ids },
          companyId: new Types.ObjectId(companyId),
          isDeleted: false,
        })
        .lean()
        .exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }
}
