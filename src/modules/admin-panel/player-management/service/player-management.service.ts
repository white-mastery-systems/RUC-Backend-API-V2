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
import { Types } from 'mongoose';

@Injectable()
export class PlayerManagementService {
  constructor(
    private readonly playerManagementRepository: PlayerManagementRepository,
    private readonly fileUploadService: FileUploadService
  ) { }

//   async register(registerDto, files: Express.Multer.File[]): Promise<StringResponseDto> {
//     try {
//       const { tournamentId, categoriesId, participant, fileNames } = registerDto;
//       const tournament = await this.playerManagementRepository.findOne(tournamentId);
//       if (!tournament) throw new NotFoundException(MSG.ERROR.INVALID('Tournament'));

//       const categoryExists: any = await this.playerManagementRepository.CheckCategory(tournament.sportsCategoryId);
//       if (!categoryExists) throw new NotFoundException(MSG.ERROR.INVALID('Category'));

//       const FormatCategoryId = [...new Set(participant.flatMap((el)=> el.categoriesId))];

//       const formatId = categoryExists?.playerFormats.map((el: any) => el._id.toString());
//       if (!FormatCategoryId.every((el) => formatId?.includes(el)))
//         throw new NotFoundException(MSG.ERROR.INVALID('Player Format'));

// const emailList = participant.map(el => el.email);
// const mobileList = participant.map(el => el.mobile);
// const whatsappList = participant.map(el => el.whatsapp);

// const participantDoc:any = await this.playerManagementRepository.participantFindByMail({
//   emailList,
//   mobileList,
//   whatsappList
// });

//       const participantList =  participantDoc.flatMap(el => el.participantList);

//       let categoryNotExists: any = [];

//       participant.forEach((participant)=> {
//         participant.categoriesId.forEach((cId) => {
//         const find = tournament.participantCategories.find((el) => el.FormatId.toString() == cId);
//         if (!find) categoryNotExists.push(cId);
//         if (find?.participant?.length && participantList.length) {
//           const email = participantList.find((padoc)=> padoc.email== participant.email)
//           if (email) {
//             categoryNotExists.push(email);
//           }
//         }
//       })
//       })

      
//       // categoriesId.forEach((cId) => {
//       //   const find = tournament.participantCategories.find((el) => el.FormatId.toString() == cId);
//       //   if (!find) categoryNotExists.push(cId);
//       //   if (find?.participant?.length && participantDoc.length) {
//       //     const participantIds = find?.participant.flatMap(p => p.ids.map(i => i.toString())) ?? [];
//       //     const email = participantDoc.every((el) => participantIds.includes(el._id.toString()))
//       //     if (email) {
//       //       const uniqueEmails = [...new Set(participantDoc.map(p => p.email))];
//       //       categoryNotExists.push(uniqueEmails.join(', '));
//       //     }
//       //   }
//       // })

//       if (categoryNotExists.length) throw new NotFoundException(MSG.ERROR.CONFLICT('participant Email'));

//       if (files.length) {
//         const rootPath = `uploads/participantFiles`
//         const uploadedFiles = await this.fileUploadService.saveFilesLocally(rootPath, files, fileNames);
//         participant.forEach((el, participantIndex) => {
//           // Handle passport copy
//           if (el.passportCopyName) {
//             const file = uploadedFiles.find(f => f.name === el.passportCopyName);
//             if (file) {
//               el.passportCopy = file.url;
//             }
//           }

//           // Handle passport photo
//           if (el.passportPhotoName) {
//             const file = uploadedFiles.find(f => f.name === el.passportPhotoName);
//             if (file) {
//               el.passportPhoto = file.url;
//             }
//           }

//           // Handle signature
//           if (el.signatureFileName) {
//             const file = uploadedFiles.find(f => f.name === el.signatureFileName);
//             if (file) {
//               el.signatureFile = file.url;
//             }
//           }

//         });
//         registerDto.participant = participant;
//       }

//       // registerDto.participant.map((el) => {
//       //   el.formatId = el.categoriesId
//       //   el.tournamentId = el.tournamentId?.length ? el.tournamentId.push(tournament._id) : [tournament]
//       //   return el
//       // });

//       registerDto.tournamentId = tournament._id;

//       const participantIds: any = await this.playerManagementRepository.participantListCreate(registerDto);
//       if (!participantIds) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('participant'));

//       const newParticipantsDoc = participantIds.participantList;

//       FormatCategoryId.forEach((cId) => {
//         const index = tournament.participantCategoryId.findIndex((el) => el.toString() == cId);
//         if (index > -1) {

//        const fparticipantIds = newParticipantsDoc.filter(el => el.categoriesId.some(elcate => elcate == cId))
//        .map((el:any) => el._id.toString());

//           if (!Array.isArray(tournament.participantCategoryId[index].participant)) {
//             tournament.participantCategoryId[index].participant = [];
//           }
//           const newParticipants = [{
//             ids: fparticipantIds,
//             selected: false,
//             scheduled: false
//           }]

//           tournament.participantCategories[index].participant = [
//             ...tournament.participantCategories[index].participant,
//             ...newParticipants,
//           ];

//         }
//       });

//       const updateTournament = await this.playerManagementRepository.updatePaticipant(tournament._id, tournament.participantCategories);
//       if (!updateTournament) throw new NotFoundException(MSG.ERROR.INVALID('Tournament'));

//       return { message: MSG.COMMON.CREATE('Form') };
//     } catch (error) {
//       throw new HttpException(error.message, error.status);
//     }
//   }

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

