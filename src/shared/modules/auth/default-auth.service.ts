import { inject, injectable } from 'inversify';
import * as crypto from 'node:crypto';
import { jwtVerify, SignJWT } from 'jose';
import type { DocumentType } from '@typegoose/typegoose';
import type { AuthService } from './auth-service.interface.js';
import { Component } from '../../types/index.js';
import type { Logger } from '../../libs/logger/index.js';
import type { UserEntity, UserService } from '../user/index.js';
import type { LoginUserDto } from '../user/dto/login-user.dto.js';
import type { TokenPayload } from './types/TokenPayload.js';
import type { Config, RestSchema } from '../../libs/config/index.js';
import { HttpError } from '../../libs/rest/index.js';
import { StatusCodes } from 'http-status-codes';
import { JWT_ALGORITHM, JWT_EXPIRES_IN } from './auth.constant.js';

@injectable()
export class DefaultAuthService implements AuthService {
  constructor(
    @inject(Component.Logger) private readonly logger: Logger,
    @inject(Component.UserService) private readonly userService: UserService,
    @inject(Component.Config) private readonly config: Config<RestSchema>,
  ) {}

  private getSecretKey(): crypto.KeyObject {
    return crypto.createSecretKey(this.config.get('JWT_SECRET'), 'utf-8');
  }

  private createUnauthorizedError(): HttpError {
    return new HttpError(
      StatusCodes.UNAUTHORIZED,
      'Invalid email or password.',
      'DefaultAuthService',
    );
  }

  public async authenticate(user: DocumentType<UserEntity>): Promise<string> {
    const tokenPayload: TokenPayload = {
      email: user.email,
      id: user.id,
    };

    this.logger.info(`Create token for ${user.email}`);
    return new SignJWT(tokenPayload)
      .setProtectedHeader({ alg: JWT_ALGORITHM })
      .setIssuedAt()
      .setExpirationTime(JWT_EXPIRES_IN)
      .sign(this.getSecretKey());
  }

  public async verify(dto: LoginUserDto): Promise<DocumentType<UserEntity>> {
    const user = await this.userService.findByEmail(dto.email);

    if (!user) {
      this.logger.warn(`User with ${dto.email} not found`);
      throw this.createUnauthorizedError();
    }

    if (!user.verifyPassword(dto.password, this.config.get('SALT'))) {
      this.logger.warn(`Incorrect password for ${dto.email}`);
      throw this.createUnauthorizedError();
    }

    return user;
  }

  public async verifyToken(token: string): Promise<TokenPayload> {
    try {
      const { payload } = await jwtVerify(token, this.getSecretKey(), {
        algorithms: [JWT_ALGORITHM],
      });

      if (typeof payload.id !== 'string' || typeof payload.email !== 'string') {
        throw new Error('Token payload is invalid');
      }

      return payload as TokenPayload;
    } catch (error) {
      this.logger.warn('Invalid or expired JWT', error);
      throw new HttpError(
        StatusCodes.UNAUTHORIZED,
        'Invalid or expired token.',
        'DefaultAuthService',
      );
    }
  }
}
