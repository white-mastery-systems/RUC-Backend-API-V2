// import { Injectable } from '@nestjs/common';
// import { Observable, Subject } from 'rxjs';

// @Injectable()
// export class SSEService {
//   private publicStream$ = new Subject<any>();        

//   // --- Public ---
//   streamForPublic(): Observable<any> {
//     return this.publicStream$.asObservable();
//   }

//   publishToPublic(event: any) {
//     this.publicStream$.next({ data: event });
//   }
// }

// backend.service.ts
// notificationService
import { Injectable, Logger } from '@nestjs/common';
import { Subject } from 'rxjs';
import { Request } from 'express';

type EventObject = {
  count: number;
  eventSubject: Subject<MessageEvent>;
};
import { allSubscribedUsers } from './store';

@Injectable()
export class SSEService {
  // private readonly allSubscribedUsers: Map<string, EventObject> = new Map();
  private readonly logger = new Logger(SSEService.name);

  events(key: any) {
    console.log(allSubscribedUsers)
    return allSubscribedUsers.get(key)?.eventSubject.asObservable();
  }

  addUser(req: any) {
    const key = req; // use request IP as user identifier
    if (allSubscribedUsers.has(key)) {
      const existing: any = allSubscribedUsers.get(key);
      allSubscribedUsers.set(key, {
        ...existing,
        count: existing.count + 1,
      });
    } else {
      allSubscribedUsers.set(key, {
        count: 1,
        eventSubject: new Subject<MessageEvent>(),
      });
    }
    this.logger.log(`User added: ${key}`);
    setTimeout(() => {
      this.broadcastToAll({msg: "test"})
    }, 3000);
  }

  removeUser(req: Request) {
    const key: any = req;
    if (allSubscribedUsers.has(key)) {
      const existing: any = allSubscribedUsers.get(key);
      if (existing.count === 1) {
        allSubscribedUsers.delete(key);
      } else {
        allSubscribedUsers.set(key, {
          ...existing,
          count: existing.count - 1,
        });
      }
      this.logger.log(`User removed: ${key}`);
    }
  }

  broadcastToAll(data: any) {
     console.log("data", data, allSubscribedUsers.size)
    allSubscribedUsers.forEach((user) =>{
      console.log("user", user.count)
      user.eventSubject.next({ data } as MessageEvent)
    })
  }
}
