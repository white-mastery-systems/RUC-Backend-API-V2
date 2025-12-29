import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { join } from 'path';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import multipart from '@fastify/multipart';
import * as fastifyStatic from '@fastify/static';
import { ConfigService } from '@nestjs/config';
import cookie from "@fastify/cookie";
import helmet from 'helmet';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter'
import cors from '@fastify/cors';

import { AuthModule } from './modules/auth/auth.module';

//admin modules
import { AdminUsersModule } from './modules/admin-panel/admin-users/admin-users.module';
import { EventLayoutModule } from './modules/admin-panel/event-layout/event-layout.module';
import { EventsModule } from './modules/admin-panel/events/events.module';
import { GalleryModule } from './modules/admin-panel/gallery/gallery.module';
import { HomeLayoutModule } from './modules/admin-panel/home-layout/home-layout.module';
import { NewsModule } from './modules/admin-panel/news/news.module';
import { PlayerManagementModule } from './modules/admin-panel/player-management/player-management.module';
import { SportsCategoryModule } from './modules/admin-panel/sport-category/sport-category.module';
import { SportsModule } from './modules/admin-panel/sports/sport.module';
import { SportsLayoutModule } from './modules/admin-panel/sports-layout/sports-layout.module';
import { TournamentModule } from './modules/admin-panel/tournament/tournament.module';
import { TournamentStructureModule } from './modules/admin-panel/tournament-structure/tournament-structure.module';

//web modules
import { TournamentModuleWeb } from './modules/web/tournament/tournament.module';


async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({
      bodyLimit: 100 * 1024 * 1024, // 100 MB
      trustProxy: true
    }),
  );

  await app.register(cookie);

  // Register global exception filter
  // app.useGlobalFilters(new GlobalExceptionFilter());


  const config = new ConfigService();

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Removes unknown properties in req data
      transform: true, // Automatically transforms req data to DTO class
    }),
  );

  // app.use(
  //   helmet({
  //     contentSecurityPolicy: {
  //       directives: {
  //         defaultSrc: ["'self'"],
  //         scriptSrc: ["'self'", "'unsafe-inline'"],
  //         styleSrc: ["'self'", "'unsafe-inline'"],
  //         imgSrc: ["'self'", 'data:', '*'], // Allow images from any origin
  //         connectSrc: ["'self'"],
  //         fontSrc: ["'self'", 'https:', 'data:'],
  //       },
  //     },
  //     crossOriginEmbedderPolicy: false,
  //     crossOriginResourcePolicy: { policy: "cross-origin" }, // Add this line
  //   }),
  // );

  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginResourcePolicy: { policy: "cross-origin" },
    })
  );

  app.register(fastifyStatic, {
    root: join(__dirname, '..', 'uploads'),
    prefix: '/uploads/',
    setHeaders: (res, path) => {
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      res.setHeader('Access-Control-Allow-Origin', '*');
    },
  });

  // app.register(require('@fastify/cookie'));
  // app.setTrustProxy(true);

  const allowedOrigins = process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(",").map(o => o.trim())
    : [];

  await app.register(cors, {
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  });

  // console.log("origin", allowedOrigins)

  // app.enableCors({
  //   // origin: (origin, callback) => {
  //   //   if (!origin || allowedOrigins.includes(origin)) {
  //   //     callback(null, true);
  //   //   } else {
  //   //     callback(new Error('CORS not allowed for this origin'), false);
  //   //   }
  //   // },
  //   origin: '*',
  //   methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
  //   allowedHeaders: [
  //     'Content-Type',
  //     'Authorization',
  //     'X-Requested-With',
  //     'Accept',
  //     'Origin',
  //     'Cache-Control',
  //     'Range', // For partial content requests
  //     'If-Range',
  //     'If-Modified-Since'
  //   ],
  //   exposedHeaders: [
  //     'Content-Disposition',
  //     'Content-Length',
  //     'Content-Range',
  //     'Accept-Ranges'
  //   ],
  //   credentials: true,
  //   preflightContinue: false,
  //   optionsSuccessStatus: 204
  // });

  // const allowedOrigins = process.env.CORS_ORIGINS
  // ? process.env.CORS_ORIGINS.split(",").map(o => o.trim())
  // : [];

  // app.enableCors({
  //   origin: (origin, callback) => {
  //     if (!origin || allowedOrigins.includes(origin)) {
  //       callback(null, true);
  //     } else {
  //       callback(new Error("CORS not allowed"), false);
  //     }
  //   },
  //   credentials: true,
  // });

  // await app.register(multipart);
  await app.register(multipart, {
    limits: {
      fileSize: 100 * 1024 * 1024,  // 100 MB
      files: 10,
    },
  });



  // Global Swagger Configuration
  const globalConfig = new DocumentBuilder()
    .setTitle('Auth API')
    .setDescription('Auth API Documentation')
    .setVersion('1.0')
    .build();
  const globalDocument = SwaggerModule.createDocument(app, globalConfig, {
    include: [AuthModule],
  });
  SwaggerModule.setup('api-docs', app, globalDocument);

  // Admin Panel Swagger
  const adminPortalConfig = new DocumentBuilder()
    .setTitle('Admin Panel API')
    .setDescription('Admin Panel API Endpoints')
    .setVersion('1.0')
    .addTag('Admin Panel')
    .addBearerAuth() // This will add the authorization header for JWT
    .build();
  const adminPortalDocument = SwaggerModule.createDocument(app, adminPortalConfig, {
    include: [AdminUsersModule, EventLayoutModule, EventsModule, GalleryModule, HomeLayoutModule, NewsModule, PlayerManagementModule, SportsCategoryModule, SportsModule, SportsLayoutModule, TournamentModule, TournamentStructureModule],
  });
  SwaggerModule.setup('api-docs/admin', app, adminPortalDocument);

  const webPortalConfig = new DocumentBuilder()
    .setTitle('Website API')
    .setDescription('Website API Endpoints')
    .setVersion('1.0')
    .addTag('Website')
    .build();
  const webPortalDocument = SwaggerModule.createDocument(app, webPortalConfig, {
    include: [TournamentModuleWeb],
  });
  SwaggerModule.setup('api-docs/web', app, webPortalDocument);

  const port = config.getOrThrow('PORT');
  await app.listen(port, '0.0.0.0');
  console.log(`Application is running on: ${await app.getUrl()}`);
}
bootstrap();
