import type { DocumentType } from '@typegoose/typegoose';
import type { UserEntity } from '../user/index.js';
import type { LoginUserDto } from '../user/dto/login-user.dto.js';
import type { TokenPayload } from './types/TokenPayload.js';

export interface AuthService {
  authenticate(user: DocumentType<UserEntity>): Promise<string>;
  verify(dto: LoginUserDto): Promise<DocumentType<UserEntity>>;
  verifyToken(token: string): Promise<TokenPayload>;
}