      const emailList = participant.map(el => el.email);
      const mobileList = participant.map(el => el.mobile);
      const whatsappList = participant.map(el => el.whatsapp);

      const participantDoc:any = await this.playerManagementRepository.participantFindByMail({
        emailList,
        mobileList,
        whatsappList
      });

      const participantList =  participantDoc.flatMap(el => el.participantList);

      let categoryNotExists: any = [];

      const tournamentParticipant: any = await this.playerManagementRepository.gettournamentParticipant(tournament._id);

      if(!tournamentParticipant) throw new NotFoundException(MSG.ERROR.INVALID('Player Format'));

participant.forEach((p) => {
  p.categoriesId.forEach((cId) => {

    // 1. Find category in tournament
    const category = tournamentParticipant.find(
      (el) => el.participantCategoryId.toString() === cId
    );

    if (!category) {
      categoryNotExists.push(cId);
      return;
    }

    // 2. Check duplicate by email/mobile/whatsapp
    const duplicate = participantList.find((padoc) =>
      padoc.email === p.email &&
      padoc.mobile === p.mobile &&
      padoc.whatsapp === p.whatsapp
    );

    // 3. Category has participants + duplicate found
    if (category.participant?.length && duplicate) {
      categoryNotExists.push(cId); // push only categoryId
    }

  });
});



      if (categoryNotExists.length) throw new NotFoundException(MSG.ERROR.CONFLICT('participant Email'));

      if (files.length) {
  const rootPath = `uploads/participantFiles`;

  registerDto.participant = await this. processParticipantUploads(
    rootPath,
    files,
    fileNames,
    participant
  );
}

        // registerDto.participant.map((el) => {
      //   el.formatId = el.categoriesId
      //   el.tournamentId = el.tournamentId?.length ? el.tournamentId.push(tournament._id) : [tournament]
      //   return el
      // });

      registerDto.tournamentId = tournament._id;
      registerDto.participantList = registerDto.participant

      const participantIds: any = await this.playerManagementRepository.participantListCreate(registerDto);
      if (!participantIds) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('participant'));

      let newParticipantsDoc = participantIds.participantList;

