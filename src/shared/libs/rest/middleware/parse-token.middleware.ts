import { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { Middleware } from './middleware.interface.js';
import { HttpError } from '../errors/index.js';
import type { AuthService } from '../../../modules/auth/index.js';

export class ParseTokenMiddleware implements Middleware {
  constructor(private readonly authService: AuthService) {}

  public async execute(req: Request, _res: Response, next: NextFunction): Promise<void> {
    const authorizationHeader = req.headers.authorization;

    if (!authorizationHeader) {
      next();
      return;
    }

    const [scheme, token] = authorizationHeader.split(' ');

    if (scheme?.toLowerCase() !== 'bearer' || !token) {
      next(new HttpError(
        StatusCodes.UNAUTHORIZED,
        'Authorization header must use the Bearer scheme.',
        'ParseTokenMiddleware',
      ));
      return;
    }

    try {
      req.tokenPayload = await this.authService.verifyToken(token);
      return next();
    } catch (error) {
      return next(error);
    }
  }
}
