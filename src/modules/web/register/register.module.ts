import { Global, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RegisterController } from './controller';
import { RegisterService } from './service';
import { RegisterRepository } from './repository';
import { Participant, ParticipantSchema, Sports, SportsCategory, SportsCategorySchema, SportsSchema, Tournament, TournamentSchema } from 'src/common/schemas';
import { FileUploadService } from 'src/services';
import { Registerv2Service } from './service/registerv2.service ';
import { Registerv2Repository } from './repository/registerv2.repository';
import { tournamentParticipant, tournamentParticipantSchema } from 'src/common/schemas/tournament/tournament-participant.schema';
import { Participantv1, Participantv1Schema } from 'src/common/schemas/tournament/participant.schema';

@Global()
@Module({
  imports: [MongooseModule.forFeature([
    { name: Tournament.name, schema: TournamentSchema },
    { name: Sports.name, schema: SportsSchema },
    { name: SportsCategory.name, schema: SportsCategorySchema },
    { name: Participantv1.name, schema: Participantv1Schema },
    { name: Participant.name, schema: ParticipantSchema },
    { name: tournamentParticipant.name, schema: tournamentParticipantSchema }
  ])],
  controllers: [RegisterController],
  providers: [RegisterService, RegisterRepository, FileUploadService, Registerv2Service, Registerv2Repository],
  exports: [RegisterService, RegisterRepository, Registerv2Service, Registerv2Repository],
})
export class RegisterModule {}
