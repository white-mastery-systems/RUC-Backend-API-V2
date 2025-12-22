import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { ListRequestDto } from 'src/common/dtos';
import { Matches, Participant, Settings } from 'src/common/schemas';

import { Tournament, } from 'src/common/schemas/tournament/tournaments.schema';

import {
  CreateTournamentDto,
  UpdatePlayerSelectDto,
  UpdateTournamentDto,
  UpdateTournamentStatusDto
} from '../dto';
import { LiveMatches, MatchStatus } from 'src/common/schemas/live-matches.schema';
import { GetRoundListRequestDto } from '../dto/request/get-rount-list.request.dto';

@Injectable()
export class TournamentRepository {
  constructor(
    @InjectModel(Tournament.name)
    private readonly tournamentModel: Model<Tournament>,
    @InjectModel(Matches.name)
    private readonly matchesModel: Model<Matches>,
    @InjectModel(LiveMatches.name)
    private readonly liveMatchesModel: Model<LiveMatches>,
    @InjectModel(Participant.name)
    private readonly participantModel: Model<Participant>,
    @InjectModel(Settings.name)
    private readonly settingsModel: Model<Settings>,
  ) { }

  async findByName(
    branchId: string,
    name: string,
  ): Promise<Tournament[] | null> {
    try {
      const query: any = {
        name: { $regex: `^${name}$`, $options: 'i' },
        isDeleted: false,
      };
      if (branchId) {
        query._id = { $ne: new Types.ObjectId(branchId) };
      }
      const result = await this.tournamentModel.find(query, { _id: 1 }).lean().exec();
      return result;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async create(createTournamentDto: CreateTournamentDto): Promise<Tournament | null> {
    try {
      return await this.tournamentModel.create(createTournamentDto);
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async getAll() {
    try {
      return await this.tournamentModel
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
  ): Promise<{ count: number; list: Tournament[] }> {
    try {
      const query: any = {
        isDeleted: false
      };

      // if (listRequestDto.listType != 'all') {
      //   query.galleryType = listRequestDto.listType;
      // } 

      if (listRequestDto.search && listRequestDto.search.trim() !== '') {
        query['$or'] = [
          { name: { $regex: listRequestDto.search, $options: 'i' } },
          { email: { $regex: listRequestDto.search, $options: 'i' } },
          { mobile: { $regex: listRequestDto.search, $options: 'i' } },
        ];
      }

      const totalCount = this.tournamentModel.countDocuments(query);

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

      console.log("query", query)

      const List = this.tournamentModel.aggregate([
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

  async findOne(id: string): Promise<Tournament | null> {
    try {
      return await this.tournamentModel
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

  async findByIds(ids): Promise<Tournament[] | null> {
    try {
      return await this.tournamentModel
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

  async updateImage(updateTournamentImages: any): Promise<Tournament | null> {
    try {
      const { _id, schedule, mediaAssets, rules, sponsors } = updateTournamentImages;

      const updateFields: any = {};
      if (schedule) updateFields.schedule = schedule;
      if (mediaAssets) updateFields.mediaAssets = mediaAssets;
      if (rules) updateFields.rules = rules;
      if (sponsors) updateFields.sponsors = sponsors;

      const record = await this.tournamentModel.findOneAndUpdate(
        { _id: new Types.ObjectId(_id) },
        { $set: updateFields },
        { new: true }
      ).exec();

      return record;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async update(updateTournamentDto: UpdateTournamentDto): Promise<Tournament | null> {
    try {
      const { _id } = updateTournamentDto;
      const record = await this.tournamentModel.findOneAndUpdate(
        {
          _id: new Types.ObjectId(_id)
        },
        { $set: { ...updateTournamentDto } },
        { new: true },
      ).lean().exec();
      return record;
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async statusUpdate(
    updateTournamentStatusDto: UpdateTournamentStatusDto,
  ): Promise<Tournament | null> {
    try {
      const { _id, isActive } = updateTournamentStatusDto;
      return await this.tournamentModel.findOneAndUpdate(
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
      const result = await this.tournamentModel.findOneAndUpdate(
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

  async getByIds(ids, companyId: string): Promise<Tournament[] | null> {
    try {
      return await this.tournamentModel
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

  async playerSelect(
    updatePlayerSelectDto: UpdatePlayerSelectDto,
  ): Promise<Tournament | null> {
    try {
      const { participantCategoriesId, participantIds, tournamentId } = updatePlayerSelectDto;
      const ids = participantIds.map(id => new Types.ObjectId(id));

      return await this.tournamentModel.findOneAndUpdate(
        {
          _id: new Types.ObjectId(tournamentId),
          "participantCategories.FormatId": participantCategoriesId,
        },
        {
          $set: {
            "participantCategories.$[cat].participant.$[p].selected": true,
          },
        },
        {
          new: true,
          arrayFilters: [
            { "cat.FormatId": participantCategoriesId },
            { "p._id": { $in: ids } },  // <- Match participant _id
          ],
        },
      ).exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }


  async createMatchBulk(matchDto): Promise<Matches[]> {
    try {
      const matches = await this.matchesModel.insertMany(matchDto)
      return matches.map(m => m._id.toString());
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async checkParicipant(checkDto): Promise<Matches | null> {
    try {
      const { participant1, participant2, tournamentId, playerFormatId } = checkDto
      return await this.matchesModel.findOne(
        {
          playerFormatId, tournamentId, "rounds.participant1": participant1, "rounds.participant2": participant2
        }
      ).lean().exec()
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async findOneMatch(tournamentId, playerFormatId): Promise<Matches | null> {
    try {
      return await this.matchesModel.findOne(
        {
          playerFormatId, tournamentId,
        }
      ).lean().exec()
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async findManyMatch(tournamentIds): Promise<Matches[] | null> {
    try {
      return await this.matchesModel.find(
        {
          tournamentId: { $in: tournamentIds },
        }
      ).lean().exec()
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async AddMatch(matchDto): Promise<Matches | null> {
    try {
      const { tournamentId, playerFormatId } = matchDto
      return await this.matchesModel.findOneAndUpdate(
        {
          playerFormatId, tournamentId,
        },
        {
          $set: { ...matchDto }
        }, {
        new: true, upsert: true
      }
      ).lean().exec()
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async findOneMatchById(tournamentId, playerFormatId, matchId): Promise<Matches | null> {
    try {
      return await this.matchesModel.findOne(
        {
          playerFormatId, tournamentId, _id: new Types.ObjectId(matchId)
        }
      ).lean().exec()
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }


  async tournamentParticipantSelect(matchDto): Promise<Tournament | null> {
    try {
      const { tournamentId, playerFormatId, participant1, participant2 } = matchDto
      return await this.tournamentModel.findOneAndUpdate(
        { _id: new Types.ObjectId(tournamentId), 'participantCategories.FormatId': playerFormatId },
        {
          $set: { "participantCategories.$[cat].participant.$[pa].scheduled": true }
        },
        {
          new: true,
          arrayFilters: [
            { 'cat.FormatId': playerFormatId },
            { 'pa._id': { $in: [new Types.ObjectId(participant1), new Types.ObjectId(participant2)] } },
          ],
        }
      ).lean().exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }


  async AddRoundToMatch(matchDto): Promise<Matches | null> {
    try {
      const { tournamentId, playerFormatId, roundNumber } = matchDto
      return await this.matchesModel.findOneAndUpdate(
        { tournamentId: tournamentId, playerFormatId },
        {
          $push: { "rounds.$[r].matches": matchDto }
        },
        {
          new: true,
          arrayFilters: [{ "r.roundNumber": roundNumber }]
        }
      ).lean().exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async updateRoundToMatch(matchDto): Promise<Matches | null> {
    try {
      const { tournamentId, playerFormatId, roundNumber, matchId, roundId } = matchDto
      return await this.matchesModel.findOneAndUpdate(
        { tournamentId: tournamentId, playerFormatId },
        {
          $set: { "rounds.$[r].matches.$[round]": matchDto }
        },
        {
          new: true,
          arrayFilters: [{ "r.roundNumber": roundNumber }, { "round._id": new Types.ObjectId(roundId) }]
        }
      ).lean().exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async updateMatchesStop(matchId, playerFormatId, tournamentId, roundId, roundNumber): Promise<Matches | null> {
    try {
      return await this.matchesModel.findOneAndUpdate(
        {
          playerFormatId, tournamentId, _id: new Types.ObjectId(matchId)
        },
        {
          $set: { 'rounds.$[r].isCompleted': true }
        }, {
        new: true,
        arrayFilters: [{ "r.roundNumber": roundNumber }]
      }
      ).lean().exec()
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async updateMatchesStart(matchId, playerFormatId, tournamentId, roundId, roundNumber): Promise<Matches | null> {
    try {
      return await this.matchesModel.findOneAndUpdate(
        {
          playerFormatId, tournamentId, _id: new Types.ObjectId(matchId)
        },
        {
          $set: { 'rounds.$[r].matches.$[round].isStart': true }
        }, {
        new: true,
        arrayFilters: [{ "r.roundNumber": roundNumber }, { "round._id": new Types.ObjectId(roundId) }]
      }
      ).lean().exec()
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async pushNextRoundMatch(updateDto): Promise<Matches | null> {
    try {
      const { matchId, playerFormatId, tournamentId, roundId, roundNumber, match } = updateDto;
      return await this.matchesModel.findOneAndUpdate(
        {
          playerFormatId, tournamentId, _id: new Types.ObjectId(matchId)
        },
        {
          $push: { 'rounds.$[r].matches': match }
        }, {
        new: true,
        arrayFilters: [{ "r.roundNumber": roundNumber }]
      }
      ).lean().exec()
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async UpdateNextRoundMatchPlayer(updateDto): Promise<Matches | null> {
    try {
      const { matchId, playerFormatId, tournamentId, roundId, roundNumber, match, key, detailKey } = updateDto;
      return await this.matchesModel.findOneAndUpdate(
        {
          playerFormatId, tournamentId, _id: new Types.ObjectId(matchId)
        },
        {
          $set: { [`rounds.$[r].matches.$[round].${key}`]: match[key], [`rounds.$[r].matches.$[round].${detailKey}`]: match[detailKey], }
        }, {
        new: true,
        arrayFilters: [{ "r.roundNumber": roundNumber }, { "round._id": new Types.ObjectId(roundId) }]
      }
      ).lean().exec()
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  // live match

  async createLiveMatch(liveMatchDto): Promise<LiveMatches | null> {
    try {
      return await this.liveMatchesModel.create(liveMatchDto)
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async findOneLiveMatch(liveMatchDto): Promise<LiveMatches | null> {
    try {
      const { tournamentId, playerFormatId, matchId, roundId } = liveMatchDto
      return await this.liveMatchesModel.findOne({ tournamentId, playerFormatId, matchId, roundId }).lean().exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async findLiveMatchByTournamentId(tournamentId): Promise<LiveMatches[] | null> {
    try {
      return await this.liveMatchesModel.find({ tournamentId }).lean().exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async findOneByIdLiveMatch(matchId, liveMatchId): Promise<LiveMatches | null> {
    try {
      return await this.liveMatchesModel.findOne({ matchId, _id: new Types.ObjectId(liveMatchId) }).lean().exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async UpdateScoreLiveMatch(updateScoreDto): Promise<LiveMatches | null> {
    try {
      const { matchId, liveMatchId, p1sets, p2sets } = updateScoreDto;
      return await this.liveMatchesModel.findOneAndUpdate({ matchId, _id: new Types.ObjectId(liveMatchId) },
        { $set: { "participant1.sets": p1sets, "participant2.sets": p2sets } }, { new: true }
      ).lean().exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async UpdateStatusLiveMatch(updateScoreDto): Promise<LiveMatches | null> {
    try {
      const { matchId, liveMatchId, matchStatus, serverId } = updateScoreDto;
      return await this.liveMatchesModel.findOneAndUpdate({ matchId, _id: new Types.ObjectId(liveMatchId) },
        { $set: { matchStatus, startTime: new Date(), server: serverId } }, { new: true }
      ).lean().exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async UpdateMatchTime(updateScoreDto): Promise<LiveMatches | null> {
    try {
      const { matchId, liveMatchId, timeFiled } = updateScoreDto;
      return await this.liveMatchesModel.findOneAndUpdate({ matchId, _id: new Types.ObjectId(liveMatchId) },
        { $set: { [timeFiled]: new Date() } }, { new: true }
      ).lean().exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async StopLiveMatch(updateScoreDto): Promise<LiveMatches | null> {
    try {
      const { matchId, liveMatchId, matchStatus, winnerId } = updateScoreDto;
      return await this.liveMatchesModel.findOneAndUpdate({ matchId, _id: new Types.ObjectId(liveMatchId) },
        { $set: { matchStatus, EndTime: new Date(), winner: winnerId } }, { new: true }
      ).lean().exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async UpdateServerLiveMatch(updateScoreDto): Promise<LiveMatches | null> {
    try {
      const { matchId, liveMatchId, matchStatus, serverId } = updateScoreDto;
      return await this.liveMatchesModel.findOneAndUpdate({ matchId, _id: new Types.ObjectId(liveMatchId) },
        { $set: { server: serverId } }
      ).lean().exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async UpdateFinalLiveMatch(updateScoreDto): Promise<LiveMatches | null> {
    try {
      const { matchId, liveMatchId, winnerId } = updateScoreDto;
      return await this.liveMatchesModel.findOneAndUpdate({ matchId, _id: new Types.ObjectId(liveMatchId) },
        { $set: { winnerId, matchStatus: MatchStatus.COMPLETED } }
      ).lean().exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async UpdateHistoryScoreLiveMatch(matchId, liveMatchId, historyDetails): Promise<LiveMatches | null> {
    try {
      return await this.liveMatchesModel.findOneAndUpdate({ matchId, _id: new Types.ObjectId(liveMatchId) },
        { $push: { history: historyDetails } }
      ).lean().exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }


  async participantFindByIds(Ids): Promise<Participant[] | null> {
    try {
      return await this.participantModel.find({ "participantList._id": { $in: Ids } }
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

  async updateTournamentSponsor(updateDto): Promise<Tournament | null> {
    try {
      const { tournamentId, sponsors } = updateDto
      return await this.tournamentModel.findByIdAndUpdate(tournamentId, { $set: { sponsors } }, { new: true }).lean().exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }
  
  async updateTournamentPartner(updateDto): Promise<Tournament | null> {
    try {
      const { tournamentId, partners } = updateDto
      return await this.tournamentModel.findByIdAndUpdate(tournamentId, { $set: { partners } }, { new: true }).lean().exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async getSettings(): Promise<Settings | null> {
    try {
      return await this.settingsModel.findOne({}).lean().exec();
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }
  
}
