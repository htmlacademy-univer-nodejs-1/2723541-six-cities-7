import type { DocumentType } from '@typegoose/typegoose';
import type { Request, Response } from 'express';
import { inject, injectable } from 'inversify';
import { fillDTO } from '../../helpers/index.js';
import { Logger } from '../../libs/logger/index.js';
import {
  BaseController,
  HttpMethod,
  ValidateObjectIdMiddleware,
  ValidateDtoMiddleware,
  DocumentExistsMiddleware,
} from '../../libs/rest/index.js';
import { CityName, Component } from '../../types/index.js';
import type { OfferService } from './offer-service.interface.js';
import type { OfferEntity } from './offer.entity.js';
import type {
  CreateOfferRequest,
  GetOffersRequest,
} from './offer-request.type.js';
import { UpdateOfferDto } from './dto/update-offer.dto.js';
import { OfferListItemRdo } from './rdo/offer-list-item.rdo.js';
import { OfferRdo } from './rdo/offer.rdo.js';
import type { ParamOfferId } from './type/param-offerid.type.js';
import { CommentRdo, CommentService } from '../comment/index.js';
import { CreateOfferDto } from './dto/create-offer.dto.js';

@injectable()
export class OfferController extends BaseController {
  constructor(
    @inject(Component.Logger) protected readonly logger: Logger,
    @inject(Component.OfferService) private readonly offerService: OfferService,
    @inject(Component.CommentService) private readonly commentService: CommentService,
  ) {
    super(logger);
    this.logger.info('Register routes for OfferController...');

    this.addRoute({ path: '/premium/:city', method: HttpMethod.Get, handler: this.indexPremium });
    this.addRoute({ path: '/', method: HttpMethod.Get, handler: this.index });
    this.addRoute({
      path: '/',
      method: HttpMethod.Post,
      handler: this.create,
      middlewares: [new ValidateDtoMiddleware(CreateOfferDto)]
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
        new ValidateObjectIdMiddleware('offerId'),
        new ValidateDtoMiddleware(UpdateOfferDto),
        new DocumentExistsMiddleware(this.offerService, 'Offer', 'offerId'),
      ]
    });
    this.addRoute({
      path: '/:offerId',
      method: HttpMethod.Delete,
      handler: this.delete,
      middlewares: [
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

  private toOfferRdo(offer: DocumentType<OfferEntity> | null): OfferRdo {
    if (!offer) {
      throw new Error('Offer disappeared after the existence check');
    }

    return fillDTO(OfferRdo, {
      ...offer.toObject(),
      id: offer.id,
      isFavorite: false,
    });
  }

  private toOfferListItemRdo(offer: DocumentType<OfferEntity>): OfferListItemRdo {
    return fillDTO(OfferListItemRdo, {
      ...offer.toObject(),
      id: offer.id,
      isFavorite: false,
    });
  }

  public async index({ query }: GetOffersRequest, res: Response): Promise<void> {
    const parsedLimit = query.limit ? Number.parseInt(query.limit, 10) : undefined;
    const limit = parsedLimit && parsedLimit > 0 ? parsedLimit : undefined;
    const offers = await this.offerService.find(limit);

    this.ok(res, offers.map((offer) => this.toOfferListItemRdo(offer)));
  }

  public async create({ body }: CreateOfferRequest, res: Response): Promise<void> {
    const offer = await this.offerService.create(body);
    await offer.populate('author');

    this.created(res, this.toOfferRdo(offer));
  }

  public async show(
    { params }: Request<ParamOfferId>,
    res: Response,
  ): Promise<void> {
    const { offerId } = params;
    const offer = await this.offerService.findById(offerId);

    this.ok(res, this.toOfferRdo(offer));
  }

  public async update(
    { params, body }: Request<ParamOfferId, unknown, UpdateOfferDto>,
    res: Response,
  ): Promise<void> {
    const { offerId } = params;
    const offer = await this.offerService.updateById(offerId, body);

    this.ok(res, this.toOfferRdo(offer));
  }

  public async delete(
    { params }: Request<ParamOfferId>,
    res: Response,
  ): Promise<void> {
    const { offerId } = params;
    await this.offerService.deleteById(offerId);

    this.noContent(res);
  }

  public async indexPremium(req: Request, res: Response): Promise<void> {
    const city = String(req.params.city) as CityName;
    const offers = await this.offerService.findPremium(city);
    this.ok(res, offers.map((offer) => this.toOfferListItemRdo(offer)));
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
