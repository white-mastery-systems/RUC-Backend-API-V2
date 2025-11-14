import {
  Injectable,
  HttpException,
  NotFoundException,
  InternalServerErrorException,
  ConflictException,
} from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import {
  ObjectResponseDto,
  ArrayResponseDto,
  PaginatedResponseDto,
  StringResponseDto,
  ListRequestDto
} from 'src/common/dtos';
import { MSG } from 'src/common/constants';
import { PlayerResponseDto } from '../dto';
import { PlayerManagementRepository } from '../repository';
import { FileUploadService } from 'src/services';
import { getPaginationMetadata } from 'src/utils';

@Injectable()
export class PlayerManagementService {
  constructor(
    private readonly playerManagementRepository: PlayerManagementRepository,
    private readonly fileUploadService: FileUploadService
  ) { }

  async register(registerDto, files: Express.Multer.File[]): Promise<StringResponseDto> {
    try {
      const { tournamentId, categoriesId, participant, fileNames } = registerDto;
      const tournament = await this.playerManagementRepository.findOne(tournamentId);
      if (!tournament) throw new NotFoundException(MSG.ERROR.INVALID('Tournament'));

      const categoryExists: any = await this.playerManagementRepository.CheckCategory(tournament.sportsCategoryId);
      if (!categoryExists) throw new NotFoundException(MSG.ERROR.INVALID('Category'));

      const FormatCategoryId = [...new Set(participant.flatMap((el)=> el.categoriesId))];

      const formatId = categoryExists?.playerFormats.map((el: any) => el._id.toString());
      if (!FormatCategoryId.every((el) => formatId?.includes(el)))
        throw new NotFoundException(MSG.ERROR.INVALID('Player Format'));

      const email = participant.map((el) => el.email);

      const participantDoc: any = await this.playerManagementRepository.participantFindByMail(email);

      let categoryNotExists: any = [];

      participant.forEach((participant)=> {
        participant.categoriesId.forEach((cId) => {
        const find = tournament.participantCategories.find((el) => el.FormatId.toString() == cId);
        if (!find) categoryNotExists.push(cId);
        if (find?.participant?.length && participantDoc.length) {
          const email = participantDoc.find((padoc)=> padoc.email== participant.email)
          if (email) {
            categoryNotExists.push(email);
          }
        }
      })
      })

      
      // categoriesId.forEach((cId) => {
      //   const find = tournament.participantCategories.find((el) => el.FormatId.toString() == cId);
      //   if (!find) categoryNotExists.push(cId);
      //   if (find?.participant?.length && participantDoc.length) {
      //     const participantIds = find?.participant.flatMap(p => p.ids.map(i => i.toString())) ?? [];
      //     const email = participantDoc.every((el) => participantIds.includes(el._id.toString()))
      //     if (email) {
      //       const uniqueEmails = [...new Set(participantDoc.map(p => p.email))];
      //       categoryNotExists.push(uniqueEmails.join(', '));
      //     }
      //   }
      // })

      if (categoryNotExists.length) throw new NotFoundException(MSG.ERROR.CONFLICT('participant Email'));

      if (files.length) {
        const rootPath = `uploads/participantFiles`
        const uploadedFiles = await this.fileUploadService.saveFilesLocally(rootPath, files, fileNames);
        participant.forEach((el, participantIndex) => {
          // Handle passport copy
          if (el.passportCopyName) {
            const file = uploadedFiles.find(f => f.name === el.passportCopyName);
            if (file) {
              el.passportCopy = file.url;
            }
          }

          // Handle passport photo
          if (el.passportPhotoName) {
            const file = uploadedFiles.find(f => f.name === el.passportPhotoName);
            if (file) {
              el.passportPhoto = file.url;
            }
          }

          // Handle signature
          if (el.signatureFileName) {
            const file = uploadedFiles.find(f => f.name === el.signatureFileName);
            if (file) {
              el.signatureFile = file.url;
            }
          }

        });
        registerDto.participant = participant;
      }

      registerDto.participant.map((el) => {
        el.formatId = el.categoriesId
        el.tournamentId = el.tournamentId?.length ? el.tournamentId.push(tournament._id) : [tournament]
        return el
      });

      const participantIds: any = await this.playerManagementRepository.participantBulkCreate(registerDto.participant);
      if (!participantIds) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('participant'));

      const newParticipantsDoc = await this.playerManagementRepository.getPaticipantByIds(participantIds);
      if(!newParticipantsDoc) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('participant'));

