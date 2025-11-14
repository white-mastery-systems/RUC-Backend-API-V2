import { Global, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TournamentController } from './controller';
import { TournamentService } from './service';
import { TournamentRepository } from './repository';
import { LiveMatches, LiveMatchesSchema, Participant, ParticipantSchema, Settings, SettingsSchema, Tournament, TournamentSchema, TournamentStructure, TournamentStructureSchema } from 'src/common/schemas';
import { Matches, MatchesSchema } from 'src/common/schemas/matches.schema';
import { SSEService } from 'src/modules/common/sse/service';
import { CommonModule } from 'src/modules/common/common.module';

@Global()
@Module({
  imports: [CommonModule, MongooseModule.forFeature([
    { name: Tournament.name, schema: TournamentSchema },
    { name: Matches.name, schema: MatchesSchema },
    { name: LiveMatches.name, schema: LiveMatchesSchema },
    { name: Participant.name, schema: ParticipantSchema },
    { name: Settings.name, schema: SettingsSchema }
  ])],
  controllers: [TournamentController],
  providers: [TournamentService, TournamentRepository, SSEService],
  exports: [TournamentService, TournamentRepository],
})
export class TournamentModule {}
