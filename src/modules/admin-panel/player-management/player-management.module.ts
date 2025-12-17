import { Global, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PlayerManagementController } from './controller';
import { PlayerManagementService } from './service';
import { PlayerManagementRepository } from './repository';
import { Participant, ParticipantSchema, Sports, SportsCategory, SportsCategorySchema, SportsSchema, Tournament, TournamentSchema } from 'src/common/schemas';
import { FileUploadService } from 'src/services';
import { tournamentParticipant, tournamentParticipantSchema } from 'src/common/schemas/tournament/tournament-participant.schema';
import { CommonModule } from 'src/modules/common/common.module';

@Global()
@Module({
  imports: [CommonModule, MongooseModule.forFeature([
    { name: Tournament.name, schema: TournamentSchema },
    { name: Sports.name, schema: SportsSchema },
    { name: SportsCategory.name, schema: SportsCategorySchema },
    { name: Participant.name, schema: ParticipantSchema },
    { name: tournamentParticipant.name, schema: tournamentParticipantSchema }
  ])],
  controllers: [PlayerManagementController],
  providers: [PlayerManagementService, PlayerManagementRepository, FileUploadService],
  exports: [PlayerManagementService, PlayerManagementRepository],
})
export class PlayerManagementModule {}
