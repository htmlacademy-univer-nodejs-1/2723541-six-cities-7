import type { JWTPayload } from 'jose';

export type TokenPayload = JWTPayload & {
  email: string;
  id: string;
};
