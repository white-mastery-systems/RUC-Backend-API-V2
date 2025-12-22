import {
  Injectable,
  HttpException,
  NotFoundException,
  InternalServerErrorException
} from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import {
  ObjectResponseDto,
  ArrayResponseDto,
  PaginatedResponseDto,
} from 'src/common/dtos';
import { MSG } from 'src/common/constants';


import {
  EventsResponseDto,
  ListRequestDto,
  sportLayoutResponseDto
} from '../dto';
import { EventLayoutRepository } from '../repository';
import { getPaginationMetadata } from 'src/utils';

@Injectable()
export class EventLayoutService {
  constructor(
    private readonly layoutRepository:EventLayoutRepository,
  ) { }


  async findHomeLayout(): Promise<ObjectResponseDto<any>> {
    try {
      const homeLayout = await this.layoutRepository.findHomeLayout();
      if (!homeLayout?.length) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Layout'));
      return new ObjectResponseDto(
        MSG.COMMON.FETCH_ONE('Layout'),
        plainToInstance(sportLayoutResponseDto, homeLayout[0]),
      );
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  async findOne(slugName: string): Promise<ObjectResponseDto<sportLayoutResponseDto>> {
    try {
      const catagory = await this.layoutRepository.findLayout(slugName);
      if (!catagory?.length) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Layout'));
      return new ObjectResponseDto(
        MSG.COMMON.FETCH_ONE('Layout'),
        plainToInstance(sportLayoutResponseDto, catagory[0]),
      );
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

    async findOneLayout(id: string): Promise<ObjectResponseDto<sportLayoutResponseDto>> {
    try {
      const catagory = await this.layoutRepository.findLayoutById(id);
      if (!catagory?.length) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Layout'));
      return new ObjectResponseDto(
        MSG.COMMON.FETCH_ONE('Layout'),
        plainToInstance(sportLayoutResponseDto, catagory[0]),
      );
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  async getPlayerList(slugName: string): Promise<ObjectResponseDto<sportLayoutResponseDto>> {
    try {
      const catagory = await this.layoutRepository.findLayout(slugName);
      if (!catagory?.length) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Layout'));

      const details:any = catagory[0]

      const sportsCategory = await this.layoutRepository.findOneSportsCategory(details.tournamentDetails.sportsCategoryId);
      if(!sportsCategory) throw new InternalServerErrorException(MSG.ERROR.INVALID('sports Category'));
  
      const participantIds = [ ...new Set(
        details.tournamentDetails.participantCategories.flatMap((paca) =>
          paca.participant.filter((el) => el.selected && el.scheduled)
          .flatMap((el) => el.ids.map((i) => i.toString())),
      ))];

      const playerList = await this.layoutRepository.participantFindByIds(participantIds);
      if(!playerList) throw new InternalServerErrorException(MSG.ERROR.INVALID('Player'))


    const updatedCategories = details.tournamentDetails.participantCategories.map((paca) => {
    const padoc = sportsCategory.playerFormats?.find((el: any)=> el._id.toString()==paca.FormatId)
    paca.formatName = padoc?.formatName
  return {
    ...paca,
    participant: paca.participant.map((participantEl) => {
      if (participantEl.selected && participantEl.scheduled) {
        // attach matching player objects
        const doc = playerList.filter((pl: any) =>
          participantEl.ids.some((id: any) => id.toString() === pl._id.toString())
        );
        return { ...participantEl, details: doc };
      }
       // leave others unchanged
    }),
  };
});

      return new ObjectResponseDto(
        MSG.COMMON.FETCH_ONE('Layout'),
        updatedCategories,
      );
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

   async getPaginated(
          listRequestDto: ListRequestDto
        ): Promise<PaginatedResponseDto<EventsResponseDto>> {
          try {
            const result = await this.layoutRepository.getPaginated(listRequestDto);
            if (!result) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Events'));
            const dataList = plainToInstance(EventsResponseDto, result.list);
            const metaData = getPaginationMetadata(
              result.count,
              listRequestDto.skip,
              listRequestDto.limit,
            );
            return new PaginatedResponseDto(MSG.COMMON.FETCH_ALL('Events'), dataList, metaData);
          } catch (error) {
            throw new HttpException(error.message, error.status);
          }
        }

//   async matchDetails(id: string): Promise<ObjectResponseDto<TournamentResponseDto>> {
//     try {
//       const catagory = await this.layoutRepository.findOne(id);
//       if (!catagory) throw new NotFoundException(MSG.ERROR.NOT_FOUND('Tournament '));
//       return new ObjectResponseDto(
//         MSG.COMMON.FETCH_ONE('Tournament '),
//         plainToInstance(TournamentResponseDto, catagory),
//       );
//     } catch (error) {
//       throw new HttpException(error.message, error.status);
//     }
//   }

//   async getLiveTournamentDetails(id): Promise<ArrayResponseDto<any>> {
//       try {
//         const tournament: any = await this.layoutRepository.findOne(id);
//         if(!tournament) throw new InternalServerErrorException(MSG.ERROR.INVALID('Tournament'));
  
//         // const matchList = await this.layoutRepository.findManyMatch([id]);
//         // if(!matchList) throw new InternalServerErrorException(MSG.ERROR.INVALID('Match List'));
  
//         // const sportsCategory = await this.layoutRepository.findOneSportsCategory(tournament.sportsCategoryId);
//         // if(!sportsCategory) throw new InternalServerErrorException(MSG.ERROR.INVALID('sports Category'));

//             const [matchList, sportsCategory, liveMatch] = await Promise.all([
//       this.layoutRepository.findManyMatch([id]),
//       this.layoutRepository.findOneSportsCategory(tournament.sportsCategoryId),
//       this.layoutRepository.findLiveMatchByTournamentId(id),
//     ]);

//     if (!matchList?.length) throw new InternalServerErrorException(MSG.ERROR.INVALID('Match List'));
//     if (!sportsCategory) throw new InternalServerErrorException(MSG.ERROR.INVALID('Sports Category'));
  
//           const participantIds = [ ...new Set(
//             tournament.participantCategories.flatMap((paca) =>
//               paca.participant.filter((el) => el.selected)
//           .flatMap((el) => el.ids.map((i) => i.toString())),
//         ))];
//         const playerList = await this.layoutRepository.participantFindByIds(participantIds);
//         if(!playerList) throw new InternalServerErrorException(MSG.ERROR.INVALID('Player'))
  
//        const roundList: any = matchList.flatMap((ma) =>
//     ma.rounds.flatMap((ro) =>
//       ro.matches.map((match) => ({
//         ...match,
//         matchRoundNumber: ro.roundNumber,
//         playerFormatId: ma.playerFormatId,
//         tournamentId: ma.tournamentId,
//       }))
//     )
//   );
//         if(!roundList) throw new InternalServerErrorException(MSG.ERROR.INVALID('Match List'));
  
//         //  const liveMatch = await this.layoutRepository.findLiveMatchByTournamentId(id);
        
//         roundList.forEach((roel)=>{
//           const cateDetails = tournament.participantCategories.find((tpcate)=> tpcate.FormatId===roel.playerFormatId );
//           if(cateDetails){
//             roel.playerFormatName = sportsCategory.playerFormats?.find((el:any)=> el._id==roel.playerFormatId)?.formatName ?? ''
//             if(roel.participant1){
//             const participant = cateDetails.participant.find((el)=> el._id.toString()==roel.participant1);
//             const participantDoc = playerList.filter((pl: any) =>participant.ids.some((id) => id.toString() === pl._id.toString()));
//             roel.participant1Name = participantDoc.map((el)=> el.firstName+ " "+el.middleName+" "+el.lastName).join('/')
//             roel.p1list = roel.p1Details.playerId.map((el)=>{
//               const onePlayer = participantDoc.find((pl:any)=> el==pl._id.toString())
//               if(onePlayer)
//                  return { id: el, name: onePlayer.firstName+ " "+onePlayer.middleName+" "+onePlayer.lastName, passportPhoto: onePlayer.passportPhoto,gender: onePlayer.gender }
//             })
//           }
//           if(roel.participant2){
//             const participant = cateDetails.participant.find((el)=> el._id.toString()==roel.participant2);
//             const participantDoc = playerList.filter((pl: any) =>participant.ids.some((id) => id.toString() === pl._id.toString()));
//             roel.participant2Name = participantDoc.map((el)=> el.firstName+ " "+el.middleName+" "+el.lastName).join('/')
//             roel.p2list = roel.p2Details.playerId.map((el)=>{
//               const onePlayer = participantDoc.find((pl:any)=> el==pl._id.toString())
//               if(onePlayer)
//                  return { id: el, name: onePlayer.firstName+ " "+onePlayer.middleName+" "+onePlayer.lastName, passportPhoto: onePlayer.passportPhoto,gender: onePlayer.gender }
//             })
//           }
//             const details = liveMatch?.find((live)=> (live.roundId == roel._id.toString()));
//             roel.liveData = details ?? {};
//           }
//         })
  
        
//         return new ArrayResponseDto(MSG.COMMON.FETCH_ALL('Tournament'), roundList);
  
//       } catch (error) {
//         throw new HttpException(error.message, error.status);
//       }
//     }


//       async getLiveTournamentPlayerList(id): Promise<ArrayResponseDto<any>> {
//       try {
//         const tournament: any = await this.layoutRepository.findOne(id);
//         if(!tournament) throw new InternalServerErrorException(MSG.ERROR.INVALID('Tournament'));
  
//         const matchList = await this.layoutRepository.findManyMatch([id]);
//         if(!matchList) throw new InternalServerErrorException(MSG.ERROR.INVALID('Match List'));
  
//         const sportsCategory = await this.layoutRepository.findOneSportsCategory(tournament.sportsCategoryId);
//         if(!sportsCategory) throw new InternalServerErrorException(MSG.ERROR.INVALID('sports Category'));
  
//           const participantIds = [ ...new Set(
//             tournament.participantCategories.flatMap((paca) =>
//               paca.participant.filter((el) => el.selected && el.scheduled)
//           .flatMap((el) => el.ids.map((i) => i.toString())),
//         ))];
//         const playerList = await this.layoutRepository.participantFindByIds(participantIds);
//         if(!playerList) throw new InternalServerErrorException(MSG.ERROR.INVALID('Player'))

//         //  const list =  tournament.participantCategories.map((paca) =>
//         //       paca.participant.map((participantel) => participantel.selected && participantel.scheduled)
//         //   .map((el) => {
//         //     const doc= playerList.filter((pl: any)=> el.ids.some((id)=> id==pl._id.toString())  )
//         //     el.details = doc
//         //   }),
//         // )

//         const updatedCategories = tournament.participantCategories.map((paca) => {
//           const padoc = sportsCategory.playerFormats?.find((el: any)=> el._id.toString()==paca.FormatId)
//           paca.formatName = padoc?.formatName
//   return {
//     ...paca,
//     participant: paca.participant.map((participantEl) => {
//       if (participantEl.selected && participantEl.scheduled) {
//         // attach matching player objects
//         const doc = playerList.filter((pl: any) =>
//           participantEl.ids.some((id: any) => id.toString() === pl._id.toString())
//         );
//         return { ...participantEl, details: doc };
//       }
//       return participantEl; // leave others unchanged
//     }),
//   };
// });
        
//         return new ArrayResponseDto(MSG.COMMON.FETCH_ALL('Tournament'), updatedCategories);
  
//       } catch (error) {
//         throw new HttpException(error.message, error.status);
//       }
//     }


//     async getLiveMatchDetails(): Promise<ObjectResponseDto<any>> {
//     try {
//       const liveMatchList:any = await this.layoutRepository.findLiveMatch();
//       if (!liveMatchList?.length)  return new ObjectResponseDto(
//         MSG.COMMON.FETCH_ONE('live Match '),
//         plainToInstance(TournamentResponseDto, []),
//       );

//       // let uniquePlayerIds: any = [ ...new Set(liveMatchList.flatMap((m: any) => [ m.participant1?.playerId,m.participant2?.playerId]))];
//       let uniquePlayerIds: any = [
//   ...new Set(
//     liveMatchList.flatMap((m: any) => [
//       ...(m.participant1?.playerId || []),
//       ...(m.participant2?.playerId || []),
//     ])
//   ),
// ];

//       uniquePlayerIds = uniquePlayerIds.filter(Boolean);
//       const playerList = await this.layoutRepository.participantFindByIds(uniquePlayerIds);

//       if(!playerList?.length) return new ObjectResponseDto(
//         MSG.COMMON.FETCH_ONE('player Match '),
//         plainToInstance(TournamentResponseDto, []),
//       );

//       const tournamentList:any = await this.layoutRepository.getAll();
//       if (!tournamentList?.length)  return new ObjectResponseDto(
//         MSG.COMMON.FETCH_ONE('tournament Match '),
//         plainToInstance(TournamentResponseDto, []),
//       );
//       const spcaIds = [...new Set(tournamentList.map((el)=>el.sportsCategoryId.toString()))]
//       const spcaList:any = await this.layoutRepository.findManySportsCategory(spcaIds);
//       if (!spcaList?.length)  return new ObjectResponseDto(
//         MSG.COMMON.FETCH_ONE('sp Match '),
//         plainToInstance(TournamentResponseDto, []),
//       );

//       const formatList = spcaList.flatMap((el)=> el.playerFormats)

//       const matchIds = [... new Set(liveMatchList.map((el)=>el.matchId.toString()))]
//       const tourId = [... new Set(tournamentList.map((el)=>el._id.toString()))];
//       const matchList = await this.layoutRepository.findManyMatch(tourId);

// const roundList = matchList?.flatMap(ma =>
//   ma.rounds.flatMap(ro =>
//     ro.matches.map(match => ({
//       ...match,
//       roundNumber: ro.roundNumber // use ro.roundNumber if exists, else ma.roundNumber
//     }))
//   )
// ) ?? []; 
//       const data: any = []
//       liveMatchList.forEach((lima)=>{
//         lima.formatName = formatList.find((el)=>el._id.toString()==lima.playerFormatId.toString());
//         const round = roundList?.find((el:any)=> el._id.toString()==lima.roundId);
//         const tournament = tournamentList.find((el)=> el._id.toString()==lima.tournamentId.toString())
//         lima.round = round;
//         if(lima.participant1.playerId){
//           lima.participant1.playerlist = []
//           lima.participant1.playerId.map((el)=>{
//             const pdoc = playerList.find((pl:any)=> pl._id.toString() == el.toString())
//             if(pdoc){
//               lima.participant1.playerlist.push({ _id: pdoc._id, name: pdoc.firstName+" "+pdoc.middleName+" "+pdoc.lastName, profile: pdoc.passportPhoto });
//             }
//           })
//         }
//         if(lima.participant2.playerId){
//           lima.participant2.playerlist = []
//           lima.participant2.playerId.map((el)=>{
//             const pdoc = playerList.find((pl:any)=> pl._id.toString() == el.toString())
//             if(pdoc){
//               lima.participant2.playerlist.push({ _id: pdoc._id, name: pdoc.firstName+" "+pdoc.middleName+" "+pdoc.lastName, profile: pdoc.passportPhoto });
//             }
//           })
//         }
//         data.push({
//           participant1: lima.participant1,
//           participant2: lima.participant2,
//           formatName: lima.formatName.formatName,
//           roundNumber: lima.round.roundNumber,
//           court: lima.round.court,
//           duration: lima.round.duration,
//           startTime: lima.startTime,
//           winner: lima.winner ?? null,
//           serve: lima.server ?? null,
//           _id: lima._id
//         })
//       })
      

//       return new ObjectResponseDto(
//         MSG.COMMON.FETCH_ONE('match '),
//         plainToInstance(TournamentResponseDto, data),
//       );
//     } catch (error) {
//       throw new HttpException(error.message, error.status);
//     }
//   }
}
