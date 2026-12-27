import { Logger } from '../shared/libs/logger/index.js';
import { Config, RestSchema } from '../shared/libs/config/index.js';
import { getFullServerPath, getMongoURI } from '../shared/helpers/index.js';
import { inject, injectable } from 'inversify';
import { Component } from '../shared/types/index.js';
import { DatabaseClient } from '../shared/libs/database-client/index.js';
import express, { Express } from 'express';
import cors from 'cors';
import { once } from 'node:events';
import { StatusCodes } from 'http-status-codes';
import { HttpError } from '../shared/libs/rest/index.js';
import type { AuthService } from '../shared/modules/auth/index.js';
import { Controller, ExceptionFilter, ParseTokenMiddleware } from '../shared/libs/rest/index.js';
import { STATIC_FILES_ROUTE, STATIC_UPLOAD_ROUTE } from './rest.constant.js';

@injectable()
export class RestApplication {
  private server: Express;

  constructor(
    @inject(Component.Logger) private readonly logger: Logger,
    @inject(Component.Config) private readonly config: Config<RestSchema>,
    @inject(Component.DatabaseClient) private readonly databaseClient: DatabaseClient,
    @inject(Component.ExceptionFilter) private readonly appExceptionFilter: ExceptionFilter,
    @inject(Component.UserController) private readonly userController: Controller,
    @inject(Component.OfferController) private readonly offerController: Controller,
    @inject(Component.FavoriteController) private readonly favoriteController: Controller,
    @inject(Component.CommentController) private readonly commentController: Controller,
    @inject(Component.AuthExceptionFilter) private readonly authExceptionFilter: ExceptionFilter,
    @inject(Component.AuthService) private readonly authService: AuthService,
    @inject(Component.HttpExceptionFilter) private readonly httpExceptionFilter: ExceptionFilter,
    @inject(Component.ValidationExceptionFilter) private readonly validationExceptionFilter: ExceptionFilter,
  ) {
    this.server = express();
  }

  private async initDatabase() {
    const mongoUri = getMongoURI(
      this.config.get('DB_USER'),
      this.config.get('DB_PASSWORD'),
      this.config.get('DB_HOST'),
      this.config.get('DB_PORT'),
      this.config.get('DB_NAME')
    );

    return this.databaseClient.connect(mongoUri);
  }

  private async initServer() {
    const port = this.config.get('PORT');
    await once(this.server.listen(port), 'listening');
  }

  private initMiddleware(): void {
    const authenticateMiddleware = new ParseTokenMiddleware(this.authService);
    this.server.use(cors());
    this.server.use(express.json());
    this.server.use(
      [STATIC_UPLOAD_ROUTE, '/uploads'],
      express.static(this.config.get('UPLOAD_DIRECTORY'))
    );
    this.server.use(
      STATIC_FILES_ROUTE,
      express.static(this.config.get('STATIC_DIRECTORY_PATH'))
    );
    this.server.use(authenticateMiddleware.execute.bind(authenticateMiddleware));
  }

  private initControllers(): void {
    this.server.use('/users', this.userController.router);
    this.server.use('/offers', this.offerController.router);
    this.server.use('/favorites', this.favoriteController.router);
    this.server.use('/comments', this.commentController.router);
    this.server.use((_req, _res, next) => {
      next(new HttpError(StatusCodes.NOT_FOUND, 'Resource not found.', 'RestApplication'));
    });
  }

  private initExceptionFilters(): void {
    this.server.use(this.authExceptionFilter.catch.bind(this.authExceptionFilter));
    this.server.use(this.validationExceptionFilter.catch.bind(this.validationExceptionFilter));
    this.server.use(this.httpExceptionFilter.catch.bind(this.httpExceptionFilter));
    this.server.use(this.appExceptionFilter.catch.bind(this.appExceptionFilter));
  }

  public async init() {
    this.logger.info('Application initialized');
    this.logger.info(`Get value from env $PORT: ${this.config.get('PORT')}`);
    this.logger.info(`Get value from env $HOST: ${this.config.get('HOST')}`);

    this.logger.info('Initializing database connection...');
    await this.initDatabase();
    this.logger.info('Init database completed');

    this.logger.info('Initializing app-level middleware...');
    this.initMiddleware();
    this.logger.info('Init app-level middleware completed');

    this.logger.info('Initializing controllers...');
    this.initControllers();
    this.logger.info('Controllers initialized');

    this.logger.info('Initializing exception filters...');
    this.initExceptionFilters();
    this.logger.info('Init exception filters completed');

    this.logger.info('Initializing server...');
    try {
      await this.initServer();
    } catch (error) {
      await this.databaseClient.disconnect();
      throw error;
    }
    this.logger.info(`🚀 Server started on ${getFullServerPath(this.config.get('HOST'), this.config.get('PORT'))}`);
  }
}
