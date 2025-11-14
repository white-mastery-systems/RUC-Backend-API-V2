import { Module } from '@nestjs/common';
import { DashboardController } from './controller';
import { DashboardService } from './service';
import { MongooseModule } from '@nestjs/mongoose';

@Module({
    imports: [
        MongooseModule.forFeature([]),
    ],
    controllers: [DashboardController],
    providers: [DashboardService]
})
export class DashboardModule {}
