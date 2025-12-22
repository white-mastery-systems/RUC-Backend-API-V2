import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';


import { LiveMatches, Matches, MatchStatus, Participant, Sports, SportsCategory, Tournament } from 'src/common/schemas';
import { ListRequestDto } from '../dto';
import { GetRoundListRequestDto } from 'src/modules/admin-panel/tournament/dto/request/get-rount-list.request.dto';
import { SportsLayout } from 'src/common/schemas/sports-layouts.schema';

@Injectable()
export class LayoutRepository {
  constructor(
    @InjectModel(Tournament.name)
    private readonly tournamentModel: Model<Tournament>,
    @InjectModel(Sports.name)
    private readonly sportsModel: Model<Sports>,
    @InjectModel(SportsCategory.name)
    private readonly sportsCategoryModel: Model<SportsCategory>,
    @InjectModel(Matches.name)
    private readonly matchesModel: Model<Matches>,
    @InjectModel(Participant.name)
    private readonly participantModel: Model<Participant>,
    @InjectModel(LiveMatches.name)
    private readonly liveMatchesModel: Model<LiveMatches>,
    @InjectModel(SportsLayout.name)
    private readonly sportsLayoutModel: Model<SportsLayout>,
  ) { }


  async findLayoutById(sportId): Promise<SportsLayout[] | null> {
      try {
        console.log(sportId)
            return await this.sportsLayoutModel.aggregate([
        { $match: { sportId : new Types.ObjectId(sportId) } },
        {
          $addFields: {
            sportIdStr: { $toString: '$sportId' } // convert ObjectId to string
            }
          },
        {
          $lookup: {
            from: 'tournaments',
            localField: 'sportIdStr',
            foreignField: 'sportsId',
            as: 'tournamentDetails'
          }
        },
        { $unwind: { path: '$tournamentDetails', preserveNullAndEmptyArrays: true } } // optional
      ]);
      } catch (error) {
        throw new InternalServerErrorException(error.message);
      }
    }
  async findLayout(slugName): Promise<SportsLayout[] | null> {
    try {
          return await this.sportsLayoutModel.aggregate([
      { $match: { slugName: slugName } },
      {
        $addFields: {
          sportIdStr: { $toString: '$sportId' } // convert ObjectId to string
          }
        },
      {
        $lookup: {
          from: 'tournaments',
          localField: 'sportIdStr',
          foreignField: 'sportsId',
          as: 'tournamentDetails'
        }
      },
      { $unwind: { path: '$tournamentDetails', preserveNullAndEmptyArrays: true } } // optional
    ]);
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }


  async getAll() {
    try {
      return await this.tournamentModel
        .find({ isDeleted: false,  })
        .sort({ _id: -1 })
        .lean()
        .exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async findOne(id: string): Promise<Tournament | null> {
    try {

      const [details] = await this.tournamentModel.aggregate([
      { $match: { _id: new Types.ObjectId(id), isDeleted: false } },
      {
        $addFields: {
          sportsCategoryIdObj: { $toObjectId: '$sportsCategoryId' },
          sportsIdObj: { $toObjectId: '$sportsId' },
          tournamentStructureIdObj: { $toObjectId: '$tournamentStructureId' },
        },
      },
      {
        $lookup: {
          from: 'sports-categories',
          localField: 'sportsCategoryIdObj',
          foreignField: '_id',
          as: 'category',
        },
      },
      { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: 'sports',
          localField: 'sportsIdObj',
          foreignField: '_id',
          as: 'sport',
        },
      },
      { $unwind: { path: '$sport', preserveNullAndEmptyArrays: true } },
      {
        $lookup: {
          from: 'tournament-formats',
          localField: 'tournamentStructureIdObj',
          foreignField: '_id',
          as: 'tournamentStructure',
        },
      },
      { $unwind: { path: '$tournamentStructure', preserveNullAndEmptyArrays: true } },
    ]);
      return details || null
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

   async getPaginated(
        listRequestDto: ListRequestDto
      ): Promise<{ count: number; list: Tournament[] }> {
        try {
          const query: any = {
            isDeleted: false,
            isActive: true
          };
    
          if (listRequestDto.search && listRequestDto.search.trim() !== '') {
            query['$or'] = [
              { name: { $regex: listRequestDto.search, $options: 'i' } },
              { email: { $regex: listRequestDto.search, $options: 'i' } },
              { mobile: { $regex: listRequestDto.search, $options: 'i' } },
            ];
          }
    
          const totalCount = this.sportsModel.countDocuments(query);
    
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
    
          const List = this.sportsModel.aggregate([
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

  // async getPaginated(
  //     listRequestDto: ListRequestDto
  //   ): Promise<{ count: number; list: Tournament[] }> {
  //     try {
  //       const { status } = listRequestDto
  //       const query: any = {
  //         isDeleted: false,
  //         status
  //       };
  
  //       // if (listRequestDto.search && listRequestDto.search.trim() !== '') {
  //       //   query['$or'] = [
  //       //     { name: { $regex: listRequestDto.search, $options: 'i' } },
  //       //     { email: { $regex: listRequestDto.search, $options: 'i' } },
  //       //     { mobile: { $regex: listRequestDto.search, $options: 'i' } },
  //       //   ];
  //       // }
  
  //       const totalCount = this.tournamentModel.countDocuments(query);
  
  //       // sort
  //       // let sortQuery: Record<string, 1 | -1> = { createdAt: -1, _id: -1 };
  //       // if (listRequestDto.sort) {
  //       //   const [field, order] = listRequestDto.sort.split(':');
  //       //   if (field && ['asc', 'desc'].includes(order)) {
  //       //     sortQuery = {
  //       //       [field]: order === 'asc' ? 1 : -1,
  //       //       _id: order === 'asc' ? 1 : -1,
  //       //     };
  //       //   }
  //       // }
  
  //       const List = this.tournamentModel.aggregate([
  //         { $match: query },
  //         // { $sort: sortQuery },
  //         // { $skip: listRequestDto.skip },
  //         // { $limit: listRequestDto.limit },
  //       ]);
  
  //       const [count, list] = await Promise.all([totalCount, List]);
  
  //       return { count, list };
  //     } catch (error) {
  //       throw new InternalServerErrorException(error.message);
  //     }
  //   }

    async findManyMatch(tournamentIds): Promise<Matches[]|null>{
        try {
         return await this.matchesModel.find(
          {
            tournamentId: { $in: tournamentIds  },
          }
         ).lean().exec()
        } catch (error) {
          throw new InternalServerErrorException(error.message);
        }
      } 



      async findOneSportsCategory(id: string): Promise<SportsCategory | null> {
          try {
            return await this.sportsCategoryModel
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

        async findManySportsCategory(ids): Promise<SportsCategory[] | null> {
          try {
            return await this.sportsCategoryModel
              .find({
                _id: { $in: ids },
                isDeleted: false,
              })
              .lean()
              .exec();
          } catch (error) {
            throw new InternalServerErrorException(error.message);
          }
        }


         async participantFindByIds(Ids): Promise<Participant[]|null>{
            try {
             return await this.participantModel.find({  _id: { $in : Ids }}
              ).lean().exec();
            } catch (error) {
              throw new InternalServerErrorException(error.message);
            }
          }
        
           async getRountList(
            listRequestDto: GetRoundListRequestDto
          ): Promise<any> {
            try {
              
            } catch (error) {
              throw new InternalServerErrorException(error.message);
            }
          }
        
            async findLiveMatchByTournamentId(tournamentId): Promise<LiveMatches[]|null>{
              try {
               return await this.liveMatchesModel.find({ tournamentId }).lean().exec();
              } catch (error) {
                throw new InternalServerErrorException(error.message);
              }
            }

    async findLiveMatch(): Promise<LiveMatches[]|null>{
              try {
               return await this.liveMatchesModel.find({matchStatus: MatchStatus.LIVE}).lean().exec();
              } catch (error) {
                throw new InternalServerErrorException(error.message);
              }
            }
          async findMatch(ids): Promise<Matches[]|null>{
              try {
               return await this.matchesModel.find({_id : { $in: ids }}).lean().exec();
              } catch (error) {
                throw new InternalServerErrorException(error.message);
              }
            }
     async findSportCategory(): Promise<SportsCategory[]|null>{
              try {
               return await this.sportsCategoryModel.find().lean().exec();
              } catch (error) {
                throw new InternalServerErrorException(error.message);
              }
            }       
}
