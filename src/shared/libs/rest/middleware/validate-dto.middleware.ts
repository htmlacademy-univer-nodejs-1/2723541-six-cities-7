import { NextFunction, Request, Response } from 'express';
import { ClassConstructor, plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { Middleware } from './middleware.interface.js';
import { ValidationError } from '../errors/index.js';
import { reduceValidationErrors } from '../../../helpers/index.js';

export class ValidateDtoMiddleware implements Middleware {
  constructor(
    private readonly dto: ClassConstructor<object>,
    private readonly partial = false,
  ) {}

  public async execute(req: Request, _res: Response, next: NextFunction): Promise<void> {
    const { body, path } = req;
    if (!body || typeof body !== 'object' || Array.isArray(body) || Object.keys(body).length === 0) {
      throw new ValidationError(`Validation error: ${path}`, [
        { property: 'body', value: undefined, messages: ['A non-empty JSON object is required.'] },
      ]);
    }

    const dtoInstance = plainToInstance(this.dto, body);
    const errors = await validate(dtoInstance, {
      whitelist: true,
      forbidNonWhitelisted: true,
      skipUndefinedProperties: this.partial,
    });

    if (errors.length > 0) {
      throw new ValidationError(`Validation error: ${path}`, reduceValidationErrors(errors));
    }

    req.body = dtoInstance;
    next();
  }
}
