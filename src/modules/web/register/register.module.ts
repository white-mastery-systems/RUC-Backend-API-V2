import { Global, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RegisterController } from './controller';
import { RegisterService } from './service';
import { RegisterRepository } from './repository';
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
  controllers: [RegisterController],
  providers: [RegisterService, RegisterRepository, FileUploadService],
  exports: [RegisterService, RegisterRepository],
})
export class RegisterModule {}
