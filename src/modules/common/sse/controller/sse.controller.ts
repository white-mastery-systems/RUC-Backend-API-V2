import { Controller, Query, Req, Sse, UseGuards } from "@nestjs/common";
import { AdminSSEService, SSEService } from "../service";
import { Observable } from "rxjs";
import { Request as ExpressRequest } from 'express';
import { Auth } from "src/common/decorators";
import { SseAuthGuard } from "../sse.guard";

@Controller('sse')
export class SSEController {
  constructor(private readonly events: SSEService, private readonly adminEvents: AdminSSEService) {}

  // 🔐 Admin stream (permission required)
  // @Auth()
  @UseGuards(SseAuthGuard)
  @Sse('admin/stream')
  adminStream(@Req() req): Observable<any> | undefined {
    return this.adminEvents.streamForUser(req.user.id.toString());
  }

  // 🌍 Public website stream (no auth, all updates)
  // @Sse('public/stream')
  // publicStream(): Observable<any> {
  //   return this.events.streamForPublic();
  // }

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
}