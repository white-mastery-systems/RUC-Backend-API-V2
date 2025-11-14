// global-store.ts
import { Subject } from 'rxjs';

export type EventObject = {
  count: number;
  eventSubject: Subject<MessageEvent>;
};

export const allSubscribedUsers: Map<number, EventObject> = new Map();