import { FastifyRequest } from 'fastify';

export interface AuthRequest extends FastifyRequest {
  user: {
    id: string;
    email: string;
    sessionKey: string;
    userRoleId: string;
    userName: string;
    userRoleName: string;
    type: string;
    companyId: string;
    bankId: string;
    branchId: string;
  };
}
