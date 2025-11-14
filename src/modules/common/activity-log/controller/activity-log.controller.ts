import { Controller, Query, Req, Sse } from "@nestjs/common";
import { Observable } from "rxjs";
import { Request as ExpressRequest } from 'express';

@Controller('activity-log')
export class ActivityLogController {
  constructor() {}

}