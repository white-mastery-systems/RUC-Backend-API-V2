import { Global, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TournamentStructureController } from './controller';
import { TournamentStructureService } from './service';
import { TournamentStructureRepository } from './repository';
import { TournamentStructure, TournamentStructureSchema } from 'src/common/schemas';
import { CommonModule } from 'src/modules/common/common.module';

@Global()
@Module({
  imports: [CommonModule ,MongooseModule.forFeature([{ name: TournamentStructure.name, schema: TournamentStructureSchema }])],
  controllers: [TournamentStructureController],
  providers: [TournamentStructureService, TournamentStructureRepository],
  exports: [TournamentStructureService, TournamentStructureRepository],
})
export class TournamentStructureModule {}
