import { isDocument } from '@typegoose/typegoose';
import type { DocumentType } from '@typegoose/typegoose';
import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { inject, injectable } from 'inversify';
import { Types } from 'mongoose';
import { fillDTO } from '../../helpers/index.js';
import { Logger } from '../../libs/logger/index.js';
import {
  BaseController,
  DocumentExistsMiddleware,
  HttpError,
  HttpMethod,
  ValidateObjectIdMiddleware,
} from '../../libs/rest/index.js';
import type { OfferEntity, OfferService, ParamOfferId } from '../offer/index.js';
import { OfferListItemRdo } from '../offer/index.js';
import { Component } from '../../types/index.js';
import type { FavoriteService } from './favorite-service.interface.js';

@injectable()
export class FavoriteController extends BaseController {
  constructor(
    @inject(Component.Logger) protected readonly logger: Logger,
    @inject(Component.FavoriteService) private readonly favoriteService: FavoriteService,
    @inject(Component.OfferService) private readonly offerService: OfferService,
  ) {
    super(logger);
    this.logger.info('Register routes for FavoriteController...');

    this.addRoute({ path: '/', method: HttpMethod.Get, handler: this.index });
    this.addRoute({
      path: '/:offerId',
      method: HttpMethod.Put,
      handler: this.create,
      middlewares: [
        new ValidateObjectIdMiddleware('offerId'),
        new DocumentExistsMiddleware(this.offerService, 'Offer', 'offerId'),
      ],
    });

    this.addRoute({
      path: '/:offerId',
      method: HttpMethod.Delete,
      handler: this.delete,
      middlewares: [
        new ValidateObjectIdMiddleware('offerId'),
        new DocumentExistsMiddleware(this.offerService, 'Offer', 'offerId'),
      ],
    });
  }

  private getUserId(req: Request): string {
    const userId = req.get('X-User-Id');

    if (!userId || !Types.ObjectId.isValid(userId)) {
      throw new HttpError(
        StatusCodes.BAD_REQUEST,
        'X-User-Id header must contain a valid user ID.',
        'FavoriteController',
      );
    }

    return userId;
  }

  private toOfferListItemRdo(
    offer: DocumentType<OfferEntity> | null,
    isFavorite: boolean,
  ): OfferListItemRdo {
    if (!offer) {
      throw new Error('Offer disappeared after the existence check');
    }

    return fillDTO(OfferListItemRdo, {
      ...offer.toObject(),
      id: offer.id,
      isFavorite,
    });
  }

  public async index(req: Request, res: Response): Promise<void> {
    const userId = this.getUserId(req);
    const favorites = await this.favoriteService.findByUserId(userId);
    const offers = favorites
      .map((favorite) => favorite.offerId)
      .filter(isDocument)
      .map((offer) => this.toOfferListItemRdo(offer, true));

    this.ok(res, offers);
  }

  public async create(
    req: Request<ParamOfferId>,
    res: Response,
  ): Promise<void> {
    const userId = this.getUserId(req);
    const { params } = req;
    const { offerId } = params;
    const offer = await this.offerService.findById(offerId);

    await this.favoriteService.add({ userId, offerId });
    this.ok(res, this.toOfferListItemRdo(offer, true));
  }

  public async delete(
    req: Request<ParamOfferId>,
    res: Response,
  ): Promise<void> {
    const userId = this.getUserId(req);
    const { params } = req;
    const { offerId } = params;
    const offer = await this.offerService.findById(offerId);

    const favorite = await this.favoriteService.remove({ userId, offerId });

    if (!favorite) {
      throw new HttpError(
        StatusCodes.NOT_FOUND,
        `Offer with ID ${offerId} is not in favorites.`,
        'FavoriteController',
      );
    }

    this.ok(res, this.toOfferListItemRdo(offer, false));
  }
}
