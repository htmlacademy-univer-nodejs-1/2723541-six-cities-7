import { config } from 'dotenv';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateUserDto } from '../../shared/modules/user/dto/create-user.dto.js';
import { OfferFieldsDto } from '../../shared/modules/offer/dto/offer-fields.dto.js';
import { createOffer } from '../../shared/helpers/offer.js';
import { TSVFileReader } from '../../shared/libs/file-reader/index.js';
import { DefaultUserService, UserModel, UserService } from '../../shared/modules/user/index.js';
import { DefaultOfferService, OfferModel, OfferService } from '../../shared/modules/offer/index.js';
import { Command } from './command.interface.js';
import { DatabaseClient, MongoDatabaseClient } from '../../shared/libs/database-client/index.js';
import { ConsoleLogger, Logger } from '../../shared/libs/logger/index.js';
import { Offer } from '../../shared/types/index.js';
import { DEFAULT_DB_PORT } from './command.constant.js';
import { getMongoURI } from '../../shared/helpers/database.js';
import { CommentModel } from '../../shared/modules/comment/index.js';
import { FavoriteModel } from '../../shared/modules/favorite/index.js';

export class ImportCommand implements Command {
  private userService: UserService;
  private offerService: OfferService;
  private databaseClient: DatabaseClient;
  private logger: Logger;

  constructor() {
    this.logger = new ConsoleLogger();
    this.userService = new DefaultUserService(this.logger, UserModel);
    this.offerService = new DefaultOfferService(this.logger, OfferModel, CommentModel, FavoriteModel);
    this.databaseClient = new MongoDatabaseClient(this.logger);
  }

  public getName(): string {
    return '--import';
  }

  private async onImportedLine(
    salt: string,
    line: string,
    resolve: () => void,
    reject: (error: unknown) => void
  ): Promise<void> {
    try {
      const offer = createOffer(line);
      await this.saveOffer(offer, salt);
      resolve();
    } catch (error) {
      reject(error);
    }
  }

  private async saveOffer(offer: Offer, salt: string) {
    const authorData = plainToInstance(CreateUserDto, offer.author);
    const errors = await validate(authorData, { whitelist: true });
    if (errors.length) {
      throw new Error(`Некорректные данные автора: ${errors.map(({ property }) => property).join(', ')}`);
    }
    const offerData = plainToInstance(OfferFieldsDto, {
      ...offer,
      postDate: offer.postDate.toISOString(),
    });
    const offerErrors = await validate(offerData, { whitelist: true });
    if (offerErrors.length) {
      throw new Error(`Некорректные данные предложения: ${offerErrors.map(({ property }) => property).join(', ')}`);
    }

    const user = await this.userService.findOrCreate(authorData, salt);
    await this.offerService.create({
      ...offerData,
      authorId: user.id
    });
  }

  private static onCompleteImport(count: number) {
    console.info(`${count} строк импортировано`);
  }

  public async execute(fileName: string, ...parameters: string[]): Promise<void> {
    if (!fileName?.trim() || (parameters.length !== 0 && parameters.length !== 5)) {
      throw new Error('Использование: cli.js --import <path> [<login> <password> <host> <dbName> <salt>]');
    }

    config();
    const { DB_USER, DB_PASSWORD, DB_HOST, DB_NAME, DB_PORT, SALT } = process.env;
    const [login, password, host, dbName, salt] = parameters.length
      ? parameters
      : [DB_USER, DB_PASSWORD, DB_HOST, DB_NAME, SALT];
    const port = DB_PORT ?? (parameters.length ? DEFAULT_DB_PORT : undefined);
    if (!login || !password || !host || !dbName || !salt || !port) {
      throw new Error('Укажите DB_USER, DB_PASSWORD, DB_HOST, DB_PORT, DB_NAME и SALT в .env');
    }

    const fileReader = new TSVFileReader(fileName.trim());
    fileReader.on('line', this.onImportedLine.bind(this, salt));
    fileReader.on('end', ImportCommand.onCompleteImport);

    await this.databaseClient.connect(getMongoURI(login, password, host, port, dbName));
    try {
      await fileReader.read();
    } finally {
      await this.databaseClient.disconnect();
    }
  }
}
