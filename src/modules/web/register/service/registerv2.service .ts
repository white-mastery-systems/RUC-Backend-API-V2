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
import {  } from '../repository';
import { FileUploadService } from 'src/services';
import { getPaginationMetadata } from 'src/utils';
import { Registerv2Repository } from '../repository/registerv2.repository';
import { Types } from 'mongoose';

@Injectable()
export class Registerv2Service {
  constructor(
    private readonly registerRepository: Registerv2Repository,
    private readonly fileUploadService : FileUploadService
  ) { }

    async registerv2(registerDto, files: Express.Multer.File[]): Promise<StringResponseDto> {
    try {
      const { tournamentId, participant, fileNames } = registerDto;

      const tournament: any = await this.registerRepository.findOne(tournamentId);
      if (!tournament) throw new NotFoundException(MSG.ERROR.INVALID('Tournament'));

      const categoryExists: any = await this.registerRepository.CheckCategory(tournament.sportsCategoryId);
      if(!categoryExists) throw new NotFoundException(MSG.ERROR.INVALID('Category'));

      const categoriesId = [...new Set(participant.flatMap((pa)=> pa.categoriesId))];

      const allExist = categoryExists?.playerFormats?.filter(pl =>
        categoriesId.includes(pl._id.toString())
      );
      if(categoriesId.length != allExist.length)
        throw new NotFoundException(MSG.ERROR.INVALID('Player Format'));

      const email = participant.map((el)=> el.email);

      const participantDoc: any = await this.registerRepository.participantFindByMail(email);
      const objectCategoryIds = categoriesId.map((id:any) => new Types.ObjectId(id));
      const participantCategories = await this.registerRepository.findTournamentParticipant(tournament.sportsId, tournament?._id.toString(), objectCategoryIds);
      if(!participantCategories) throw new NotFoundException(MSG.ERROR.INVALID('Player Format'));

      let categoryNotExists: any = [];
      allExist.forEach((cId)=>{
        const find = participantCategories.find((el)=> el.participantCategoryId.toString()==cId._id.toString());
        if(!find) categoryNotExists.push(cId);
        if(find?.participant?.length && participantDoc.length){
          const participantIds = find?.participant.flatMap(p => p.memberIds.map(id => id.toString()));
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

    // if(participantDoc.length){
//    const bulkOps = registerDto.participant.map((el) => {
//   const exists = participantDoc.find((padoc) => padoc.email === el.email);

//   const sports = categoriesId.map((cateId) => ({
//     participantCategoryId: cateId,
//     tournamentId: tournament._id,
//     sportId: tournament.sportsId,
//     passportCopy: el.passportCopy,
//     passportPhoto: el.passportPhoto,
//     signatureFile: el.signatureFile,
//     registered: true,
//   }));

//   el.sport = sports;

//   if (exists) {
//     // Update existing participant
//     return {
//       updateOne: {
//         filter: { _id: exists._id },
//         update: { $set: el },
//       },
//     };
//   } else {
//     // Create new participant
//     return {
//       insertOne: {
//         document: el,
//       },
//     };
//   }
// });
const bulkOps = registerDto.participant.map((el) => ({
  updateOne: {
    filter: { email: el.email.trim().toLowerCase() },
    update: {
      $set: {
        ...el,
        email: el.email.trim().toLowerCase(),
        sport: categoriesId
          // include only categories the participant belongs to
          .filter((cateId:any) => el.categoriesId.includes(cateId.toString()))
          .map((cateId) => ({
            participantCategoryId: cateId,
            tournamentId: tournament._id,
            sportId: tournament.sportsId,
            passportCopy: el.passportCopy,
            passportPhoto: el.passportPhoto,
            signatureFile: el.signatureFile,
            registered: true,
          })),
      },
    },
    upsert: true,
  },
}));
   const participantRes = await this.registerRepository.bulkUpdateParticipant(bulkOps);
   if(!participantRes) return participantRes
    // }
        let participantList = await this.registerRepository.participantFindByMail(email);
    participantList = [ ...(participantList?.length ? participantList: []), ...participantDoc]
    let partIds: any = []
    participant.map((pa)=>{
      const newpa = participantList?.find((el)=>el.email==pa.email);
      if(newpa){
        pa._id = newpa._id;
        partIds.push(pa._id.toString())
      }
    });
    let CategoryPaticipant: any = [];
    allExist.forEach((cId)=>{
      const index = participantCategories.findIndex((el)=> el.participantCategoryId.toString()==cId._id.toString());
      if(index > -1){
        const formatDetails = participantCategories[index];
        const ids = participant
        .filter(pa => pa.categoriesId.includes(formatDetails.participantCategoryId.toString()))
        .map(pa => pa._id);
        CategoryPaticipant.push({
          participantCategoryId: formatDetails.participantCategoryId,
          tournamentId: tournament._id,
          sportId: tournament.sportsId,
          memberIds: ids
        });
      }
    })
    const result = await this.registerRepository.updateTournamentParticipant(CategoryPaticipant);
    if(!result) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR("Player"))
      
      return { message: MSG.COMMON.CREATE('Form') };
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }
}