newParticipantsDoc = [ ...(newParticipantsDoc?.length ? newParticipantsDoc: []), ...participantList]
    let partIds: any = []
    participant.map((pa)=>{
      const newpa = newParticipantsDoc?.find((el)=>el.email==pa.email && el.mobile === pa.mobile &&
      el.whatsapp === pa.whatsapp);
      if(newpa){
        pa._id = newpa._id;
        partIds.push(pa._id.toString())
      }
    });
    let CategoryPaticipant: any = [];
    categoryExists?.playerFormats.forEach((cId)=>{
      const index = tournamentParticipant.findIndex((el)=> el.participantCategoryId.toString()==cId._id.toString());
      if(index > -1){
        const formatDetails = tournamentParticipant[index];
        const ids = participant
        .filter(pa => pa.categoriesId.includes(formatDetails.participantCategoryId.toString()))
        .map(pa => pa._id);
        if (!Array.isArray(tournamentParticipant[index].participant)) {
        tournamentParticipant[index].participant = [];
      }
      let newParticipants: any = [];
if (cId.type === 'Singles' ) {
  const tournamentParticipantCate = tournamentParticipant.filter(
  (cat, docindex) => docindex !== index
);
  const exists = tournamentParticipantCate.length ?  tournamentParticipantCate.every(pac =>
  pac.participant.every(paid =>
    paid.memberIds.every(id => ids.includes(id))
  ) 
): false
if(!exists){
  // Single-member entries
  newParticipants = ids.map(id => ({
    memberIds: [id],
    selected: false,
    scheduled: false,
  }));
}

} else {
  // Group into teams based on membercount
  if (ids.length == cId.memberCount) {
    newParticipants.push({memberIds: ids,
    selected: false,
    scheduled: false,})
  }
}
   
         tournamentParticipant[index].participant = [
      ...tournamentParticipant[index].participant,
      ...newParticipants,
    ];
      }
    })
    const result = await this.playerManagementRepository.updateTournamentParticipant(tournamentParticipant);
    if(!result) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR("Player"))

      return { message: MSG.COMMON.CREATE('Form') };
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  async updateRegistration(registerDto, files: Express.Multer.File[]) {
  try {
    const { tournamentId, participant, fileNames, _id } = registerDto;

          const tournament = await this.playerManagementRepository.findOne(tournamentId);
      if (!tournament) throw new NotFoundException(MSG.ERROR.INVALID('Tournament'));

      const categoryExists: any = await this.playerManagementRepository.CheckCategory(tournament.sportsCategoryId);
      if (!categoryExists) throw new NotFoundException(MSG.ERROR.INVALID('Category'));

      const FormatCategoryId = [...new Set(participant.flatMap((el)=> el.categoriesId))];

      const formatId = categoryExists?.playerFormats.map((el: any) => el._id.toString());
      if (!FormatCategoryId.every((el) => formatId?.includes(el)))
        throw new NotFoundException(MSG.ERROR.INVALID('Player Format'));


      const participantDoc:any = await this.playerManagementRepository.participantFindById(_id);
      if(!participantDoc) throw new NotFoundException(MSG.ERROR.INVALID('participant'));

      const oldParticipant = participantDoc.participantList;

    // STEP 1: Split NEW vs EXISTING PARTICIPANT
    const newParticipants = participant.filter(p => !p._id);
    const existingParticipants = participant.filter(p => p._id);
    // REMOVED
  const removedParticipants = oldParticipant
  .filter(old =>
    !participant.some(p => p._id?.toString() === old._id.toString())
  )
  .map(old => ({
    ...old,
    remove: true
  }));

    const emailList = newParticipants.map(el => el.email);
      const mobileList = newParticipants.map(el => el.mobile);
      const whatsappList = newParticipants.map(el => el.whatsapp);

      const newparticipantDoc:any = await this.playerManagementRepository.participantFindByMail({
        emailList,
        mobileList,
        whatsappList
      });

    const tournamentParticipant: any = await this.playerManagementRepository.gettournamentParticipant(tournament._id);

      if(!tournamentParticipant) throw new NotFoundException(MSG.ERROR.INVALID('Player Format'));

      const participantList =  newparticipantDoc.flatMap(el => el.participantList);
      let categoryNotExists: any = [];
      participant.forEach((p) => {
  p.categoriesId.forEach((cId) => {

    // 1. Find category in tournament
    const category = tournamentParticipant.find(
      (el) => el.participantCategoryId.toString() === cId
    );

    if (!category) {
      categoryNotExists.push(cId);
      return;
    }

    // 2. Check duplicate by email/mobile/whatsapp
    const duplicate = participantList.find((padoc) =>
      padoc.email === p.email &&
      padoc.mobile === p.mobile &&
      padoc.whatsapp === p.whatsapp
    );

    // 3. Category has participants + duplicate found
    if (category.participant?.length && duplicate) {
      categoryNotExists.push(cId); // push only categoryId
    }

  });
});
 if (categoryNotExists.length) throw new NotFoundException(MSG.ERROR.CONFLICT('participant Email'));

    // STEP 2: Upload Files
    if (files.length) {
      const rootPath = `uploads/participantFiles`;
      registerDto.participant = await this.processParticipantUploads(
        rootPath,
        files,
        fileNames,
        participant
      );
    }

      registerDto.tournamentId = tournament._id;
      registerDto.participantList = registerDto.participant

      const finalUpdateParticipantList = await this.playerManagementRepository.UpdateOneparticipant(_id, registerDto.participantList);
      if(!finalUpdateParticipantList) throw new NotFoundException(MSG.ERROR.INVALID('participant'));



            let newParticipantsDoc: any = finalUpdateParticipantList.participantList;

newParticipantsDoc = [ ...(newParticipantsDoc?.length ? newParticipantsDoc: []), ...removedParticipants]
    let CategoryPaticipant: any = [];
    categoryExists?.playerFormats.forEach((cId) => {
  const index = tournamentParticipant.findIndex(
    (el) => el.participantCategoryId.toString() === cId._id.toString()
  );
  if (index === -1) return;

  const category = tournamentParticipant[index];
  const categoryId = category.participantCategoryId.toString();

  const participantsForCategory = newParticipantsDoc
    .filter(p => p.categoriesId.includes(categoryId))
    .map(p => ({
      id: p._id.toString(),
      remove: p.remove ?? false
    }));

  // ============================================
  // IF: SINGLES FORMAT
  // ============================================
  if (cId.type === "Singles") {

    participantsForCategory
  .filter(p => p.remove)
  .forEach(p => {
    category.participant = category.participant.filter(entry =>
      !entry.memberIds.map(id => id.toString()).includes(p.id)
    );
  });

// ADD
participantsForCategory
  .filter(p => !p.remove)
  .forEach(p => {
    const exists = category.participant.some(entry =>
      entry.memberIds.map(id => id.toString()).includes(p.id)
    );

    if (!exists) {
      category.participant.push({
        memberIds: [new Types.ObjectId(p.id)], // always store as ObjectId
        selected: false,
        scheduled: false
      });
    }
  });

  }

  // ============================================
  // ELSE: TEAM FORMAT
  // ============================================
  else {

    const ids = participantsForCategory.map(p => p.id); // array of string ids

const index = category.participant.findIndex(entry => 
  entry.memberIds
    .map(id => id.toString())     // convert ObjectId → string
    .some(memberId => ids.includes(memberId)) // match ANY id
);

    const activeMembers = participantsForCategory
      .filter(p => !p.remove)
      .map(p => p.id);

    const removedMembers = participantsForCategory
      .filter(p => p.remove)
      .map(p => p.id);

    // REMOVE team if any member removed
    // if (removedMembers.length) {
    //   category.participant = category.participant.filter(team =>
    //     !team.memberIds.some(id => removedMembers.includes(id))
    //   );
    // }

    // ADD team if:
    // - enough members
    // - no removed
    // - not already present
    if (activeMembers.length === cId.memberCount) {
      category.participant[index].memberIds = activeMembers.map((id)=> new Types.ObjectId(id))
      // const exists = category.participant.some(team =>
      //   team.memberIds.length === cId.memberCount &&
      //   team.memberIds.every(id => activeMembers.includes(id))
      // );

      // if (!exists) {
      //   category.participant.push({
      //     memberIds: activeMembers,
      //     selected: false,
      //     scheduled: false
      //   });
      // }
    }
  }
      CategoryPaticipant.push(category) 
});
    
    const result = await this.playerManagementRepository.updateTournamentParticipant(CategoryPaticipant);
    if(!result) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR("Player"))

    return { message: MSG.COMMON.UPDATE("Registration") };

  } catch (err) {
    throw new HttpException(err.message, err.status);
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

      // const { tournamentId, categoriesId, participant, fileNames } = registerDto;
      // const tournament = await this.playerManagementRepository.findOne(tournamentId);
      // if (!tournament) throw new NotFoundException(MSG.ERROR.INVALID('Tournament'));

      // const categoryExists: any = await this.playerManagementRepository.CheckCategory(tournament.sportsCategoryId);
      // if (!categoryExists) throw new NotFoundException(MSG.ERROR.INVALID('Category'));

      // const FormatCategoryId = [...new Set(participant.flatMap((el)=> el.categoriesId))];

      // const formatId = categoryExists?.playerFormats.map((el: any) => el._id.toString());
      // if (!FormatCategoryId.every((el) => formatId?.includes(el)))
      //   throw new NotFoundException(MSG.ERROR.INVALID('Player Format'));

      // const email = participant.map((el) => el.email);

      // const participantDoc: any = await this.playerManagementRepository.participantFindByMail(email);

      // let categoryNotExists: any = [];

      // participant.forEach((participant)=> {
      //   participant.categoriesId.forEach((cId) => {
      //   const find = tournament.participantCategories.find((el) => el.FormatId.toString() == cId);
      //   if (!find) categoryNotExists.push(cId);
      //   if (find?.participant?.length && participantDoc.length) {
      //     const email = participantDoc.find((padoc)=> padoc.email== participant.email)
      //     if (email) {
      //       categoryNotExists.push(email);
      //     }
      //   }
      // })
      // })


      // // if (categoryNotExists.length) throw new NotFoundException(MSG.ERROR.CONFLICT('participant Email'));

      // registerDto.participant.map((el) => {
      //   el.formatId = el.categoriesId
      //   el.tournamentId = el.tournamentId?.length ? el.tournamentId.push(tournament._id) : [tournament]
      //   return el
      // });

      // const participantIds: any = await this.playerManagementRepository.participantListCreate(registerDto);
      // if (!participantIds) throw new InternalServerErrorException(MSG.ERROR.CREATION_ERROR('participant'));

      // const newParticipantsDoc = participantIds.participantList;

      // FormatCategoryId.forEach((cId) => {
      //   const index = tournament.participantCategories.findIndex((el) => el.FormatId.toString() == cId);
      //   if (index > -1) {

      //  const fparticipantIds = newParticipantsDoc.filter(el => el.categoriesId.some(elcate => elcate == cId))
      //  .map((el:any) => el._id.toString());

      //     if (!Array.isArray(tournament.participantCategories[index].participant)) {
      //       tournament.participantCategories[index].participant = [];
      //     }
      //     const newParticipants = [{
      //       ids: fparticipantIds,
      //       selected: false,
      //       scheduled: false
      //     }]

      //     tournament.participantCategories[index].participant = [
      //       ...tournament.participantCategories[index].participant,
      //       ...newParticipants,
      //     ];

      //   }
      // });

      // const updateTournament = await this.playerManagementRepository.updatePaticipant(tournament._id, tournament.participantCategories);
      // if (!updateTournament) throw new NotFoundException(MSG.ERROR.INVALID('Tournament'));

      // return { message: MSG.COMMON.CREATE('Form') };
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

  private async processParticipantUploads(
  rootPath: string,
  files: Express.Multer.File[],
  fileNames: string[],
  participant: any[]
): Promise<any[]> {

  // 1. Create map: filename → file
  const fileMap = new Map<string, Express.Multer.File>();
  fileNames.forEach((name, idx) => {
    if (files[idx]) fileMap.set(name, files[idx]);
  });

  // 2. Collect files to upload
  const passportCopyFiles: Express.Multer.File[] = [];
  const passportCopyNames: string[] = [];

  const passportPhotoFiles: Express.Multer.File[] = [];
  const passportPhotoNames: string[] = [];

  const signatureFiles: Express.Multer.File[] = [];
  const signatureNames: string[] = [];

  participant.forEach((p, index) => {
    // passport copy
    if (p.passportCopyName && fileMap.has(p.passportCopyName)) {
      passportCopyFiles.push(fileMap.get(p.passportCopyName)!);
      passportCopyNames.push(`passportCopy_${index + 1}`);
    }

    // passport photo
    if (p.passportPhotoName && fileMap.has(p.passportPhotoName)) {
      passportPhotoFiles.push(fileMap.get(p.passportPhotoName)!);
      passportPhotoNames.push(`passportPhoto_${index + 1}`);
    }

    // signature
    if (p.signatureFileName && fileMap.has(p.signatureFileName)) {
      signatureFiles.push(fileMap.get(p.signatureFileName)!);
      signatureNames.push(`signature_${index + 1}`);
    }
  });

  // 3. Upload in parallel
  const [passportCopyList, passportPhotoList, signatureList] = await Promise.all([
    passportCopyFiles.length
      ? this.fileUploadService.saveFilesLocally(rootPath, passportCopyFiles, passportCopyNames)
      : Promise.resolve([]),

    passportPhotoFiles.length
      ? this.fileUploadService.saveFilesLocally(rootPath, passportPhotoFiles, passportPhotoNames)
      : Promise.resolve([]),

    signatureFiles.length
      ? this.fileUploadService.saveFilesLocally(rootPath, signatureFiles, signatureNames)
      : Promise.resolve([])
  ]);

  // 4. Map uploaded URLs back
  let pcIdx = 0, ppIdx = 0, sgIdx = 0;

  participant.forEach((p) => {
    // passport copy
    if (p.passportCopyName && fileMap.has(p.passportCopyName)) {
      if (passportCopyList[pcIdx]) {
        p.passportCopy = passportCopyList[pcIdx].url;
        pcIdx++;
      }
    }

    // passport photo
    if (p.passportPhotoName && fileMap.has(p.passportPhotoName)) {
      if (passportPhotoList[ppIdx]) {
        p.passportPhoto = passportPhotoList[ppIdx].url;
        ppIdx++;
      }
    }

    // signature
    if (p.signatureFileName && fileMap.has(p.signatureFileName)) {
      if (signatureList[sgIdx]) {
        p.signatureFile = signatureList[sgIdx].url;
        sgIdx++;
      }
    }
  });

  return participant;
}

}
