import { Router, Response } from 'express';
import { inject, injectable } from 'inversify';
import { Logger } from '../../logger/index.js';
import { Route } from '../index.js';
import { Controller } from './controller.interface.js';
import { StatusCodes } from 'http-status-codes';
import asyncHandler from 'express-async-handler';
import type { ParamsDictionary, Query } from 'express-serve-static-core';
import { PathTransformer } from '../transform/path-transformer.js';
import { Component } from '../../../types/index.js';

const DEFAULT_CONTENT_TYPE = 'application/json';

@injectable()
export abstract class BaseController implements Controller {
  public readonly router: Router;

  @inject(Component.PathTransformer)
  private pathTransformer: PathTransformer;

  constructor(
    protected readonly logger: Logger
  ) {
    this.router = Router();
  }

  public addRoute<
    Params extends ParamsDictionary,
    ResponseBody,
    RequestBody,
    RequestQuery extends Query,
  >(route: Route<Params, ResponseBody, RequestBody, RequestQuery>): void {
    const wrapperAsyncHandler = asyncHandler(route.handler.bind(this));
    const middlewareHandlers = route.middlewares?.map(
      (item) => asyncHandler(item.execute.bind(item))
    );
    const allHandlers = [
      ...(middlewareHandlers ?? []),
      wrapperAsyncHandler,
    ];
    this.router[route.method](route.path, ...allHandlers);
    this.logger.info(`Route added: ${route.method.toUpperCase()} ${route.path}`);
  }

  public send<T>(res: Response, statusCode: number, data: T): void {
    const modifiedData = this.pathTransformer.execute(data as Record<string, unknown>);
    res.type(DEFAULT_CONTENT_TYPE)
      .status(statusCode)
      .json(modifiedData);
  }

  public created<T>(res: Response, data: T): void {
    this.send(res, StatusCodes.CREATED, data);
  }

  public ok<T>(res: Response, data: T): void {
    this.send(res, StatusCodes.OK, data);
  }

  public noContent(res: Response): void {
    res.status(StatusCodes.NO_CONTENT).send();
  }
}
