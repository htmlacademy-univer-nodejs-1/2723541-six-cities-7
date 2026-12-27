import { isDocument } from '@typegoose/typegoose';
import type { DocumentType } from '@typegoose/typegoose';
import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { inject, injectable } from 'inversify';
import { fillDTO } from '../../helpers/index.js';
import { Logger } from '../../libs/logger/index.js';
import {
  BaseController,
  HttpError,
  HttpMethod,
  ValidateObjectIdMiddleware,
  ValidateDtoMiddleware,
  DocumentExistsMiddleware,
  PrivateRouteMiddleware,
} from '../../libs/rest/index.js';
import { CityName, Component } from '../../types/index.js';
import type { OfferService } from './offer-service.interface.js';
import type { OfferEntity } from './offer.entity.js';
import type {
  CreateOfferRequest,
  GetOffersRequest,
} from './offer-request.type.js';
import { UpdateOfferDto, UpdateOfferData } from './dto/update-offer.dto.js';
import { OfferListItemRdo } from './rdo/offer-list-item.rdo.js';
import { OfferRdo } from './rdo/offer.rdo.js';
import type { ParamOfferId } from './type/param-offerid.type.js';
import { CommentRdo, CommentService } from '../comment/index.js';
import { CreateOfferDto } from './dto/create-offer.dto.js';
import type { FavoriteService } from '../favorite/index.js';
import { getTokenPayload } from '../auth/index.js';

@injectable()
export class OfferController extends BaseController {
  constructor(
    @inject(Component.Logger) protected readonly logger: Logger,
    @inject(Component.OfferService) private readonly offerService: OfferService,
    @inject(Component.CommentService) private readonly commentService: CommentService,
    @inject(Component.FavoriteService) private readonly favoriteService: FavoriteService,
  ) {
    super(logger);
    this.logger.info('Register routes for OfferController...');

    this.addRoute({ path: '/premium/:city', method: HttpMethod.Get, handler: this.indexPremium });
    this.addRoute({ path: '/', method: HttpMethod.Get, handler: this.index });
    this.addRoute({
      path: '/',
      method: HttpMethod.Post,
      handler: this.create,
      middlewares: [
        new PrivateRouteMiddleware(),
        new ValidateDtoMiddleware(CreateOfferDto)
      ]
    });
    this.addRoute({
      path: '/:offerId',
      method: HttpMethod.Get,
      handler: this.show,
      middlewares: [
        new ValidateObjectIdMiddleware('offerId'),
        new DocumentExistsMiddleware(this.offerService, 'Offer', 'offerId'),
      ]
    });
    this.addRoute({
      path: '/:offerId',
      method: HttpMethod.Patch,
      handler: this.update,
      middlewares: [
        new PrivateRouteMiddleware(),
        new ValidateObjectIdMiddleware('offerId'),
        new ValidateDtoMiddleware(UpdateOfferDto, true),
        new DocumentExistsMiddleware(this.offerService, 'Offer', 'offerId'),
      ]
    });
    this.addRoute({
      path: '/:offerId',
      method: HttpMethod.Delete,
      handler: this.delete,
      middlewares: [
        new PrivateRouteMiddleware(),
        new ValidateObjectIdMiddleware('offerId'),
        new DocumentExistsMiddleware(this.offerService, 'Offer', 'offerId'),
      ]
    });
    this.addRoute({
      path: '/:offerId/comments',
      method: HttpMethod.Get,
      handler: this.getComments,
      middlewares: [
        new ValidateObjectIdMiddleware('offerId'),
        new DocumentExistsMiddleware(this.offerService, 'Offer', 'offerId'),
      ]
    });
  }

  private static toOfferRdo(
    offer: DocumentType<OfferEntity> | null,
    isFavorite = false,
  ): OfferRdo {
    if (!offer) {
      throw new Error('Offer disappeared after the existence check');
    }

    return fillDTO(OfferRdo, {
      ...offer.toObject(),
      id: offer.id,
      isFavorite,
    });
  }

  private static toOfferListItemRdo(
    offer: DocumentType<OfferEntity>,
    isFavorite = false,
  ): OfferListItemRdo {
    return fillDTO(OfferListItemRdo, {
      ...offer.toObject(),
      id: offer.id,
      isFavorite,
    });
  }