      FormatCategoryId.forEach((cId) => {
        const index = tournament.participantCategories.findIndex((el) => el.FormatId.toString() == cId);
        if (index > -1) {

       const fparticipantIds = newParticipantsDoc.filter(el => el.formatId.some(elcate => elcate == cId))
       .map((el:any) => el._id.toString());

          if (!Array.isArray(tournament.participantCategories[index].participant)) {
            tournament.participantCategories[index].participant = [];
          }
          const newParticipants = [{
            ids: fparticipantIds,
            selected: false,
            scheduled: false
          }]

          tournament.participantCategories[index].participant = [
            ...tournament.participantCategories[index].participant,
            ...newParticipants,
          ];

        }
      });

      const updateTournament = await this.playerManagementRepository.updatePaticipant(tournament._id, tournament.participantCategories);
      if (!updateTournament) throw new NotFoundException(MSG.ERROR.INVALID('Tournament'));

      return { message: MSG.COMMON.CREATE('Form') };
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  async registerNew(registerDto, files: Express.Multer.File[]): Promise<StringResponseDto> {
    try {
      const { tournamentId, categoriesId, participant, fileNames } = registerDto;
      const tournament = await this.playerManagementRepository.findOne(tournamentId);
      if (!tournament) throw new NotFoundException(MSG.ERROR.INVALID('Tournament'));

      const categoryExists: any = await this.playerManagementRepository.CheckCategory(tournament.sportsCategoryId);
      if (!categoryExists) throw new NotFoundException(MSG.ERROR.INVALID('Category'));

      const FormatCategoryId = [...new Set(participant.flatMap((el)=> el.categoriesId))];

      const formatId = categoryExists?.playerFormats.map((el: any) => el._id.toString());
      if (!FormatCategoryId.every((el) => formatId?.includes(el)))
        throw new NotFoundException(MSG.ERROR.INVALID('Player Format'));

      const email = participant.map((el) => el.email);

      const participantDoc: any = await this.playerManagementRepository.participantFindByMail(email);

      let categoryNotExists: any = [];

      participant.forEach((participant)=> {
        participant.categoriesId.forEach((cId) => {
        const find = tournament.participantCategories.find((el) => el.FormatId.toString() == cId);
        if (!find) categoryNotExists.push(cId);
        if (find?.participant?.length && participantDoc.length) {
          const email = participantDoc.find((padoc)=> padoc.email== participant.email)
          if (email) {
            categoryNotExists.push(email);
          }
        }
      })
      })

      
      // categoriesId.forEach((cId) => {
      //   const find = tournament.participantCategories.find((el) => el.FormatId.toString() == cId);
      //   if (!find) categoryNotExists.push(cId);
      //   if (find?.participant?.length && participantDoc.length) {
      //     const participantIds = find?.participant.flatMap(p => p.ids.map(i => i.toString())) ?? [];
      //     const email = participantDoc.every((el) => participantIds.includes(el._id.toString()))
      //     if (email) {
      //       const uniqueEmails = [...new Set(participantDoc.map(p => p.email))];
      //       categoryNotExists.push(uniqueEmails.join(', '));
      //     }
      //   }
      // })

      if (categoryNotExists.length) throw new NotFoundException(MSG.ERROR.CONFLICT('participant Email'));

      if (files.length) {
        const rootPath = `uploads/participantFiles`
        const uploadedFiles = await this.fileUploadService.saveFilesLocally(rootPath, files, fileNames);
        participant.forEach((el, participantIndex) => {
          // Handle passport copy
          if (el.passportCopyName) {
            const file = uploadedFiles.find(f => f.name === el.passportCopyName);
            if (file) {
              el.passportCopy = file.url;
            }
          }

          // Handle passport photo
          if (el.passportPhotoName) {
            const file = uploadedFiles.find(f => f.name === el.passportPhotoName);
            if (file) {
              el.passportPhoto = file.url;
            }
          }

          // Handle signature
          if (el.signatureFileName) {
            const file = uploadedFiles.find(f => f.name === el.signatureFileName);
            if (file) {
              el.signatureFile = file.url;
            }
          }

        });
        registerDto.participant = participant;
      }

      registerDto.participant.map((el) => {
        el.formatId = el.categoriesId
        el.tournamentId = el.tournamentId?.length ? el.tournamentId.push(tournament._id) : [tournament]
        return el
      });

      const participantIds: any = await this.playerManagementRepository.participantBulkCreate(registerDto.participant);
      if (!participantIds) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('participant'));

      const newParticipantsDoc = await this.playerManagementRepository.getPaticipantByIds(participantIds);
      if(!newParticipantsDoc) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('participant'));

