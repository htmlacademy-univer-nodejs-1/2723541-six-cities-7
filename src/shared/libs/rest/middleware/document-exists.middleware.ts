import { Middleware } from './middleware.interface.js';
import type { DocumentExists } from '../../../types/index.js';
import { NextFunction, Request, Response } from 'express';
import { HttpError } from '../errors/http-error.js';
import { StatusCodes } from 'http-status-codes';

type DocumentIdSource = 'params' | 'body' | 'tokenPayload';

export class DocumentExistsMiddleware implements Middleware {
  constructor(
    private readonly service: DocumentExists,
    private readonly entityName: string,
    private readonly paramName: string,
    private readonly source: DocumentIdSource = 'params',
  ) {}

  private getDocumentId(req: Request): unknown {
    const source = req[this.source] as unknown;

    if (typeof source !== 'object' || source === null) {
      return undefined;
    }

    return (source as Record<string, unknown>)[this.paramName];
  }

  public async execute(req: Request, _res: Response, next: NextFunction): Promise<void> {
    const documentId = this.getDocumentId(req);

    if (typeof documentId !== 'string') {
      throw new HttpError(
        StatusCodes.BAD_REQUEST,
        `Invalid document id: ${documentId}`,
        'DocumentExistsMiddleware',
      );
    }

    if (!await this.service.exists(documentId)) {
      throw new HttpError(
        StatusCodes.NOT_FOUND,
        `${this.entityName} with id ${documentId} not found`,
        'DocumentExistsMiddleware',
      );
    }

    next();
  }
}
