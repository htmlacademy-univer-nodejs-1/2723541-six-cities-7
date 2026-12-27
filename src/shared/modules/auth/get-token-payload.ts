import { StatusCodes } from 'http-status-codes';
import { HttpError } from '../../libs/rest/index.js';
import type { TokenPayload } from './types/token-payload.type.js';

type RequestWithTokenPayload = {
  tokenPayload?: TokenPayload;
};

export function getTokenPayload(request: RequestWithTokenPayload): TokenPayload {
  if (!request.tokenPayload) {
    throw new HttpError(
      StatusCodes.UNAUTHORIZED,
      'Unauthorized',
      'getTokenPayload',
    );
  }

  return request.tokenPayload;
}
