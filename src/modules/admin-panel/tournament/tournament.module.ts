import { Global, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TournamentController } from './controller';
import { LeaderboardService, TournamentService } from './service';
import { TournamentRepository } from './repository';
import { LiveMatches, LiveMatchesSchema, Participant, ParticipantSchema, Settings, SettingsSchema, TournamentStructure, TournamentStructureSchema } from 'src/common/schemas';
import { Matches, MatchesSchema } from 'src/common/schemas/matches.schema';
import { SSEService } from 'src/modules/common/sse/service';
import { CommonModule } from 'src/modules/common/common.module';
import { tournamentParticipant, tournamentParticipantSchema } from 'src/common/schemas/tournament/tournament-participant.schema';
import { TournamentParticipantRepository } from './repository/tournament-participant.repository';
import { Tournament, TournamentSchema } from 'src/common/schemas/tournament/tournaments.schema';
import { MatchGeneratorService } from './service/match-generate.service';
import { MatchRepository } from './repository/match.repository';
import { Match, MatchSchema } from 'src/common/schemas/tournament/match.schema';
import { LeaderboardController } from './controller/leaderboard.controller';
import { LeaderboardRepository } from './repository/leaderboard.repository';
import { Leaderboard, LeaderboardSchema } from 'src/common/schemas/tournament/leaderboard.schema';

@Global()
@Module({
  imports: [CommonModule, MongooseModule.forFeature([
    { name: Tournament.name, schema: TournamentSchema },
    { name: Matches.name, schema: MatchesSchema },
    { name: Match.name, schema: MatchSchema },
    { name: LiveMatches.name, schema: LiveMatchesSchema },
    { name: Participant.name, schema: ParticipantSchema },
    { name: Settings.name, schema: SettingsSchema },
    { name: tournamentParticipant.name, schema: tournamentParticipantSchema },
    { name: Leaderboard.name, schema: LeaderboardSchema }
  ])],
  controllers: [TournamentController, LeaderboardController],
  providers: [TournamentService, TournamentRepository, TournamentParticipantRepository, SSEService, MatchGeneratorService, MatchRepository, LeaderboardService,LeaderboardRepository],
  exports: [TournamentService, TournamentRepository, TournamentParticipantRepository,LeaderboardService,LeaderboardRepository],
})
export class TournamentModule {}
