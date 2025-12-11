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
} from 'src/common/dtos';
import { MSG } from 'src/common/constants';


import {
  TournamentResponseDto
} from '../dto';
import { RegisterRepository } from '../repository';
import { FileUploadService } from 'src/services';
import { getPaginationMetadata } from 'src/utils';

@Injectable()
export class RegisterService {
  constructor(
    private readonly registerRepository: RegisterRepository,
    private readonly fileUploadService : FileUploadService
  ) { }

  async register(registerDto, files: Express.Multer.File[]): Promise<StringResponseDto> {
    try {
      const { tournamentId, participant, fileNames } = registerDto;
      const tournament = await this.registerRepository.findOne(tournamentId);
      if (!tournament) throw new NotFoundException(MSG.ERROR.INVALID('Tournament'));

      const categoryExists: any = await this.registerRepository.CheckCategory(tournament.sportsCategoryId);
      if(!categoryExists) throw new NotFoundException(MSG.ERROR.INVALID('Category'));

      const categoriesId = [...new Set(participant.flatMap((pa)=> pa.categoriesId))]

      const allExist = categoryExists?.playerFormats?.filter(pl =>
        categoriesId.includes(pl._id.toString())
      );
      if(categoriesId.length != allExist.length)
        throw new NotFoundException(MSG.ERROR.INVALID('Player Format'));

      const email = participant.map((el)=> el.email);

      const participantDoc: any = await this.registerRepository.participantFindByMail(email);
      let newParticipantList: any = participantDoc.length ?  [] : registerDto.participant
      if(participantDoc.length){
        newParticipantList = registerDto.participant.filter(
          el => !participantDoc.some(padoc => padoc.email === el.email));
      }

     let categoryNotExists: any = [];
     allExist.forEach((cId)=>{
      const find = tournament.participantCategories.find((el)=> el.FormatId.toString()==cId._id.toString());
      if(!find) categoryNotExists.push(cId);
      if(find?.participant?.length && participantDoc.length){
        const participantIds = find?.participant.flatMap(p => p.ids.map(id => id.toString()));
      const email = participantDoc.every((el)=>  participantIds.includes(el._id.toString()))
      if(email) {
         const uniqueEmails = [...new Set(participantDoc.map(p => p.email))];
         categoryNotExists.push(uniqueEmails.join(', '));
      }
      }
     })

     if(categoryNotExists.length) throw new NotFoundException(MSG.ERROR.CONFLICT('participant Email'));

    if(files.length){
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

    // registerDto.participant.map((el)=> {
    //   el.tournamentId = el.tournamentId?.length ? el.tournamentId.push(tournament._id) : [tournament]
    //   return el
    // });
let participantIds: any = []
    if(newParticipantList.length){
    participantIds = await this.registerRepository.participantBulkCreate(newParticipantList);
    if(!participantIds) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('participant'));
    }

    let participantList = await this.registerRepository.participantFindByIds(participantIds);
    participantList = [ ...(participantList?.length ? participantList: []), ...participantDoc]
    let partIds: any = []
    participant.map((pa)=>{
      const newpa = participantList?.find((el: any)=>el.email==pa.email);
      if(newpa){
        pa._id = newpa._id;
        partIds.push(pa._id.toString())
      }
    });
    
    allExist.sort((a,b)=> b.memberCount - a.memberCount);
    allExist.forEach((cId)=>{
      const index = tournament.participantCategories.findIndex((el)=> el.FormatId.toString()==cId._id.toString());
      if(index > -1){
        const formatDetails = tournament.participantCategories[index]
        const ids = participant
        .filter(pa => pa.categoriesId.includes(formatDetails.FormatId.toString()))
        .map(pa => pa._id.toString());
       if (!Array.isArray(tournament.participantCategories[index].participant)) {
        tournament.participantCategories[index].participant = [];
      }
      let newParticipants: any = [];

if (cId.memberCount === 1) {
  const tournamentParticipantCate = tournament.participantCategories.filter(
  (cat, docindex) => docindex !== index
);
  const exists = tournamentParticipantCate.every(pac =>
  pac.participant.every(paid =>
    paid.ids.every(id => ids.includes(id))
  )
);
if(!exists){
  // Single-member entries
  newParticipants = ids.map(id => ({
    ids: ids,
    selected: false,
    scheduled: false,
  }));
}

} else {
  // Group into teams based on membercount
  if (ids.length == cId.memberCount) {
    newParticipants.push({ids: ids,
    selected: false,
    scheduled: false,})
  }
}
      
    //   const newParticipants = [{
    //   ids: participantIds,
    //   selected: false,
    //   scheduled: false
    // }]

    tournament.participantCategories[index].participant = [
      ...tournament.participantCategories[index].participant,
      ...newParticipants,
    ];

    }
  });

    const updateTournament = await this.registerRepository.updatePaticipant(tournament._id, tournament.participantCategories);
    if (!updateTournament) throw new NotFoundException(MSG.ERROR.INVALID('Tournament'));

    const updatePaticipant = await this.registerRepository.participantPushTourId(partIds, tournamentId)

    return { message: MSG.COMMON.CREATE('Form') };
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

    async registerv2(registerDto, files: Express.Multer.File[]): Promise<StringResponseDto> {
    try {
      const { tournamentId, participant, fileNames } = registerDto;

      const tournament = await this.registerRepository.findOne(tournamentId);
      if (!tournament) throw new NotFoundException(MSG.ERROR.INVALID('Tournament'));

      const categoryExists: any = await this.registerRepository.CheckCategory(tournament.sportsCategoryId);
      if(!categoryExists) throw new NotFoundException(MSG.ERROR.INVALID('Category'));

      
    return { message: MSG.COMMON.CREATE('Form') };
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }
}
