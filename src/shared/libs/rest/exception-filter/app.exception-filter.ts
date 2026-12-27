import { inject, injectable } from 'inversify';
import { StatusCodes } from 'http-status-codes';
import { NextFunction, Request, Response } from 'express';
import { ExceptionFilter } from './exception-filter.interface.js';
import { Logger } from '../../logger/index.js';
import { Component } from '../../../types/index.js';
import { createErrorObject } from '../../../helpers/index.js';
import { ApplicationError } from '../types/application-error.enum.js';
import { Error as MongooseError } from 'mongoose';

@injectable()
export class AppExceptionFilter implements ExceptionFilter {
  constructor(
    @inject(Component.Logger) private readonly logger: Logger
  ) {
    this.logger.info('Register AppExceptionFilter');
  }

  public catch(error: Error, _req: Request, res: Response, _next: NextFunction): void {
    if (error instanceof MongooseError.ValidationError || error instanceof MongooseError.CastError) {
      res.status(StatusCodes.BAD_REQUEST)
        .json(createErrorObject(ApplicationError.CommonError, 'Invalid document data.'));
      return;
    }

    if ('code' in error && error.code === 11000) {
      res.status(StatusCodes.CONFLICT)
        .json(createErrorObject(ApplicationError.CommonError, 'Duplicate document.'));
      return;
    }

    if (error instanceof SyntaxError && 'type' in error && error.type === 'entity.parse.failed') {
      res.status(StatusCodes.BAD_REQUEST)
        .json(createErrorObject(ApplicationError.CommonError, 'Invalid JSON body.'));
      return;
    }

    this.logger.error(error.message, error);
    res
      .status(StatusCodes.INTERNAL_SERVER_ERROR)
      .json(createErrorObject(ApplicationError.ServiceError, 'Internal server error.'));
  }
}