      FormatCategoryId.forEach((cId) => {
        const index = tournament.participantCategories.findIndex((el) => el.FormatId.toString() == cId);
        if (index > -1) {

       const fparticipantIds = newParticipantsDoc.filter(el => el.formatId.some(elcate => elcate == cId))
       .map((el:any) => el._id.toString());

          if (!Array.isArray(tournament.participantCategories[index].participant)) {
            tournament.participantCategories[index].participant = [];
          }
          const newParticipants = [{
            ids: fparticipantIds,
            selected: false,
            scheduled: false
          }]

          tournament.participantCategories[index].participant = [
            ...tournament.participantCategories[index].participant,
            ...newParticipants,
          ];

        }
      });

      const updateTournament = await this.playerManagementRepository.updatePaticipant(tournament._id, tournament.participantCategories);
      if (!updateTournament) throw new NotFoundException(MSG.ERROR.INVALID('Tournament'));

      return { message: MSG.COMMON.CREATE('Form') };
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  async getAll(): Promise<ArrayResponseDto<PlayerResponseDto>> {
    try {
      const catagory = await this.playerManagementRepository.getAll();
      if (!catagory) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Players'));
      return new ArrayResponseDto(
        MSG.COMMON.FETCH_ONE('Players'),
        plainToInstance(PlayerResponseDto, catagory),
      );
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  async getPaginated(
    listRequestDto: ListRequestDto
  ): Promise<PaginatedResponseDto<PlayerResponseDto>> {
    try {
      const result = await this.playerManagementRepository.getPaginated(listRequestDto);
      if (!result) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Players'));
      const dataList = plainToInstance(PlayerResponseDto, result.list);
      const metaData = getPaginationMetadata(
        result.count,
        listRequestDto.skip,
        listRequestDto.limit,
      );
      return new PaginatedResponseDto(MSG.COMMON.FETCH_ALL('Players'), dataList, metaData);
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }



  async bulkUpload(registerDto): Promise<StringResponseDto> {
    try {

      const { tournamentId, categoriesId, participant, fileNames } = registerDto;
      const tournament = await this.playerManagementRepository.findOne(tournamentId);
      if (!tournament) throw new NotFoundException(MSG.ERROR.INVALID('Tournament'));

      const categoryExists: any = await this.playerManagementRepository.CheckCategory(tournament.sportsCategoryId);
      if (!categoryExists) throw new NotFoundException(MSG.ERROR.INVALID('Category'));

      const FormatCategoryId = [...new Set(participant.flatMap((el)=> el.categoriesId))];

      const formatId = categoryExists?.playerFormats.map((el: any) => el._id.toString());
      if (!FormatCategoryId.every((el) => formatId?.includes(el)))
        throw new NotFoundException(MSG.ERROR.INVALID('Player Format'));

      const email = participant.map((el) => el.email);

      const participantDoc: any = await this.playerManagementRepository.participantFindByMail(email);

      let categoryNotExists: any = [];

      participant.forEach((participant)=> {
        participant.categoriesId.forEach((cId) => {
        const find = tournament.participantCategories.find((el) => el.FormatId.toString() == cId);
        if (!find) categoryNotExists.push(cId);
        if (find?.participant?.length && participantDoc.length) {
          const email = participantDoc.find((padoc)=> padoc.email== participant.email)
          if (email) {
            categoryNotExists.push(email);
          }
        }
      })
      })


      // if (categoryNotExists.length) throw new NotFoundException(MSG.ERROR.CONFLICT('participant Email'));

      registerDto.participant.map((el) => {
        el.formatId = el.categoriesId
        el.tournamentId = el.tournamentId?.length ? el.tournamentId.push(tournament._id) : [tournament]
        return el
      });

      const participantIds: any = await this.playerManagementRepository.participantBulkCreate(registerDto.participant);
      if (!participantIds) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('participant'));

      const newParticipantsDoc = await this.playerManagementRepository.getPaticipantByIds(participantIds);
      if(!newParticipantsDoc) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('participant'));

      FormatCategoryId.forEach((cId) => {
        const index = tournament.participantCategories.findIndex((el) => el.FormatId.toString() == cId);
        if (index > -1) {

       const fparticipantIds = newParticipantsDoc.filter(el => el.formatId.some(elcate => elcate == cId))
       .map((el:any) => el._id.toString());

          if (!Array.isArray(tournament.participantCategories[index].participant)) {
            tournament.participantCategories[index].participant = [];
          }
          const newParticipants = [{
            ids: fparticipantIds,
            selected: false,
            scheduled: false
          }]

          tournament.participantCategories[index].participant = [
            ...tournament.participantCategories[index].participant,
            ...newParticipants,
          ];

        }
      });

      const updateTournament = await this.playerManagementRepository.updatePaticipant(tournament._id, tournament.participantCategories);
      if (!updateTournament) throw new NotFoundException(MSG.ERROR.INVALID('Tournament'));

      return { message: MSG.COMMON.CREATE('Form') };
      return { message: MSG.COMMON.CREATE('Form') };
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }



  //  async UpdatePlayer(registerDto, files: Express.Multer.File[]): Promise<StringResponseDto> {
  //   try {
  //     const { _id } = registerDto;
  //     const tournament = await this.playerManagementRepository.findOne(tournamentId);
  //     if (!tournament) throw new NotFoundException(MSG.ERROR.INVALID('Tournament'));


  //   if(files.length){
  //     const rootPath = `uploads/participantFiles`
  //     const uploadedFiles = await this.fileUploadService.saveFilesLocally(rootPath, files, fileNames);
  //     participant.forEach((el, participantIndex) => {
  //         // Handle passport copy
  //         if (el.passportCopyName) {
  //           const file = uploadedFiles.find(f => f.name === el.passportCopyName);
  //           if (file) {
  //             el.passportCopy = file.url;
  //           } 
  //         }

  //         // Handle passport photo
  //         if (el.passportPhotoName) {
  //           const file = uploadedFiles.find(f => f.name === el.passportPhotoName);
  //           if (file) {
  //             el.passportPhoto = file.url;
  //           } 
  //         }

  //         // Handle signature
  //         if (el.signatureFileName) {
  //           const file = uploadedFiles.find(f => f.name === el.signatureFileName);
  //           if (file) {
  //             el.signatureFile = file.url;
  //           } 
  //         }

  //       });
  //       registerDto.participant = participant;
  //   }

  //   registerDto.participant.map((el)=> {
  //     el.tournamentId = el.tournamentId?.length ? el.tournamentId.push(tournament._id) : [tournament]
  //     return el
  //   });

  //   const participantIds: any = await this.playerManagementRepository.participantBulkCreate(registerDto.participant);
  //   if(!participantIds) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('participant'));

  //   categoriesId.forEach((cId)=>{
  //     const index = tournament.participantCategories.findIndex((el)=> el.FormatId.toString()==cId);
  //     if(index > -1){
  //      if (!Array.isArray(tournament.participantCategories[index].participant)) {
  //       tournament.participantCategories[index].participant = [];
  //     }
  //     const newParticipants = [{
  //     ids: participantIds,
  //     selected: false,
  //   }]

  //   tournament.participantCategories[index].participant = [
  //     ...tournament.participantCategories[index].participant,
  //     ...newParticipants,
  //   ];

  //   }
  // });

  //   const updateTournament = await this.playerManagementRepository.updatePaticipant(tournament._id, tournament.participantCategories);
  //   if (!updateTournament) throw new NotFoundException(MSG.ERROR.INVALID('Tournament'));

  //   return { message: MSG.COMMON.CREATE('Form') };
  //   } catch (error) {
  //     throw new HttpException(error.message, error.status);
  //   }
  // }

}
