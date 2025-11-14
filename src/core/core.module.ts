import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongoDbModule } from './mongodb/mongodb.module';

@Module({
    imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          envFilePath: `.env.${process.env.NODE_ENV}`
        }),
        MongoDbModule
      ]
})
export class CoreModule {}
