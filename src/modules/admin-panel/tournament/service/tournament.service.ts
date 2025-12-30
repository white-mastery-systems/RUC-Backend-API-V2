import {
  Injectable,
  HttpException,
  NotFoundException,
  InternalServerErrorException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import {
  ObjectResponseDto,
  StringResponseDto,
  PaginatedResponseDto,
  ListRequestDto,
  ArrayResponseDto,
} from 'src/common/dtos';
import { ACTIVITY, MSG, NOTIFICATION_TEXT } from 'src/common/constants';
import { getPaginationMetadata } from 'src/utils';

import {
  CreateTournamentDto,
  UpdateTournamentDto,
  UpdateTournamentStatusDto,
  TournamentResponseDto,
  UpdatePlayerSelectDto,
  AddMatchRoundDto,
  ScheduleMatchDto,
  UpdateMatchScoreDto,
  StartMatchDto,
  UpdateServerMatchDto,
  finishMatchDto,
  GetPlayerSelectDto,
  StopMatchDto,
  MatchTimeUpdateDto,
  TournamentCategoryResponseDto,
} from '../dto';
import { TournamentRepository } from '../repository';
import { FileUploadService } from 'src/services';
import { SportsRepository } from '../../sports/repository';
import { SportsCategoryRepository } from '../../sport-category/repository';
import { LiveMatches, Matches, MatchStatus, sportType, TournamentStatus } from 'src/common/schemas';
import { GetRoundListRequestDto } from '../dto/request/get-rount-list.request.dto';
import { AdminSSEService, SSEService } from 'src/modules/common/sse/service';
import { ActivityLogService } from 'src/modules/common/activity-log/service';
import { TournamentParticipantRepository } from '../repository/tournament-participant.repository';
import { pid } from 'process';
import { FormatStage, scoreType } from 'src/common/schemas/tournament/tournaments.schema';
import { MatchGeneratorService } from './match-generate.service';
import { MatchRepository } from '../repository/match.repository';
import { AddPlayerMatchRequestDto } from '../dto/request/add-player-match.request.dto';
import { Types } from 'mongoose';

@Injectable()
export class TournamentService {
  constructor(
    private readonly tournamentRepository: TournamentRepository,
    private readonly tournamentParticipantRepository: TournamentParticipantRepository,
    private readonly sportsRepository: SportsRepository,
    private readonly sportsCategoryRepository: SportsCategoryRepository,
    private readonly fileUploadService: FileUploadService,
    private readonly sSEService: SSEService,
    private readonly activityLogService: ActivityLogService,
    private readonly matchGeneratorService: MatchGeneratorService,
    private readonly matchRepository: MatchRepository,
    private readonly adminSSEService: AdminSSEService
  ) { }

  async create(
    createTournamentDto: CreateTournamentDto,
    files,
    userDetails,
  ): Promise<StringResponseDto> {
    const {
      name,
      sportsId,
      sportsCategoryId,
      // tournamentStructureId,
      participantCategoryId,
      stage,
      stageDetails
    } = createTournamentDto;
    const isExists = await this.tournamentRepository.findByName('', name);
    if (isExists?.length)
      throw new ConflictException(MSG.ERROR.CONFLICT('Tournament '));


    const len = stageDetails?.length ?? 0;
    if (
      (stage === FormatStage.SINGLE && len !== 1) || (stage === FormatStage.MULTIPLE && len !== 2)) {
      throw new InternalServerErrorException(MSG.ERROR.INVALID('Stage and Structure Id'));
    }

    const sportsPromise = await this.sportsRepository.findOne(sportsId);

    const categoryPromise =
      this.sportsCategoryRepository.findOne(sportsCategoryId);

    var [sportsExists, category] = await Promise.all([
      sportsPromise,
      categoryPromise,
    ]);

    if (!sportsExists)
      throw new ConflictException(MSG.ERROR.NOT_FOUND('Sport'));

    if (!category)
      throw new ConflictException(
        MSG.ERROR.NOT_FOUND('Invalid Sport Category'),
      );

    //     if (
    //   !sportsExists.tournamentFormats?.some(el =>
    //     stageDetails
    //       .map(s => s.tournamentStructureId.toString())
    //       .includes(el._id.toString())
    //   )
    // ) {
    //   throw new ConflictException(
    //     MSG.ERROR.NOT_FOUND('Invalid tournament Structure in stageDetails'),
    //   );
    // }

    const isValid = participantCategoryId.every((pc: any) =>
      category?.playerFormats?.some(
        (pf: any) => pf._id.toString() === pc.toString(),
      ),
    );
    if (!isValid) {
      throw new ConflictException(
        MSG.ERROR.INVALID('Invalid participant category IDs'),
      );
    }

    createTournamentDto.sportType = sportsExists.sportType;

    if (
      createTournamentDto.sportType === sportType.SCORE &&
      ![scoreType.DISTANCE, scoreType.TIME, scoreType.HEIGHT].includes(
        createTournamentDto.scoreType
      )
    ) {
      throw new ConflictException(
        MSG.ERROR.INVALID('Invalid scoreType'),
      );
    }

    const tournament =
      await this.tournamentRepository.create(createTournamentDto);
    if (!tournament)
      throw new ConflictException(MSG.ERROR.NOT_FOUND('Tournament '));

    const plainTournament = tournament.toObject();

    let fileData = {
      _id: plainTournament._id,
      schedule: { ...plainTournament.schedule },
      mediaAssets: { ...plainTournament.mediaAssets },
      rules: { ...plainTournament.rules },
    };

    for (const name in files) {
      if (files[name]?.length) {
        const rootPath = `uploads/${plainTournament._id}/tournament/${name}`;
        const fileList = await this.fileUploadService.saveFilesLocally(
          rootPath,
          files[name],
          name == 'sponsorsLogo' ? createTournamentDto.sponsorsLogoName : [],
        );
        if (name == 'scheduleFileUrl') {
          fileData.schedule.scheduleFileUrl = fileList[0].url;
        }
        else if (name == 'logo') {
          fileData.mediaAssets.logo = fileList[0].url;
        } else if (name == 'rulebookUrl') {
          fileData.rules.rulebookUrl = fileList[0].url;
        }
      }
    }

    const participantCategories = participantCategoryId.map((el) => {
      return {
        participantCategoryId: el,
        sportId: tournament.sportsId,
        tournamentId: tournament._id,
        participant: []
      }
    })

    await this.tournamentParticipantRepository.createBulk(participantCategories);

    const updatetournament =
      await this.tournamentRepository.updateImage(fileData);
    if (!updatetournament)
      throw new ConflictException(MSG.ERROR.NOT_FOUND('Tournament '));

    this.activityLogService.logActivity(
      userDetails.id,
      ACTIVITY.TOURNAMENT.CREATE.action,
      ACTIVITY.TOURNAMENT.CREATE.description,
    );

    this.adminSSEService.notifyUser(
      userDetails.id,
      { message: NOTIFICATION_TEXT.SPORT_MANAGEMENT.CREATE(userDetails.userName, name ?? '') }, 'tournament'
    );

    return { message: MSG.COMMON.CREATE('Tournament ') };
  }

  async getAll(): Promise<ArrayResponseDto<TournamentResponseDto>> {
    try {
      const catagory = await this.tournamentRepository.getAll();
      if (!catagory)
        throw new NotFoundException(MSG.ERROR.NOT_FOUND('Tournament '));
      return new ArrayResponseDto(
        MSG.COMMON.FETCH_ONE('Tournament '),
        plainToInstance(TournamentResponseDto, catagory),
      );
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  async getPaginated(
    listRequestDto: ListRequestDto,
  ): Promise<PaginatedResponseDto<TournamentResponseDto>> {
    try {
      const result =
        await this.tournamentRepository.getPaginated(listRequestDto);
      if (!result)
        throw new NotFoundException(MSG.ERROR.NOT_FOUND('Tournament '));
      const dataList = plainToInstance(TournamentResponseDto, result.list);
      const metaData = getPaginationMetadata(
        result.count,
        listRequestDto.skip,
        listRequestDto.limit,
      );
      return new PaginatedResponseDto(
        MSG.COMMON.FETCH_ALL('Tournament '),
        dataList,
        metaData,
      );
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  async findOne(id: string): Promise<ObjectResponseDto<TournamentResponseDto>> {
    try {
      const catagory = await this.tournamentRepository.findOne(id);
      if (!catagory)
        throw new NotFoundException(MSG.ERROR.NOT_FOUND('Tournament '));
      return new ObjectResponseDto(
        MSG.COMMON.FETCH_ONE('Tournament '),
        plainToInstance(TournamentResponseDto, catagory),
      );
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  async update(updateTournamentDto, files, userId): Promise<ObjectResponseDto<TournamentResponseDto>> {
    try {
      const {
        _id,
        name,
        sportsId,
        sportsCategoryId,
        tournamentStructureId,
        participantCategoryId,
      } = updateTournamentDto;
      const isExists = await this.tournamentRepository.findByName(_id, name);
      if (isExists?.length)
        throw new ConflictException(MSG.ERROR.CONFLICT('Tournament '));

      const tournament: any = await this.tournamentRepository.findOne(_id);
      if (!tournament) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Tournament '));

      const sportsPromise = await this.sportsRepository.findOne(sportsId);

      const categoryPromise =
        this.sportsCategoryRepository.findOne(sportsCategoryId);

      var [sportsExists, category] = await Promise.all([
        sportsPromise,
        categoryPromise,
      ]);

      if (!sportsExists)
        throw new ConflictException(MSG.ERROR.NOT_FOUND('Sport'));

      if (!category)
        throw new ConflictException(
          MSG.ERROR.NOT_FOUND('Invalid Sport Category'),
        );

      //   console.log("ttttt", tournament)

      // if (!updateTournamentDto.tournamentStructureId) {
      //   updateTournamentDto.tournamentStructureId =
      //     tournament.tournamentStructureId;
      // }

      // if (
      //   !sportsExists.tournamentFormats?.some(
      //     (el) => el._id.toString() ===
      //       updateTournamentDto.tournamentStructureId.toString(),
      //   )
      // ) {
      //   throw new ConflictException(
      //     MSG.ERROR.NOT_FOUND('Invalid tournament Structure'),
      //   );
      // }

      const isValid = participantCategoryId.every((pc: any) =>
        category?.playerFormats?.some(
          (pf: any) => pf._id.toString() === pc.toString(),
        ),
      );
      if (!isValid) {
        throw new ConflictException(
          MSG.ERROR.INVALID('Invalid participant category IDs'),
        );
      }

      const oldIds = tournament.participantCategoryId.map(id => id.toString());
      const newIds = participantCategoryId.map(id => id.toString());

      const addedIds = newIds.filter(id => !oldIds.includes(id));
      const removedIds = oldIds.filter(id => !newIds.includes(id));

      const addCategories = addedIds.map((el) => {
        return {
          participantCategoryId: el,
          sportId: tournament.sportsId,
          tournamentId: tournament._id,
          participant: []
        }
      })

      const removeCategories = removedIds.map((el) => {
        return {
          participantCategoryId: el,
          sportId: tournament.sportsId,
          tournamentId: tournament._id,
          participant: []
        }
      })

      for (const name in files) {
        if (files[name]?.length) {
          const rootPath = `uploads/${_id}/tournament/${name}`;
          const fileList = await this.fileUploadService.saveFilesLocally(
            rootPath,
            files[name],
            name == 'sponsorsLogo' ? updateTournamentDto.sponsorsLogoName : [],
          );
          if (name == 'scheduleFileUrl') {
            updateTournamentDto.schedule.scheduleFileUrl = fileList[0].url;
          }
          else if (name == 'logo') {
            updateTournamentDto.mediaAssets.logo = fileList[0].url;
          } else if (name == 'rulebookUrl') {
            updateTournamentDto.rules.rulebookUrl = fileList[0].url;
          }
        }
      }
      const catagory =
        await this.tournamentRepository.update(updateTournamentDto);
      if (!catagory)
        throw new ConflictException(MSG.ERROR.UPDATE_ERROR('Tournament '));

      await this.tournamentParticipantRepository.bulkUpdateParticipants(addCategories, removeCategories);

      this.activityLogService.logActivity(
        userId.id,
        ACTIVITY.TOURNAMENT.UPDATE.action,
        ACTIVITY.TOURNAMENT.UPDATE.description,
      );

      this.adminSSEService.notifyUser(
        userId.id,
        { message: NOTIFICATION_TEXT.SPORT_MANAGEMENT.UPDATE(userId.userName, name ?? '') }, 'tournament'
      );

      return new ObjectResponseDto(
        MSG.COMMON.UPDATE('Tournament '),
        plainToInstance(TournamentResponseDto, catagory),
      );
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async statusUpdate(
    updateTournamentStatusDto: UpdateTournamentStatusDto, userId, userName
  ): Promise<ObjectResponseDto<TournamentResponseDto>> {
    try {
      const result = await this.tournamentRepository.statusUpdate(
        updateTournamentStatusDto,
      );
      if (!result)
        throw new InternalServerErrorException(
          MSG.ERROR.NOT_FOUND('Tournament '),
        );
      this.activityLogService.logActivity(
        userId,
        updateTournamentStatusDto.isActive ? ACTIVITY.TOURNAMENT.STATUS_CHANGE_ACTIVE.action : ACTIVITY.TOURNAMENT.STATUS_CHANGE_INACTIVE.action,
        updateTournamentStatusDto.isActive ? ACTIVITY.TOURNAMENT.STATUS_CHANGE_ACTIVE.description : ACTIVITY.TOURNAMENT.STATUS_CHANGE_INACTIVE.description,
      );
      this.adminSSEService.notifyUser(
        userId,
        { message: NOTIFICATION_TEXT.TOURNAMENT.UPDATE(userName, '') }, 'tournament'
      );
      return new ObjectResponseDto(
        MSG.COMMON.STATUS_UPDATE('Tournament '),
        plainToInstance(TournamentResponseDto, result),
      );
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  async delete(id: string, userId, userName): Promise<StringResponseDto> {
    try {
      const result = await this.tournamentRepository.delete(id);
      if (!result)
        throw new ConflictException(MSG.ERROR.DELETE_ERROR('Tournament '));
      await this.activityLogService.logActivity(
        userId,
        ACTIVITY.TOURNAMENT.DELETE.action,
        ACTIVITY.TOURNAMENT.DELETE.description,
      );

      this.adminSSEService.notifyUser(
        userId,
        { message: NOTIFICATION_TEXT.TOURNAMENT.DELETE(userName, '') }, 'tournament'
      );

      return { message: MSG.COMMON.DELETE('Tournament ') };
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async generateMatch(generateMatchDto, userDetails): Promise<StringResponseDto> {
    try {
      const { participantCategoriesId, playerCount, tournamentId } = generateMatchDto;

      const tournament = await this.tournamentRepository.findOne(tournamentId);
      if (!tournament) throw new InternalServerErrorException(MSG.ERROR.INVALID('Tournament'));

      const tournamentParticipant = await this.tournamentParticipantRepository.findOneUpdate(tournamentId, participantCategoriesId, playerCount);
      if (!tournamentParticipant) throw new InternalServerErrorException(MSG.ERROR.INVALID('participantCategoriesId'));
      let participant: any = []
      for (let i = 0; i < playerCount; i++) {
        console.log(participant.push({ _id: i + 1 }));
      }

      const match: any = await this.matchGeneratorService.generateTournamentMatches(
        tournament.stageDetails,
        participant,
        {
          participantCategoryId: participantCategoriesId,
          sportId: tournamentParticipant.sportId,
          tournamentId: tournamentId
        });

      if (!match.length) throw new InternalServerErrorException(MSG.ERROR.INVALID('participant Count'));

      const updatedMListatch = await this.matchRepository.bulkInsert(match);
      if (!updatedMListatch) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('Match'));

      await this.tournamentParticipantRepository.UpdateSchedule(tournamentId, participantCategoriesId);

      // const match = await this.matchGeneratorService.generateTournamentMatches(
      // [
      //   { tournamentStructure: "double_elimination" }
      // ],
      // [
      //   { _id: 1 },{ _id: 2 },{ _id: 3 },{ _id: 4 },
      //   { _id: 5 },{ _id: 6 },{ _id: 7 }
      //   // ,{ _id: 7 },{ _id: 8 },{ _id: 9 }
      // ],
      // {
      //   participantCategoryId: "65f1a0b1234abcd5678ef901",
      //   sportId: "65f1a0b99999abcd5678ef902",
      //   tournamentId: "65f1a0bb8888abcd5678ef903"
      // }); 
      this.adminSSEService.notifyUser(
        userDetails.id,
        { message: NOTIFICATION_TEXT.MATCH.GENERATE(userDetails.userName) }, 'match'
      )
      return { message: MSG.COMMON.CREATE('match') };
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }

  async playerSelect(
    updatePlayerSelectDto: UpdatePlayerSelectDto, userDetails
  ): Promise<StringResponseDto> {
    try {
      const { tournamentId, participantCategoriesId, participantIds } = updatePlayerSelectDto;

      const tournament = await this.tournamentRepository.findOne(tournamentId);
      if (!tournament)
        throw new InternalServerErrorException(
          MSG.ERROR.INVALID('Tournament '),
        );

      const result = await this.tournamentParticipantRepository.selectTournamentParticipant(
        tournamentId, participantCategoriesId, participantIds
      );
      if (!result)
        throw new InternalServerErrorException(
          MSG.ERROR.NOT_FOUND('Tournament '),
        );
      this.adminSSEService.notifyUser(
        userDetails.id,
        { message: NOTIFICATION_TEXT.MATCH.SELECT_PLAYER(userDetails.userName) }, 'match'
      )
      return { message: MSG.COMMON.UPDATE('Player') };
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  async getPlayerByCategory(
    getPlayerSelectDto: GetPlayerSelectDto,
  ): Promise<ArrayResponseDto<any>> {
    try {
      const { tournamentId, participantCategoriesId, isSelected, scheduled } = getPlayerSelectDto;

      const participantCategory = await this.tournamentParticipantRepository.findByCategory(tournamentId, participantCategoriesId);
      if (!participantCategory) {
        throw new InternalServerErrorException(MSG.ERROR.INVALID('Category Id'));
      }

      // ✅ Collect all participant IDs (selected or not)
      const participantIds: any = participantCategory?.participant.filter(p => p.selected === isSelected && p.scheduled === scheduled)
        .flatMap(p => p.memberIds.map(i => i.toString())) ?? [];

      if (participantIds.length === 0) {
        console.warn('No participants found in this category.');
      }

      // ✅ Fetch participant documents
      const participantDoc =
        await this.tournamentRepository.participantFindByIds(participantIds);

      const list = participantDoc?.flatMap((el) => el.participantList)

      let participant: any = []

      // ✅ Map player names
      participantCategory?.participant.forEach((pa: any) => {
        if (pa.selected === isSelected && pa.scheduled === scheduled) {
          const partDoc = (list ?? []).filter((el: any) =>
            pa.memberIds.map(el => el.toString()).includes(el._id.toString()),
          );

          pa.playerName = (Array.isArray(partDoc) ? partDoc : [partDoc])
            .map(el =>
              [el?.firstName, el?.middleName, el?.lastName]
                .filter(Boolean)
                .join(' ')
            )
            .join('/');
          participant.push(pa)
        }
      });

      return new ArrayResponseDto(
        MSG.COMMON.FETCH_ALL('Player By Category'),
        participant,
      );
    } catch (error) {
      console.error('getPlayerByCategory error:', error);
      throw new HttpException(error.message, error.status || 500);
    }
  }

  async getSelectedPlayer(id): Promise<ArrayResponseDto<any>> {
    try {
      const tournament: any = await this.tournamentRepository.findOne(id);
      if (!tournament)
        throw new InternalServerErrorException(
          MSG.ERROR.INVALID('Tournament '),
        );

      const participantList: any = await this.tournamentParticipantRepository.findManyTournamentId(id);
      if (!participantList)
        throw new InternalServerErrorException(
          MSG.ERROR.INVALID('Tournament '),
        );

      const category = await this.sportsCategoryRepository.findOne(
        tournament?.sportsCategoryId.toString(),
      );
      if (!category)
        throw new InternalServerErrorException(MSG.ERROR.INVALID('category'));

      const participantIds = [
        ...new Set(
          participantList.flatMap((paca) =>
            paca.participant
              .filter((el) => el.selected)
              .flatMap((el) => el.memberIds.map((i) => i.toString())),
          ),
        ),
      ];

      const participantDoc =
        await this.tournamentRepository.participantFindByIds(participantIds);
      if (!participantDoc) throw new InternalServerErrorException(
        MSG.ERROR.INVALID('Participant'),
      );

      const playerList: any = [];

      const ParticipantDoclist = participantDoc.flatMap(el => el.participantList)

      participantList.forEach((cate) => {
        const cateDetails = category.playerFormats?.find(
          (el: any) => el._id.toString() == cate.participantCategoryId.toString(),
        );
        const selectedParticipant = cate.participant.filter(
          (el) => el.selected,
        );
        selectedParticipant.forEach((team) => {
          if (team.selected) {
            const partDoc: any = ParticipantDoclist?.filter((el: any) =>
              team.memberIds.some((id) => id.toString() == el._id.toString()),
            );
            team.playerName = partDoc
              ?.map(
                (el) =>
                  el?.firstName + ' ' + el?.middleName + ' ' + el?.lastName,
              )
              .join('/');
            team.categoryName = cateDetails?.formatName;
            playerList.push({
              name: team.playerName,
              categoryName: team.categoryName,
              email: partDoc[0]?.email,
              playerIds: team.memberIds,
            });
          }
        });
      });

      return new ArrayResponseDto(
        MSG.COMMON.FETCH_ALL('Selected Player'),
        playerList,
      );
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  async addPlayerToMatch(addPlayerMatchRequestDto: AddPlayerMatchRequestDto, userDetails): Promise<StringResponseDto> {
    try {
      const { _id, participant1, participant2, p1Details, p2Details, isUpdate } = addPlayerMatchRequestDto;

      const match = await this.matchRepository.findOne(_id);
      if (!match) throw new InternalServerErrorException(MSG.ERROR.INVALID('Match'));

      if (!isUpdate) {

        if (participant1 == participant2)
          throw new InternalServerErrorException('participant Id is same');

        const checkP1P2 = await await this.matchRepository.checkP1P2(participant1, participant2, match.roundIdx);
        if (checkP1P2.length) throw new InternalServerErrorException('already added');

        const tournamentParticipant = await this.tournamentParticipantRepository.findByCategory(match.tournamentId, match.participantCategoryId);
        if (!tournamentParticipant) throw new InternalServerErrorException(MSG.ERROR.INVALID('Match'));

        const p1 = tournamentParticipant.participant.find(
          (el: any) => el._id.toString() === participant1
        );

        const invalid =
          p1?.memberIds?.length &&
          !p1.memberIds
            .map((el) => el.toString())
            .every((id) => (p1Details?.memberIds || []).map(x => x.toString()).includes(id));

        if (invalid)
          throw new InternalServerErrorException(MSG.ERROR.INVALID('participant 1'));

        const p2 = tournamentParticipant.participant.find(
          (el: any) => el._id.toString() === participant2
        );

        const invalid2 =
          p2?.memberIds?.length &&
          !p2.memberIds
            .map((el) => el.toString())
            .every((id) => (p2Details?.memberIds || []).map(x => x.toString()).includes(id));

        if (invalid2)
          throw new InternalServerErrorException(MSG.ERROR.INVALID('participant 2'));

        addPlayerMatchRequestDto.status = MatchStatus.SCHEDULED;
      }

      const updateMatch = await this.matchRepository.updateMatch(addPlayerMatchRequestDto);
      if (!updateMatch) throw new InternalServerErrorException(MSG.ERROR.UPDATE_ERROR('participant 2'));

      if (!isUpdate) {
        const tournamentParticipant = await this.tournamentParticipantRepository.scheduledTournamentParticipant(match.tournamentId, match.participantCategoryId, [participant1, participant2]);
        if (!tournamentParticipant) throw new InternalServerErrorException(MSG.ERROR.INVALID('Match'));
      }

      this.adminSSEService.notifyUser(
        userDetails.id,
        { message: NOTIFICATION_TEXT.MATCH.ADD_PLAYER(userDetails.userName) }, 'match'
      )

      return { message: MSG.COMMON.UPDATE('Round') };
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  async addMatch(
    addMatchRoundDto: AddMatchRoundDto,
    userDetails
  ): Promise<StringResponseDto> {
    try {
      // const {
      //   tournamentId,
      //   playerFormatId,
      //   participant1,
      //   participant2,
      //   matchIndex,
      // } = addMatchRoundDto;

      // const tournament = await this.tournamentRepository.findOne(tournamentId);
      // if (!tournament)
      //   throw new InternalServerErrorException(MSG.ERROR.INVALID('Tournament'));

      // if (participant1 === participant2)
      //   throw new InternalServerErrorException(
      //     MSG.ERROR.CONFLICT('Same participant not allowed'),
      //   );

      // const participantCategory = tournament.participantCategories.find(
      //   (pc) => pc.FormatId.toString() == playerFormatId,
      // );
      // if (!participantCategory)
      //   throw new InternalServerErrorException(
      //     MSG.ERROR.INVALID('Player format not found'),
      //   );

      // if (
      //   ![participant1, participant2].every((pid) =>
      //     participantCategory.participant.some(
      //       (el: any) =>
      //         el.selected &&
      //         el._id == pid,
      //     ),
      //   )
      // )
      //   throw new InternalServerErrorException(
      //     MSG.ERROR.INVALID(
      //       'One or both participants not found in this category',
      //     ),
      //   );

      // participantCategory.participant.map((el: any) => {
      //   if (el._id == participant1) {
      //     addMatchRoundDto.p1Details = {
      //       participantId: el._id,
      //       playerId: el.ids
      //     }
      //   } else if (el._id == participant2) {
      //     addMatchRoundDto.p2Details = {
      //       participantId: el._id,
      //       playerId: el.ids
      //     }
      //   }
      // })

      // // const checkParicipantInMatch =
      // //   await this.tournamentRepository.checkParicipant({
      // //     tournamentId,
      // //     playerFormatId,
      // //     participant1,
      // //     participant2,
      // //   });
      // // if (checkParicipantInMatch)
      // //   throw new InternalServerErrorException(
      // //     MSG.ERROR.INVALID(
      // //       'These participants are already assigned in a round of this category',
      // //     ),
      // //   );

      // const matchDetails = await this.tournamentRepository.findOneMatch(
      //   tournamentId,
      //   playerFormatId,
      // );

      // if (!matchDetails) {
      //   addMatchRoundDto.matchIndex = 1;
      //   let count = participantCategory.rounds ?? 0;
      //   let rounds: any = [];
      //   let i = 1;
      //   while (count >= 2) {
      //     count = count / 2;

      //     rounds.push({ roundNumber: i, roundCount: count, matches: matchIndex == i ? [addMatchRoundDto] : [] });
      //     i++;
      //   }
      //   rounds
      //   const result: any = await this.tournamentRepository.AddMatch({
      //     tournamentId,
      //     playerFormatId,
      //     roundCount: participantCategory.rounds,
      //     rounds,
      //   });
      //   if (!result)
      //     throw new InternalServerErrorException(
      //       MSG.ERROR.CREATION_ERROR('Match'),
      //     );

      //   await this.tournamentRepository.tournamentParticipantSelect(addMatchRoundDto);

      //   const updateCompleted: any = result.rounds.find((el) => !el.isCompleted);

      //   await this.ScheduleMatch({ tournamentId, playerFormatId, matchId: result?._id.toString(), roundId: updateCompleted?.matches[updateCompleted?.matches.length - 1]._id.toString() }, userDetails)
      //   return { message: MSG.COMMON.UPDATE('Round') };
      // }



      // const notCompleted = matchDetails.rounds.find((el) => !el.isCompleted);

      // const participantExists = notCompleted?.matches.filter((el: any) => el.participant1 == participant1 && el.participant2 == participant2 || el.participant1 == participant1 && el.participant2 == participant2);

      // if (participantExists?.length)
      //   throw new InternalServerErrorException(
      //     MSG.ERROR.INVALID(
      //       'These participants are already assigned in a round of this category',
      //     ),
      //   );

      // if (
      //   notCompleted?.roundNumber != matchIndex ||
      //   notCompleted?.matches.length == notCompleted.roundCount
      // )
      //   throw new InternalServerErrorException(
      //     MSG.ERROR.INVALID('Round Number'),
      //   );

      // addMatchRoundDto.matchIndex = notCompleted?.matches.length + 1



      // const result: any =
      //   await this.tournamentRepository.AddRoundToMatch(addMatchRoundDto);
      // if (!result)
      //   throw new InternalServerErrorException(
      //     MSG.ERROR.CREATION_ERROR('Tournament '),
      //   );

      // await this.tournamentRepository.tournamentParticipantSelect(addMatchRoundDto);

      // const updateCompleted: any = result.rounds.find((el) => !el.isCompleted);

      // await this.ScheduleMatch({ tournamentId, playerFormatId, matchId: result?._id.toString(), roundId: updateCompleted?.matches[updateCompleted?.matches.length - 1]._id.toString() }, userDetails)
      // // this.sSEService.broadcastToAll({ message: 'Match Added' })
      // await this.activityLogService.logActivity(
      //   userDetails.id,
      //   ACTIVITY.MATCH.CREATE.action,
      //   ACTIVITY.MATCH.CREATE.description,
      // );
      return { message: MSG.COMMON.UPDATE('Round') };
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  async updateMatch(
    addMatchRoundDto: any,
    userDetails
  ): Promise<StringResponseDto> {
    try {
      // const {
      //   tournamentId,
      //   playerFormatId,
      //   participant1,
      //   participant2,
      //   matchIndex, // use same key as payload
      //   roundNumber,
      //   roundId
      // } = addMatchRoundDto;

      // // const matchRoundNumber = matchRoundNumber;

      // const tournament = await this.tournamentRepository.findOne(tournamentId);
      // if (!tournament)
      //   throw new InternalServerErrorException(MSG.ERROR.INVALID('Tournament'));

      // if ((participant1 && participant2)) {
      //   if (participant1 === participant2)
      //     throw new InternalServerErrorException(
      //       MSG.ERROR.CONFLICT('Same participant not allowed'),
      //     );

      //   const participantCategory = tournament.participantCategories.find(
      //     (pc) => pc.FormatId.toString() == playerFormatId,
      //   );
      //   if (!participantCategory)
      //     throw new InternalServerErrorException(
      //       MSG.ERROR.INVALID('Player format not found'),
      //     );

      //   if (
      //     ![participant1, participant2].every((pid) =>
      //       participantCategory.participant.some(
      //         (el: any) =>
      //           el.selected &&
      //           el._id == pid,
      //       ),
      //     )
      //   )
      //     throw new InternalServerErrorException(
      //       MSG.ERROR.INVALID(
      //         'One or both participants not found in this category',
      //       ),
      //     );

      //   participantCategory.participant.map((el: any) => {
      //     if (el._id == participant1) {
      //       addMatchRoundDto.p1Details = {
      //         participantId: el._id,
      //         playerId: el.ids
      //       }
      //     } else if (el._id == participant2) {
      //       addMatchRoundDto.p2Details = {
      //         participantId: el._id,
      //         playerId: el.ids
      //       }
      //     }
      //   })
      // }


      // const matchDetails = await this.tournamentRepository.findOneMatch(
      //   tournamentId,
      //   playerFormatId,
      // );

      // if (!matchDetails)
      //   throw new InternalServerErrorException(
      //     MSG.ERROR.INVALID(
      //       'Match Id',
      //     ),
      //   );

      // const roundMatch = matchDetails.rounds.flatMap(r => r.matches).find((m: any) => m._id.toString() === addMatchRoundDto.roundId);

      // addMatchRoundDto = { ...roundMatch, ...addMatchRoundDto }

      // if (participant1 && participant2) {
      //   const notCompleted = matchDetails.rounds.find((el) => el.roundNumber == roundNumber);

      //   if (!notCompleted) throw new InternalServerErrorException(MSG.ERROR.INVALID('Round Number 123'));

      //   const participantExists = notCompleted?.matches.filter((el: any) => el._id.toString() != roundId && (el.participant1 == participant1 && el.participant2 == participant2 || el.participant1 == participant1 && el.participant2 == participant2));

      //   if (participantExists?.length)
      //     throw new InternalServerErrorException(
      //       MSG.ERROR.INVALID(
      //         'These participants are already assigned in a round of this category',
      //       ),
      //     );

      //   // if (
      //   //   Number(notCompleted?.roundNumber) !== Number(roundNumber) ||
      //   //   notCompleted?.matches.length === notCompleted?.roundCount
      //   // ) {
      //   //   throw new InternalServerErrorException(MSG.ERROR.INVALID('Round Number 123'));
      //   // }

      // }


      // const result: any =
      //   await this.tournamentRepository.updateRoundToMatch(addMatchRoundDto);
      // if (!result)
      //   throw new InternalServerErrorException(
      //     MSG.ERROR.CREATION_ERROR('Tournament '),
      //   );

      // if (participant1 && participant2) {
      //   await this.tournamentRepository.tournamentParticipantSelect(addMatchRoundDto);

      //   const updateCompleted: any = result.rounds.find((el) => el.roundNumber == roundNumber);

      //   if (updateCompleted)
      //     await this.ScheduleMatch({ tournamentId, playerFormatId, matchId: result?._id.toString(), roundId, roundNumber }, userDetails)
      // }
      // // this.sSEService.broadcastToAll({ message: 'Match Updated' })
      // await this.activityLogService.logActivity(
      //   userDetails.id,
      //   ACTIVITY.MATCH.UPDATE.action,
      //   ACTIVITY.MATCH.UPDATE.description,
      // );
      return { message: MSG.COMMON.UPDATE('Round') };
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  async ScheduleMatch(
    scheduleMatchDto,
    userDetails,
  ): Promise<StringResponseDto> {
    try {
      const { tournamentId, playerFormatId, matchId, roundId, roundNumber } =
        scheduleMatchDto;

      const tournament = await this.tournamentRepository.findOne(tournamentId);
      if (!tournament)
        throw new InternalServerErrorException(MSG.ERROR.INVALID('Tournament'));

      const match = await this.tournamentRepository.findOneMatchById(
        tournamentId,
        playerFormatId,
        matchId,
      );
      if (!match)
        throw new InternalServerErrorException(MSG.ERROR.INVALID('Match'));

      const matchDetails = match.rounds.find((el) => el.roundNumber === roundNumber);

      if (!matchDetails) throw new InternalServerErrorException(MSG.ERROR.INVALID('Match'));

      const roundDetails = matchDetails.matches.find(
        (el: any) => el._id.toString() === roundId,
      );

      if (!roundDetails)
        throw new InternalServerErrorException(MSG.ERROR.INVALID('Round'));

      const findliveMatch =
        await this.tournamentRepository.findOneLiveMatch(scheduleMatchDto);
      if (
        findliveMatch &&
        [
          MatchStatus.COMPLETED,
          MatchStatus.SCHEDULED,
          MatchStatus.LIVE,
        ].includes(findliveMatch?.matchStatus)
      )
        throw new InternalServerErrorException(
          MSG.ERROR.CREATION_ERROR('already Match Started'),
        );

      const scheduleMatch = {
        tournamentId,
        playerFormatId,
        matchId,
        roundId,
        participant1: {
          participantId: roundDetails.participant1,
          sets: [{ score: 0 }],
          penalty: "none",
          playerId: roundDetails.p1Details?.playerId ?? []
        },
        participant2: {
          participantId: roundDetails.participant2,
          sets: [{ score: 0 }],
          penalt: "none",
          playerId: roundDetails.p2Details?.playerId ?? []
        },
        matchStatus: MatchStatus.SCHEDULED,
        history: [{
          participant1: {
            participantId: roundDetails.participant1,
            sets: [{ score: 0 }],
            penalty: "none"
          },
          participant2: {
            participantId: roundDetails.participant2,
            sets: [{ score: 0 }],
            penalt: "none"
          },
          matchStatus: MatchStatus.SCHEDULED,
          updatedBy: userDetails.id
        }]
      };

      const liveMatch =
        await this.tournamentRepository.createLiveMatch(scheduleMatch);
      if (!liveMatch)
        throw new InternalServerErrorException(
          MSG.ERROR.CREATION_ERROR('live Match'),
        );
      // this.sSEService.broadcastToAll({ message: 'Match Scheduled' })
      await this.activityLogService.logActivity(
        userDetails.id,
        ACTIVITY.MATCH.SCHEDULE.action,
        ACTIVITY.MATCH.SCHEDULE.description,
      );
      return { message: MSG.COMMON.UPDATE('Match Scheduled') };
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  async startMatch(
    startMatchDto: StartMatchDto,
    userDetails,
  ): Promise<StringResponseDto> {
    try {
      const {
        tournamentId,
        participantCategoryId,
        matchId,
        serverId,
      } = startMatchDto;

      const tournament = await this.tournamentRepository.findOne(tournamentId);
      if (!tournament)
        throw new InternalServerErrorException(MSG.ERROR.INVALID('Tournament'));

      const liveMatchData =
        await this.matchRepository.findOne(matchId);
      if (!liveMatchData)
        throw new InternalServerErrorException(MSG.ERROR.INVALID('Match'));

      if (liveMatchData.status != MatchStatus.SCHEDULED)
        throw new InternalServerErrorException(MSG.ERROR.INVALID('Match'));

      const updateLiveMatch =
        await this.matchRepository.UpdateStatusLiveMatch({
          matchId,
          status: MatchStatus.LIVE,
          serverId,
        });
      if (!updateLiveMatch)
        throw new InternalServerErrorException(
          MSG.ERROR.CREATION_ERROR('already Match Started'),
        );


      const history = {
        matchStatus: updateLiveMatch.status,
        server: serverId,
        updatedBy: userDetails.id,
      };

      await this.matchRepository.UpdateHistoryScoreLiveMatch(
        matchId,
        history,
      );

      await this.activityLogService.logActivity(
        userDetails.id,
        ACTIVITY.MATCH.START.action,
        ACTIVITY.MATCH.START.description,
      );
      this.adminSSEService.notifyUser(
        userDetails.id,
        { message: NOTIFICATION_TEXT.MATCH.START(userDetails.userName) }, 'match'
      )
      return { message: MSG.COMMON.UPDATE('Match Started') };
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  async matchTimeUpdate(
    matchTimeUpdateDto: MatchTimeUpdateDto,
    userDetails,
  ): Promise<StringResponseDto> {
    try {
      const {
        matchId,
        type
      } = matchTimeUpdateDto;

      const liveMatchData =
        await this.matchRepository.findOne(matchId);
      if (!liveMatchData)
        throw new InternalServerErrorException(MSG.ERROR.INVALID('Match'));

      if (liveMatchData.matchStatus != MatchStatus.LIVE)
        throw new InternalServerErrorException(MSG.ERROR.INVALID('Match'));

      if (type == 'pause' && !liveMatchData.startTime)
        throw new InternalServerErrorException(MSG.ERROR.INVALID('Match'));

      if (type == 'resume' && !liveMatchData.pauseTime)
        throw new InternalServerErrorException(MSG.ERROR.INVALID('Match'));

      const timeFiled = type == 'resume' ? 'resumeTime' : 'pauseTime'

      const updateLiveMatch =
        await this.matchRepository.UpdateMatchTime({
          matchId,
          timeFiled
        });
      if (!updateLiveMatch)
        throw new InternalServerErrorException(
          MSG.ERROR.CREATION_ERROR('already Match Started'),
        );


      const history = {
        matchStatus: updateLiveMatch.status,
        [timeFiled]: updateLiveMatch[timeFiled],
        updatedBy: userDetails.id,
      };

      await this.matchRepository.UpdateHistoryScoreLiveMatch(
        matchId,
        history,
      );
      // this.sSEService.broadcastToAll({ message: 'match ' + type })
      await this.activityLogService.logActivity(
        userDetails.id,
        ACTIVITY.MATCH.TIME.action,
        ACTIVITY.MATCH.TIME.description,
      );

      type == 'resume' ? this.adminSSEService.notifyUser(
        userDetails.id,
        { message: NOTIFICATION_TEXT.MATCH.RESUME_TIME(userDetails.userName) }, 'match'
      ) : this.adminSSEService.notifyUser(
        userDetails.id,
        { message: NOTIFICATION_TEXT.MATCH.PAUSE_TIME(userDetails.userName) }, 'match'
      )

      return { message: MSG.COMMON.UPDATE('Match Started') };
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  async stopMatch(
    stopMatchDto: StopMatchDto,
    userDetails,
  ): Promise<StringResponseDto> {
    try {
      const {
        tournamentId,
        participantCategoryId,
        matchId,
        winnerId,
      } = stopMatchDto;

      const tournament = await this.tournamentRepository.findOne(tournamentId);
      if (!tournament)
        throw new InternalServerErrorException(MSG.ERROR.INVALID('Tournament'));

      const liveMatchData =
        await this.matchRepository.findOne(matchId);
      if (!liveMatchData)
        throw new InternalServerErrorException(MSG.ERROR.INVALID('Match'));

      if (liveMatchData.status != MatchStatus.LIVE)
        throw new InternalServerErrorException(MSG.ERROR.INVALID('Match'));

      if (liveMatchData.pauseTime && !liveMatchData.resumeTime)
        throw new InternalServerErrorException(MSG.ERROR.INVALID('Match'));

      if (![liveMatchData.p1Details.participantId.toString(), liveMatchData.p2Details.participantId.toString()].includes(winnerId))
        throw new InternalServerErrorException(MSG.ERROR.INVALID('participant'));

      const updateLiveMatch =
        await this.matchRepository.StopLiveMatch({
          matchId,
          status: MatchStatus.COMPLETED,
          winnerId,
        });
      if (!updateLiveMatch)
        throw new InternalServerErrorException(
          MSG.ERROR.CREATION_ERROR('already Match Started'),
        );


      const history = {
        participant1: updateLiveMatch.participant1,
        participant2: updateLiveMatch.participant2,
        matchStatus: updateLiveMatch.status,
        winnerId: winnerId,
        EndTime: liveMatchData.EndTime,
        updatedBy: userDetails.id,
      };

      await this.matchRepository.UpdateHistoryScoreLiveMatch(
        matchId,
        history,
      );

      const loseId = winnerId == liveMatchData.participant1.toString() ? liveMatchData.participant1.toString() : liveMatchData.participant2.toString()

      const [p1Upsate, p2Update] = await Promise.all([
        this.tournamentParticipantRepository.updateMatchTournamentParticipant(tournamentId, participantCategoryId, [winnerId], 'win'), this.tournamentParticipantRepository.updateMatchTournamentParticipant(tournamentId, participantCategoryId, [loseId], 'lose')
      ])

      await this.activityLogService.logActivity(
        userDetails.id,
        ACTIVITY.MATCH.STOP.action,
        ACTIVITY.MATCH.STOP.description,
      );
      this.adminSSEService.notifyUser(
        userDetails.id,
        { message: NOTIFICATION_TEXT.MATCH.STOP(userDetails.userName) }, 'match'
      );

      return { message: MSG.COMMON.UPDATE('Match Completed') };
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  async generateNextRound(matchId, playerFormatId, tournamentId, allMatch, matchDetails, roundNumber, matchIndex, winnerDetails) {
    const nextroundNumber = roundNumber + 1;
    const NextRounmatchIndex = Math.ceil((matchIndex + 1) / 2) - 1
    const nextroundObj = allMatch.rounds.find((el) => el.roundNumber == nextroundNumber)
    const nextMathchObj = nextroundObj.matches[NextRounmatchIndex]
    const pstring = (matchIndex + 1) % 2 === 1 ? 'participant1' : 'participant2';
    const pDetailsString = (matchIndex + 1) % 2 === 1 ? 'p1Details' : 'p2Details';
    let updateData: any = {
      matchId, playerFormatId, tournamentId, roundNumber: nextroundNumber
    }
    if (!nextMathchObj) {
      updateData.match = { roundNumber: 1, [pstring]: winnerDetails.participantId.toString(), [pDetailsString]: { participantId: winnerDetails.participantId.toString(), ...winnerDetails } };
      await this.tournamentRepository.pushNextRoundMatch(updateData);
    } else {
      updateData.match = { [pstring]: winnerDetails.participantId.toString(), [pDetailsString]: winnerDetails };
      updateData.key = pstring
      updateData.detailKey = pDetailsString
      updateData.roundId = nextMathchObj._id.toString();
      updateData.roundNumber = nextroundNumber
      await this.tournamentRepository.UpdateNextRoundMatchPlayer(updateData);
    }
  }

  async updateServeMatch(
    updateServerMatchDto: UpdateServerMatchDto,
    userDetails,
  ): Promise<StringResponseDto> {
    try {
      const { matchId, serverId } = updateServerMatchDto;

      const liveMatchData =
        await this.matchRepository.findOne(
          matchId
        );
      if (!liveMatchData)
        throw new InternalServerErrorException(MSG.ERROR.INVALID('Match'));

      if (liveMatchData.status != MatchStatus.LIVE)
        throw new InternalServerErrorException(MSG.ERROR.INVALID('Match'));

      const updateLiveMatch =
        await this.matchRepository.UpdateServerLiveMatch(
          updateServerMatchDto,
        );
      if (!updateLiveMatch)
        throw new InternalServerErrorException(
          MSG.ERROR.CREATION_ERROR('already Match Started'),
        );

      const history = {
        matchStatus: updateLiveMatch.status,
        server: serverId,
        updatedBy: userDetails.id,
      };

      await this.matchRepository.UpdateHistoryScoreLiveMatch(
        matchId,
        history,
      );
      // this.sSEService.broadcastToAll({ message: 'Update Match' })
      await this.activityLogService.logActivity(
        userDetails.id,
        ACTIVITY.MATCH.UPDATESERVE.action,
        ACTIVITY.MATCH.UPDATESERVE.description,
      );
      return { message: MSG.COMMON.UPDATE('Serve Update') };
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  async updateScore(
    updateMatchScoreDto: UpdateMatchScoreDto,
    userDetails,
  ): Promise<StringResponseDto> {
    try {
      const { matchId, p1sets, p2sets } =
        updateMatchScoreDto;

      const liveMatchDetails =
        await this.matchRepository.findOne(
          matchId,
        );
      if (!liveMatchDetails)
        throw new InternalServerErrorException(MSG.ERROR.INVALID('live match'));

      if (liveMatchDetails.status != MatchStatus.LIVE)
        throw new InternalServerErrorException(MSG.ERROR.INVALID('live'));


      const updateScoreDetails = {
        matchId,
        p1sets,
        p2sets
      };

      const updateScoreResult =
        await this.matchRepository.UpdateScoreLiveMatch(
          updateScoreDetails,
        );
      if (!updateScoreResult)
        throw new InternalServerErrorException(
          MSG.ERROR.UPDATE_ERROR('Match Score'),
        );

      const history = {
        participant1: updateScoreResult.participant1,
        participant2: updateScoreResult.participant2,
        matchStatus: updateScoreResult.status,
        updatedBy: userDetails.id,
      };

      await this.matchRepository.UpdateHistoryScoreLiveMatch(
        matchId,
        history,
      );
      // this.sSEService.broadcastToAll({ message: 'Match score Updated' })
      await this.activityLogService.logActivity(
        userDetails.id,
        ACTIVITY.MATCH.SCORE.action,
        ACTIVITY.MATCH.SCORE.description,
      );
      this.adminSSEService.notifyUser(
        userDetails.id,
        { message: NOTIFICATION_TEXT.MATCH.SCORE(userDetails.userName) }, 'match'
      );
      return { message: MSG.COMMON.UPDATE('Match score Updated') };
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  async getMatchDetails(
    updateMatchScoreDto,
    userDetails,
  ): Promise<ObjectResponseDto<any>> {
    try {
      const { tournamentId, playerFormatId, matchId, roundId, liveMatchId } =
        updateMatchScoreDto;

      const liveMatchDetails =
        await this.tournamentRepository.findOneByIdLiveMatch(
          matchId,
          liveMatchId,
        );
      if (!liveMatchDetails)
        throw new InternalServerErrorException(MSG.ERROR.INVALID('live match'));


      const matchDetails =
        await this.tournamentRepository.findOneMatch(
          tournamentId,
          playerFormatId,
        );
      if (!matchDetails)
        throw new InternalServerErrorException(MSG.ERROR.INVALID('live match'));

      const roundMatch: any = matchDetails.rounds
        .map(r => ({
          roundNumber: r.roundNumber,
          match: r.matches.find((m: any) => m._id.toString() === roundId)
        }))
        .find(r => r.match);

      if (!roundMatch) {
        throw new InternalServerErrorException(MSG.ERROR.INVALID('round'));
      }

      const allPlayerIds = [
        ...(roundMatch.match?.p1Details?.playerId || []),
        ...(roundMatch.match?.p2Details?.playerId || [])
      ];

      const playerDocs = await this.tournamentRepository.participantFindByIds(allPlayerIds);
      if (!playerDocs) throw new InternalServerErrorException(MSG.ERROR.INVALID('round'));

      const getNames = (ids: string[]) =>
        playerDocs
          .filter((player: any) => ids.includes(player._id.toString()))
          .map((player: any) => player.firstName + " " + player.middleName + " " + player.lastName)
          .join('/');

      const p1Names = getNames(roundMatch.match?.p1Details?.playerId.map((el) => el.toString()) || []);
      const p2Names = getNames(roundMatch.match?.p2Details?.playerId.map((el) => el.toString()) || []);

      roundMatch.match.p1Details.name = p1Names
      roundMatch.match.p2Details.name = p2Names

      // this.sSEService.broadcastToAll({ message: 'Match score Updated' })
      return new ObjectResponseDto(MSG.COMMON.UPDATE('Match score Updated'), { ...roundMatch.match, liveData: liveMatchDetails });
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  async finishMatch(
    finishMatchDto: finishMatchDto,
    userDetails,
  ): Promise<StringResponseDto> {
    try {
      const { matchId, liveMatchId, winnerId } = finishMatchDto;

      const liveMatchDetails =
        await this.matchRepository.findOne(
          matchId,
        );
      if (!liveMatchDetails)
        throw new InternalServerErrorException(MSG.ERROR.INVALID('live match'));

      if (liveMatchDetails.status != MatchStatus.LIVE)
        throw new InternalServerErrorException(MSG.ERROR.INVALID('live'));

      const updateResult =
        await this.matchRepository.UpdateFinalLiveMatch(finishMatchDto);
      if (!updateResult)
        throw new InternalServerErrorException(
          MSG.ERROR.UPDATE_ERROR('Match Score'),
        );

      const history = {
        participant1: updateResult.participant1,
        participant2: updateResult.participant2,
        matchStatus: updateResult.status,
        updatedBy: userDetails.id,
      };

      await this.tournamentRepository.UpdateHistoryScoreLiveMatch(
        matchId,
        liveMatchId,
        history,
      );

      // this.sSEService.broadcastToAll({ message: 'Match Updated' })
      return { message: MSG.COMMON.UPDATE('Match score Updated') };
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  // get match list
  async getRountList(
    listRequestDto: GetRoundListRequestDto,
  ): Promise<ArrayResponseDto<any>> {
    try {
      const { tournamentId, participantCategoryId } = listRequestDto;

      const tournament = await this.tournamentRepository.findOne(tournamentId);
      if (!tournament)
        throw new InternalServerErrorException(MSG.ERROR.INVALID('Tournament'));

      let matchList: any = await this.matchRepository.findByCategory(tournamentId, participantCategoryId);
      if (!matchList) throw new InternalServerErrorException(MSG.ERROR.INVALID('Category'));

      const participantIds = [
        ...new Set(
          matchList
            .flatMap(m => m.p1Details?.memberIds?.map(id => id.toString()) || [])
        )
      ];

      let playerList = await this.tournamentRepository.participantFindByIds(participantIds);
      if (!playerList) throw new InternalServerErrorException(MSG.ERROR.INVALID('Player'))

      const participantList = playerList.flatMap((el) => el.participantList)
      for (const match of matchList) {

        if (match?.p1Details?.memberIds?.length) {
          const memberIds = match.p1Details.memberIds.map(id => id.toString());

          const participants = participantList.filter((p: any) =>
            memberIds.includes(p._id.toString())
          );

          match.p1Details.name = participants
            .map(p => `${p.firstName} ${p.middleName} ${p.lastName}`)
            .join('/');
        }

        if (match?.p2Details?.memberIds?.length) {
          const memberIds = match.p2Details.memberIds.map(id => id.toString());

          const participants = participantList.filter((p: any) =>
            memberIds.includes(p._id.toString())
          );

          match.p2Details.name = participants
            .map(p => `${p.firstName} ${p.middleName} ${p.lastName}`)
            .join('/');
        }
      }

      return new ObjectResponseDto(MSG.COMMON.FETCH_ALL('Match Rount List'), matchList)

    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }


  async getLiveDetails(): Promise<ArrayResponseDto<any>> {
    try {
      const tournamentList: any = await this.tournamentRepository.getAll();
      if (!tournamentList) throw new InternalServerErrorException(MSG.ERROR.INVALID('Tournament'));

      let tournamentIds = tournamentList.map((el) => el._id.toString());
      const categoryIds = [...new Set(tournamentList.map((el) => el.sportsCategoryId))];

      const categoryList: any = await this.sportsCategoryRepository.findByIds(categoryIds);

      const formatList = categoryList?.flatMap((el) => el.playerFormats) ?? [];

      tournamentIds = tournamentIds.map((el) => new Types.ObjectId(el))

      const matchList = await this.matchRepository.findManyMatch(tournamentIds);
      if (!matchList) throw new InternalServerErrorException(MSG.ERROR.INVALID('Match'));

      const liveMatch = await this.tournamentRepository.findLiveMatchByTournamentId(tournamentIds);

      const tournamentListData = await this.tournamentData(tournamentList, matchList, liveMatch, formatList)
      this.sSEService.broadcastToAll({ message: 'Match Updated' })

      return new ArrayResponseDto(MSG.COMMON.FETCH_ALL('Tournament'), tournamentListData);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  async getLiveTournamentDetailsold(id): Promise<ArrayResponseDto<any>> {
    try {
      const tournament: any = await this.tournamentRepository.findOne(id);
      if (!tournament) throw new InternalServerErrorException(MSG.ERROR.INVALID('Tournament'));

      const matchList = await this.tournamentRepository.findManyMatch([id]);
      if (!matchList) throw new InternalServerErrorException(MSG.ERROR.INVALID('Match List'));

      const sportsCategory = await this.sportsCategoryRepository.findOne(tournament.sportsCategoryId);
      if (!sportsCategory) throw new InternalServerErrorException(MSG.ERROR.INVALID('sports Category'));

      const participantIds = [...new Set(
        tournament.participantCategories.flatMap((paca) =>
          paca.participant.filter((el) => el.selected)
            .flatMap((el) => el.ids.map((i) => i.toString())),
        ))];
      const playerList = await this.tournamentRepository.participantFindByIds(participantIds);
      if (!playerList) throw new InternalServerErrorException(MSG.ERROR.INVALID('Player'))

      const roundList: any = matchList.flatMap((ma) =>
        ma.rounds.flatMap((ro) =>
          ro.matches.map((match) => ({
            ...match,
            matchRoundNumber: ro.roundNumber,
            playerFormatId: ma.playerFormatId,
            tournamentId: ma.tournamentId,
          }))
        )
      );
      if (!roundList) throw new InternalServerErrorException(MSG.ERROR.INVALID('Match List'));

      const liveMatch = await this.tournamentRepository.findLiveMatchByTournamentId(id);

      roundList.forEach((roel) => {
        const cateDetails = tournament.participantCategories.find((tpcate) => tpcate.FormatId === roel.playerFormatId);
        if (cateDetails) {
          roel.playerFormatName = sportsCategory.playerFormats?.find((el: any) => el._id == roel.playerFormatId)?.formatName ?? ''
          if (roel.participant1) {
            const participant = cateDetails.participant.find((el) => el._id.toString() == roel.participant1);
            const participantDoc = playerList.filter((pl: any) => participant.ids.some((id) => id.toString() === pl._id.toString()));
            roel.participant1Name = participantDoc.map((el: any) => el.firstName + " " + el.middleName + " " + el.lastName).join('/')
            roel.p1list = roel.p1Details.playerId.map((el) => {
              const onePlayer: any = participantDoc.find((pl: any) => el == pl._id.toString())
              if (onePlayer)
                return { id: el, name: onePlayer.firstName + " " + onePlayer.middleName + " " + onePlayer.lastName }
            })
          }
          if (roel.participant2) {
            const participant = cateDetails.participant.find((el) => el._id.toString() == roel.participant2);
            const participantDoc = playerList.filter((pl: any) => participant.ids.some((id) => id.toString() === pl._id.toString()));
            roel.participant2Name = participantDoc.map((el: any) => el.firstName + " " + el.middleName + " " + el.lastName).join('/')
            roel.p2list = roel.p2Details.playerId.map((el) => {
              const onePlayer: any = participantDoc.find((pl: any) => el == pl._id.toString())
              if (onePlayer)
                return { id: el, name: onePlayer.firstName + " " + onePlayer.middleName + " " + onePlayer.lastName }
            })
          }
          const details = liveMatch?.find((live) => (live.roundId == roel._id.toString()));
          roel.liveData = details ?? {};
        }
      })


      return new ArrayResponseDto(MSG.COMMON.FETCH_ALL('Tournament'), roundList);

    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  async getLiveTournamentDetails(id): Promise<ArrayResponseDto<any>> {
    try {
      const tournament: any = await this.tournamentRepository.findOne(id);
      if (!tournament) throw new InternalServerErrorException(MSG.ERROR.INVALID('Tournament'));

      // const matchList = await this.tournamentRepository.findManyMatch([id]);
      // if (!matchList) throw new InternalServerErrorException(MSG.ERROR.INVALID('Match List'));

      // const sportsCategory = await this.sportsCategoryRepository.findOne(tournament.sportsCategoryId);
      // if (!sportsCategory) throw new InternalServerErrorException(MSG.ERROR.INVALID('sports Category'));

      const [matchList, sportsCategory, liveMatch] = await Promise.all([
        this.tournamentRepository.findManyMatch([id]),
        this.sportsCategoryRepository.findOne(tournament.sportsCategoryId),
        this.tournamentRepository.findLiveMatchByTournamentId(id),
      ]);

      if (!matchList?.length) throw new InternalServerErrorException(MSG.ERROR.INVALID('Match List'));
      if (!sportsCategory) throw new InternalServerErrorException(MSG.ERROR.INVALID('Sports Category'));

      const participantIds = [...new Set(
        tournament.participantCategories.flatMap((paca) =>
          paca.participant.filter((el) => el.selected)
            .flatMap((el) => el.ids.map((i) => i.toString())),
        ))];
      const playerList = await this.tournamentRepository.participantFindByIds(participantIds);
      if (!playerList) throw new InternalServerErrorException(MSG.ERROR.INVALID('Player'))

      const roundList: any = matchList.flatMap((ma) =>
        ma.rounds.flatMap((ro) =>
          ro.matches
            .filter((match) => match.participant1 && match.participant2)
            .map((match) => ({
              ...match,
              matchRoundNumber: ro.roundNumber,
              playerFormatId: ma.playerFormatId,
              tournamentId: ma.tournamentId,
            }))
        )
      );
      if (!roundList) throw new InternalServerErrorException(MSG.ERROR.INVALID('Match List'));

      // const liveMatch = await this.tournamentRepository.findLiveMatchByTournamentId(id);

      // roundList.forEach((roel) => {
      for (const roel of roundList) {
        const cateDetails = tournament.participantCategories.find((tpcate) => tpcate.FormatId === roel.playerFormatId);
        if (cateDetails) {
          roel.playerFormatName = sportsCategory.playerFormats?.find((el: any) => el._id == roel.playerFormatId)?.formatName ?? ''
          if (roel.participant1) {
            const participant = cateDetails.participant.find((el) => el._id.toString() == roel.participant1);
            const participantDoc = playerList.filter((pl: any) => participant.ids.some((id) => id.toString() === pl._id.toString()));
            roel.participant1Name = participantDoc.map((el: any) => el.firstName + " " + el.middleName + " " + el.lastName).join('/')
            roel.p1list = roel.p1Details.playerId.map((el) => {
              const onePlayer: any = participantDoc.find((pl: any) => el == pl._id.toString())
              if (onePlayer)
                return { id: el, name: onePlayer.firstName + " " + onePlayer.middleName + " " + onePlayer.lastName }
            })
          }
          if (roel.participant2) {
            const participant = cateDetails.participant.find((el) => el._id.toString() == roel.participant2);
            const participantDoc = playerList.filter((pl: any) => participant.ids.some((id) => id.toString() === pl._id.toString()));
            roel.participant2Name = participantDoc.map((el: any) => el.firstName + " " + el.middleName + " " + el.lastName).join('/')
            roel.p2list = roel.p2Details.playerId.map((el) => {
              const onePlayer: any = participantDoc.find((pl: any) => el == pl._id.toString())
              if (onePlayer)
                return { id: el, name: onePlayer.firstName + " " + onePlayer.middleName + " " + onePlayer.lastName }
            })
          }
          const details = liveMatch?.find((live) => (live.roundId == roel._id.toString()));
          roel.liveData = details ?? {};
        }
      }


      return new ArrayResponseDto(MSG.COMMON.FETCH_ALL('Tournament'), roundList);

    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  async getDashboard(): Promise<ObjectResponseDto<any>> {
    try {
      const tournamentList: any = await this.tournamentRepository.getAll();
      if (!tournamentList) throw new InternalServerErrorException(MSG.ERROR.INVALID('Tournament'));

      const tournamentIds = tournamentList.map((el) => el._id);

      const matchList = await this.tournamentRepository.findManyMatch(tournamentIds);
      if (!matchList) throw new InternalServerErrorException(MSG.ERROR.INVALID('Match'));

      const liveMatch = await this.tournamentRepository.findLiveMatchByTournamentId(tournamentIds);

      const tournamentListData = await this.tournamentData(tournamentList, matchList, liveMatch, []);

      const participantIds = [...new Set(
        tournamentList.flatMap((tournament) =>
          tournament?.participantCategories?.flatMap((paca) =>
            paca.participant.filter((el) => el.selected)
              .flatMap((el) => el.ids.map((i) => i.toString())),
          ),
        ),
      ),
      ];

      const playerList = await this.tournamentRepository.participantFindByIds(participantIds);
      if (!playerList) throw new InternalServerErrorException(MSG.ERROR.INVALID('Player'));

      return new ObjectResponseDto(MSG.COMMON.FETCH_ALL('Tournament'), { tournamentList: tournamentListData, player: playerList.length });

    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  async tournamentData(list, matchList, liveMatch, formatList): Promise<any> {
    try {
      let matchCount = { live: 0, completed: 0, total: 0 }
      for (const el of list) {
        if (el.status != TournamentStatus.ACTIVE) continue;

        el.live = 0;
        el.completed = 0;
        el.total = 0;
        el.participantCategoriesName = [];

        const participantCategories = el.participantCategoryId || [];
        participantCategories.forEach((paca) => {
          if (formatList.length) {
            const format = formatList.find((f) => f._id.toString() == paca);
            if (format) {
              el.participantCategoriesName.push(format.formatName);
            }
          }
        });

        const tid = el._id.toString();

        const matchCount = matchList.reduce(
          (a, m) => {
            if (m.tournamentId.toString() !== tid) return a;

            a.total++;
            if (m.matchStatus === MatchStatus.LIVE) a.live++;
            else if (m.matchStatus === MatchStatus.COMPLETED) a.completed++;

            return a;
          },
          { live: 0, completed: 0, total: 0 }
        );

        el.completed = matchCount.completed;
        el.live = matchCount.live
        el.total = matchCount.total

        matchCount.completed += el.completed;
        matchCount.live += el.live;
        matchCount.total += el.total;
      }
      return { list, matchCount }
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }


  async updateSponsor(
    updateDto,
    files: Express.Multer.File[],
    userId,
  ) {
    const { tournamentId, type, rank, images, fileNames } = updateDto;

    const tournament = await this.tournamentRepository.findOne(tournamentId);
    if (!tournament) {
      throw new NotFoundException('Tournament not found');
    }

    let sponsors = tournament.sponsors ?? [];
    const existingIndex = sponsors.findIndex((s) => s.type === type);

    /* =============================
     * FILE UPLOAD
     * ============================= */
    let uploads: { url: string;[key: string]: any }[] = [];
    if (files.length) {
      uploads = await this.fileUploadService.saveFilesLocally(
        'uploads/sponsors',
        files,
        fileNames,
      );
    }

    /* =============================
     * IMAGE PROCESSING (fileIndex-based)
     * ============================= */
    const processedImages = images.map((img) => {
      const fileIdx = img.fileIndex;

      if (
        fileIdx !== undefined &&
        fileIdx !== null &&
        fileIdx >= 0 &&
        uploads[fileIdx]
      ) {
        return {
          name: img.name,
          logo: uploads[fileIdx].url,
          website: img.website || '',
          status: img.status ?? true,
        };
      }

      return {
        name: img.name,
        logo: img.logo || '',
        website: img.website || '',
        status: img.status ?? true,
      };
    });

    const sponsorData = {
      type,
      rank,
      images: processedImages,
    };

    /* =============================
     * RANK MANAGEMENT
     * ============================= */
    if (existingIndex === -1) {
      // NEW SPONSOR
      sponsors = sponsors.map((s) => {
        if (s.rank >= rank) {
          return { ...s, rank: s.rank + 1 };
        }
        return s;
      });
      sponsors.push(sponsorData);
    } else {
      // UPDATE EXISTING SPONSOR
      const oldRank = sponsors[existingIndex].rank;
      const newRank = rank;

      if (oldRank !== newRank) {
        sponsors = sponsors.map((s, idx) => {
          if (idx === existingIndex) return s;

          if (oldRank < newRank) {
            // Moving DOWN
            if (s.rank > oldRank && s.rank <= newRank) {
              return { ...s, rank: s.rank - 1 };
            }
          } else {
            // Moving UP
            if (s.rank >= newRank && s.rank < oldRank) {
              return { ...s, rank: s.rank + 1 };
            }
          }
          return s;
        });
      }

      sponsors[existingIndex] = {
        ...sponsors[existingIndex],
        ...sponsorData,
      };
    }

    /* =============================
     * SORT & SAVE
     * ============================= */
    sponsors.sort((a, b) => a.rank - b.rank);

    const result = await this.tournamentRepository.updateTournamentSponsor({
      tournamentId,
      sponsors,
    });

    if (!result) {
      throw new NotFoundException('Tournament not found');
    }

    return {
      status: true,
      message: 'Tournament sponsors updated',
      data: result.sponsors,
    };
  }

  async deleteSponsor(tournamentId: string, type: string, userId: string) {
    const tournament = await this.tournamentRepository.findOne(tournamentId);
    if (!tournament) throw new NotFoundException('Tournament not found');

    let sponsors = tournament.sponsors ?? [];
    const index = sponsors.findIndex(s => s.type === type);

    if (index === -1) throw new NotFoundException('Sponsor not found');

    const removedRank = sponsors[index].rank;
    sponsors.splice(index, 1);

    // Rank reorder
    sponsors = sponsors.map(s => {
      if (s.rank > removedRank) return { ...s, rank: s.rank - 1 };
      return s;
    }).sort((a, b) => a.rank - b.rank);

    const result = await this.tournamentRepository.updateTournamentSponsor({
      tournamentId,
      sponsors,
    });

    if (!result) {
      throw new NotFoundException('Tournament not found');
    }

    return {
      status: true,
      message: 'Tournament sponsors updated',
      data: result.sponsors,
    };

  }


  async updatePartner(
    updateDto,
    files: Express.Multer.File[],
    userId,
  ) {
    const { tournamentId, type, rank, images, fileNames } = updateDto;

    const tournament = await this.tournamentRepository.findOne(tournamentId);
    if (!tournament) throw new NotFoundException('Tournament not found');

    let partners = tournament.partners ?? [];
    const existingIndex = partners.findIndex((p) => p.type === type);

    // 🔑 Upload files
    let uploads: { url: string;[key: string]: any }[] = [];
    if (files.length) {
      uploads = await this.fileUploadService.saveFilesLocally(
        'uploads/partners',
        files,
        fileNames,
      );
    }

    // 🔑 FIX: Map files using fileIndex, not array index
    const processedImages = images.map((img) => {
      const fileIdx = img.fileIndex;

      // Check if this image has a new file uploaded
      if (fileIdx !== undefined && fileIdx !== null && fileIdx >= 0 && uploads[fileIdx]) {
        // New file uploaded - use uploaded URL
        return {
          name: img.name,
          logo: uploads[fileIdx].url,
          website: img.website || '',
          status: img.status ?? true,
        };
      } else {
        // No new file - preserve existing logo from payload
        return {
          name: img.name,
          logo: img.logo || '', // 🔑 Keep existing logo sent from frontend
          website: img.website || '',
          status: img.status ?? true,
        };
      }
    });

    const partnerData = {
      type,
      rank,
      images: processedImages,
    };

    // 🔑 Handle rank reordering
    if (existingIndex === -1) {
      // NEW PARTNER - shift existing partners with rank >= newRank DOWN
      partners = partners.map((p) => {
        if (p.rank >= rank) {
          return { ...p, rank: p.rank + 1 };
        }
        return p;
      });
      partners.push(partnerData);
    } else {
      // EXISTING PARTNER - check if rank changed
      const oldRank = partners[existingIndex].rank;
      const newRank = rank;

      if (oldRank !== newRank) {
        // Reorder other partners' ranks
        partners = partners.map((p, idx) => {
          // Skip the partner being updated
          if (idx === existingIndex) return p;

          if (oldRank < newRank) {
            // Moving DOWN (e.g., rank 1 -> rank 3)
            // Shift partners between oldRank and newRank UP by 1
            if (p.rank > oldRank && p.rank <= newRank) {
              return { ...p, rank: p.rank - 1 };
            }
          } else {
            // Moving UP (e.g., rank 3 -> rank 1)
            // Shift partners between newRank and oldRank DOWN by 1
            if (p.rank >= newRank && p.rank < oldRank) {
              return { ...p, rank: p.rank + 1 };
            }
          }
          return p;
        });
      }

      // Update the partner
      partners[existingIndex] = {
        ...partners[existingIndex],
        ...partnerData,
      };
    }

    // 🔑 Sort partners by rank before saving
    partners.sort((a, b) => a.rank - b.rank);

    const result = await this.tournamentRepository.updateTournamentPartner({
      tournamentId,
      partners,
    });

    if (!result)
      throw new NotFoundException(MSG.ERROR.NOT_FOUND('Tournament '));

    return {
      status: true,
      message: 'Tournament partners updated',
      data: result.partners,
    };
  }

  async deletePartner(tournamentId: string, type: string, userId: string) {
    const tournament = await this.tournamentRepository.findOne(tournamentId);
    if (!tournament) throw new NotFoundException('Tournament not found');

    let partners = tournament.partners ?? [];
    const index = partners.findIndex(s => s.type === type);

    if (index === -1) throw new NotFoundException('Partner not found');

    const removedRank = partners[index].rank;
    partners.splice(index, 1);

    // Rank reorder
    partners = partners.map(s => {
      if (s.rank > removedRank) return { ...s, rank: s.rank - 1 };
      return s;
    }).sort((a, b) => a.rank - b.rank);

    const result = await this.tournamentRepository.updateTournamentPartner({
      tournamentId,
      partners,
    });

    if (!result) {
      throw new NotFoundException('Tournament not found');
    }

    return {
      status: true,
      message: 'Tournament partner updated',
      data: result.partners,
    };

  }


  async findTournamentParticipant(tournamentId: string): Promise<ObjectResponseDto<TournamentCategoryResponseDto[]>> {
    try {

      const tournament: any = await this.tournamentRepository.findOne(tournamentId);
      if (!tournament)
        throw new InternalServerErrorException(
          MSG.ERROR.INVALID('Tournament '),
        );
      const category = await this.sportsCategoryRepository.findOne(
        tournament?.sportsCategoryId.toString(),
      );
      if (!category)
        throw new InternalServerErrorException(MSG.ERROR.INVALID('category'));

      const categoriesParticipant: any = await this.tournamentParticipantRepository.findManyTournamentId(tournamentId);
      if (!categoriesParticipant)
        throw new NotFoundException(MSG.ERROR.NOT_FOUND('Tournament '));

      let list: TournamentCategoryResponseDto[] = []
      for (const cate of categoriesParticipant) {
        const format = category.playerFormats?.find((el: any) => el._id.toString() == cate.participantCategoryId.toString())
        if (format)
          cate.categoryName = format.formatName;

        list.push(cate)
      }

      this.adminSSEService.notifyUser('', { message: 'get' }, 'tournament');

      return new ObjectResponseDto(
        MSG.COMMON.FETCH_ONE('Tournament category Participant'),
        plainToInstance(TournamentCategoryResponseDto, list),
      );
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }


  async removeMatchRound(listRequestDto): Promise<ObjectResponseDto<TournamentResponseDto>> {
    try {
      const catagory = await this.matchRepository.removeByCategory(listRequestDto.tournamentId, listRequestDto.participantCategoryId);
      if (!catagory)
        throw new NotFoundException(MSG.ERROR.NOT_FOUND('match-round '));
      return new ObjectResponseDto(
        MSG.COMMON.DELETE('match-round '),
        plainToInstance(TournamentResponseDto, catagory),
      );
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }
}