  private async getFavoriteOfferIds(userId?: string): Promise<Set<string>> {
    if (!userId) {
      return new Set<string>();
    }

    const favorites = await this.favoriteService.findByUserId(userId);
    return new Set(favorites.map(({ offerId }) =>
      isDocument(offerId) ? offerId.id : String(offerId)
    ));
  }

  private async ensureOfferOwner(offerId: string, userId: string): Promise<void> {
    const offer = await this.offerService.findById(offerId);

    if (!offer) {
      throw new HttpError(
        StatusCodes.NOT_FOUND,
        `Offer with ID ${offerId} not found.`,
        'OfferController',
      );
    }

    const authorId = isDocument(offer.author) ? offer.author.id : String(offer.author);

    if (authorId !== userId) {
      throw new HttpError(
        StatusCodes.FORBIDDEN,
        'Only the offer author can modify or delete it.',
        'OfferController',
      );
    }
  }

  public async index(req: GetOffersRequest, res: Response): Promise<void> {
    const { query } = req;
    const limit = query.limit === undefined ? undefined : Number(query.limit);
    if (limit !== undefined && (
      typeof query.limit !== 'string' || !/^\d+$/.test(query.limit) ||
      !Number.isSafeInteger(limit) || limit < 1
    )) {
      throw new HttpError(StatusCodes.BAD_REQUEST, 'Limit must be a positive integer.', 'OfferController');
    }
    const offers = await this.offerService.find(limit);
    const favoriteOfferIds = await this.getFavoriteOfferIds(req.tokenPayload?.id);

    this.ok(res, offers.map((offer) =>
      OfferController.toOfferListItemRdo(offer, favoriteOfferIds.has(offer.id))
    ));
  }

  public async create(req: CreateOfferRequest, res: Response): Promise<void> {
    const { id: authorId } = getTokenPayload(req);
    const offer = await this.offerService.create({ ...req.body, authorId });
    await offer.populate('author');

    this.created(res, OfferController.toOfferRdo(offer));
  }

  public async show(
    req: Request<ParamOfferId>,
    res: Response,
  ): Promise<void> {
    const { params } = req;
    const { offerId } = params;
    const offer = await this.offerService.findById(offerId);
    const isFavorite = req.tokenPayload
      ? await this.favoriteService.exists({ userId: req.tokenPayload.id, offerId })
      : false;

    this.ok(res, OfferController.toOfferRdo(offer, isFavorite));
  }

  public async update(
    req: Request<ParamOfferId, unknown, UpdateOfferData>,
    res: Response,
  ): Promise<void> {
    const { params, body } = req;
    const { offerId } = params;
    const { id: userId } = getTokenPayload(req);
    await this.ensureOfferOwner(offerId, userId);
    const offer = await this.offerService.updateById(offerId, body);
    const isFavorite = await this.favoriteService.exists({ userId, offerId });

    this.ok(res, OfferController.toOfferRdo(offer, isFavorite));
  }

  public async delete(
    req: Request<ParamOfferId>,
    res: Response,
  ): Promise<void> {
    const { params } = req;
    const { offerId } = params;
    const { id: userId } = getTokenPayload(req);
    await this.ensureOfferOwner(offerId, userId);
    await this.offerService.deleteById(offerId);

    this.noContent(res);
  }

  public async indexPremium(req: Request, res: Response): Promise<void> {
    const city = req.params.city as CityName;
    if (!Object.values(CityName).includes(city)) {
      throw new HttpError(StatusCodes.BAD_REQUEST, 'Unknown city.', 'OfferController');
    }
    const offers = await this.offerService.findPremium(city);
    const favoriteOfferIds = await this.getFavoriteOfferIds(req.tokenPayload?.id);
    this.ok(res, offers.map((offer) =>
      OfferController.toOfferListItemRdo(offer, favoriteOfferIds.has(offer.id))
    ));
  }

  public async getComments(
    { params }: Request<ParamOfferId>,
    res: Response,
  ): Promise<void> {
    const { offerId } = params;
    const comments = await this.commentService.findByOfferId(offerId);

    this.ok(
      res,
      comments.map((comment) => fillDTO(CommentRdo, {
        ...comment.toObject(),
        id: comment.id,
      })),
    );
  }
}
