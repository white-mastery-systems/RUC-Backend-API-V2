import { Injectable } from '@nestjs/common';
import * as winston from 'winston';
import { utc } from 'moment';
import { join } from 'path';
import { existsSync, mkdirSync, readdirSync, statSync, unlinkSync } from 'fs';
import { createStream } from 'rotating-file-stream';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class LoggerService {
  private logger: winston.Logger;
  private readonly logfileDir = 'logs';
  private readonly dateFormat = 'ddd, DD MMM YYYY HH:mm:ss';
  private readonly logLevels = ['http', 'info', 'error'];
  private streams: Record<string, any> = {};

  constructor(private readonly configService: ConfigService) {
    this.ensureLogDirectories();
    this.initializeLogger();
    this.setupRotationCleanup();
  }

  private ensureLogDirectories() {
    if (!existsSync(this.logfileDir)) {
      mkdirSync(this.logfileDir, { recursive: true });
    }
  }

  private initializeLogger() {
    const format = winston.format.printf((info: any) => {
      return `[${utc(info.timestamp).format(this.dateFormat)} UTC] ${info.level}: ${info.message}`;
    });

    // Utility function to create a level-specific filter
    const levelFilter = (level: string) =>
      winston.format((info: any) => (info.level === level ? info : null))();

    const transports: winston.transport[] = [
      new winston.transports.Stream({
        level: 'http',
        stream: this.createLogStream('http'),
        format: winston.format.combine(levelFilter('http')),
      }),
      new winston.transports.Stream({
        level: 'info',
        stream: this.createLogStream('info'),
        format: winston.format.combine(levelFilter('info')),
      }),
      new winston.transports.Stream({
        level: 'error',
        stream: this.createLogStream('error'),
        handleExceptions: true,
        handleRejections: true,
        format: winston.format.combine(levelFilter('error')),
      }),
    ];

    // Add console transport only in development mode
    if(this.configService.getOrThrow('NODE_ENV') !== 'production') {
      transports.push(
        new winston.transports.Console({
          level: 'debug',
          handleExceptions: true,
          handleRejections: true,
        }),
      );
    }

    this.logger = winston.createLogger({
      format: winston.format.combine(winston.format.timestamp(), format),
      transports,
    });
  }

  private createLogStream(level: string) {
    const stream = createStream(`${utc().format('DD-MM-YYYY')}.log`, {
      interval: '1d',
      path: join(this.logfileDir, level),
    });
    this.streams[level] = stream;
    return stream;
  }

  private setupRotationCleanup() {
    this.logLevels.forEach((level) => {
      this.streams[level]?.on('rotated', () => this.cleanOldLogs(level));
    });
  }

  private cleanOldLogs(level: string) {
    try {
      const logPath = join(this.logfileDir, level);
      if (!existsSync(logPath)) return;

      const cutoffDate = utc().subtract(30, 'days');
      readdirSync(logPath).forEach((file) => {
        const filePath = join(logPath, file);
        if (utc(statSync(filePath).mtime).isBefore(cutoffDate)) {
          unlinkSync(filePath);
        }
      });
    } catch (error) {
      this.logger.error(`Error cleaning old logs (${level}): ${error.message}`);
    }
  }

  http(message: string) {
    this.logger.http(message);
  }
  info(message: string) {
    this.logger.info(message);
  }
  error(message: string) {
    this.logger.error(message);
  }
}
