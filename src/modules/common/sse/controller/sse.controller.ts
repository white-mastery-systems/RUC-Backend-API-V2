import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Param,
  Body,
  ValidationPipe, Query, Request,
  UseGuards,
  Sse,
  Req,
  Res
} from '@nestjs/common';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import {
  ApiObjectResponse,
  ApiPaginatedResponse,
  Auth
} from 'src/common/decorators';
import {
  StringResponseDto,
  IsMongoIdDto,
  ListRequestDto,
} from 'src/common/dtos';
import { AdminSSEService, SSEService } from "../service";
import { Observable } from "rxjs";
import { Request as ExpressRequest } from 'express';
import { SseAuthGuard } from "../sse.guard";
import { MSG, TITLE } from "src/common/constants";
import { AuthRequest } from 'src/common/interfaces';

@Controller('sse')
export class SSEController {
  constructor(private readonly events: SSEService, private readonly adminEvents: AdminSSEService) { }

  // // 🔐 Admin stream (permission required)
  // // @Auth()
  // @UseGuards(SseAuthGuard)
  // @Sse('admin/stream')
  // adminStream(@Req() req, @Res({ passthrough: true }) res): Observable<any> {
  //   res.header("Content-Type", "text/event-stream");
  //   res.header("Cache-Control", "no-cache");
  //   res.header("Connection", "keep-alive");

  //   // Dynamic CORS based on request origin
  //   const allowedOrigins = [
  //     "http://localhost:3000",
  //     "https://ruc-admin.pripod.com"
  //   ];

  //   const origin = req.headers.origin;
  //   if (allowedOrigins.includes(origin)) {
  //     res.header("Access-Control-Allow-Origin", origin);
  //   }
  //   res.header("Access-Control-Allow-Credentials", "true");

  //   return this.adminEvents.streamForUser(req.user.id.toString());
  // }

  @UseGuards(SseAuthGuard)
  @Sse('admin/stream')
  adminStream(@Req() req, @Res({ passthrough: true }) res): Observable<any> {
    const token = req.query.token; // <-- use query param, not cookies

    // SSE Headers Required
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no"); // prevents buffering on Nginx

    // Allow cross-origin (no cookie needed)
    res.setHeader("Access-Control-Allow-Origin", req.headers.origin || "*");
    res.setHeader("Access-Control-Allow-Credentials", "false");

    // Keep connection alive (HEARTBEAT)
    const heartbeat = setInterval(() => {
      res.write(`event: ping\ndata: "alive"\n\n`);
    }, 20000);

    // When request closes
    req.on("close", () => clearInterval(heartbeat));

    return this.adminEvents.streamForUser(req.user.id.toString());
  }

  @Sse('public/stream')
  subscribe(@Req() req: ExpressRequest): Observable<MessageEvent> {
    const ip: any = req.ip; // ✅ now TypeScript knows about 'ip'
    this.events.addUser(ip);

    const observable = this.events.events(ip);

    return new Observable<MessageEvent>((observer) => {
      const sub: any = observable?.subscribe(observer);

      return () => {
        sub.unsubscribe();
        this.events.removeUser(ip);
      };
    });
  }

  @Auth()
  @Get('notification')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_PAGINATE('notification') })
  get(@Request() req: AuthRequest) {
    return this.adminEvents.get(req.user);
  }

  @Auth()
  @Put('notification/:id')
  @ApiOperation({ summary: TITLE.COMMON.FETCH_ALL('notification') })
  updateStatus(
    @Request() req: AuthRequest,
    @Param(ValidationPipe) { id }: IsMongoIdDto,
  ) {
    return this.adminEvents.updateStatus(req.user, id);
  }

  @Auth()
  @Put('notification/markasallread')
  @ApiOperation({ summary: TITLE.COMMON.UPDATE('notification') })
  markAsAllRead(
    @Request() req: AuthRequest,
  ) {
    return this.adminEvents.markAsAllRead(req.user);
  }
}