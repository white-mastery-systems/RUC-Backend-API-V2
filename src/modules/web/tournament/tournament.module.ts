import { Global, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TournamentController } from './controller';
import { TournamentService } from './service';
import { TournamentRepository } from './repository';
import { LiveMatches, LiveMatchesSchema, Matches, MatchesSchema, Participant, ParticipantSchema, Sports, SportsCategory, SportsCategorySchema, SportsSchema, Tournament, TournamentSchema } from 'src/common/schemas';

@Global()
@Module({
  imports: [MongooseModule.forFeature([
    { name: Tournament.name, schema: TournamentSchema },
    { name: Sports.name, schema: SportsSchema },
    { name: SportsCategory.name, schema: SportsCategorySchema },
    { name: Matches.name, schema: MatchesSchema },
    { name: Participant.name, schema: ParticipantSchema },
    { name: LiveMatches.name, schema: LiveMatchesSchema }
  ])],
  controllers: [TournamentController],
  providers: [TournamentService, TournamentRepository],
  exports: [TournamentService, TournamentRepository],
})
export class TournamentModuleWeb {}
