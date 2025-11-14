import { Global, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PlayerManagementController } from './controller';
import { PlayerManagementService } from './service';
import { PlayerManagementRepository } from './repository';
import { Participant, ParticipantSchema, Sports, SportsCategory, SportsCategorySchema, SportsSchema, Tournament, TournamentSchema } from 'src/common/schemas';
import { FileUploadService } from 'src/services';

@Global()
@Module({
  imports: [MongooseModule.forFeature([
    { name: Tournament.name, schema: TournamentSchema },
    { name: Sports.name, schema: SportsSchema },
    { name: SportsCategory.name, schema: SportsCategorySchema },
    { name: Participant.name, schema: ParticipantSchema }
  ])],
  controllers: [PlayerManagementController],
  providers: [PlayerManagementService, PlayerManagementRepository, FileUploadService],
  exports: [PlayerManagementService, PlayerManagementRepository],
})
export class PlayerManagementModule {}
