import { DocumentType, types } from '@typegoose/typegoose';
import { inject, injectable } from 'inversify';
import { Types } from 'mongoose';
import { Logger } from '../../libs/logger/index.js';
import { CityName, Component, SortType } from '../../types/index.js';
import { CreateOfferDto } from './dto/create-offer.dto.js';
import type { UpdateOfferData } from './dto/update-offer.dto.js';
import { OfferService } from './offer-service.interface.js';
import { OfferEntity } from './offer.entity.js';
import { DEFAULT_OFFER_COUNT, DEFAULT_PREMIUM_OFFER_COUNT, DEFAULT_RATING, RATING_LIMITS } from './offer.constant.js';
import type { CommentEntity } from '../comment/index.js';
import type { FavoriteEntity } from '../favorite/index.js';

@injectable()
export class DefaultOfferService implements OfferService {
  constructor(
    @inject(Component.Logger) private readonly logger: Logger,
    @inject(Component.OfferModel) private readonly offerModel: types.ModelType<OfferEntity>,
    @inject(Component.CommentModel) private readonly commentModel: types.ModelType<CommentEntity>,
    @inject(Component.FavoriteModel) private readonly favoriteModel: types.ModelType<FavoriteEntity>
  ) {}

  public async create(dto: CreateOfferDto): Promise<DocumentType<OfferEntity>> {
    const { authorId, ...offerData } = dto;
    const createdOffer = await this.offerModel.create({
      ...offerData,
      author: authorId,
      rating: DEFAULT_RATING,
      commentCount: 0,
    });
    this.logger.info(`Created offer with ID: ${createdOffer._id}`);
    return createdOffer;
  }

  public async findById(offerId: string): Promise<DocumentType<OfferEntity> | null> {
    const foundOffer = await this.offerModel
      .findById(offerId)
      .populate(['author'])
      .exec();
    if (foundOffer) {
      this.logger.info(`Found offer with ID: ${foundOffer._id}`);
    } else {
      this.logger.warn(`Offer with ID: ${offerId} not found`);
    }
    return foundOffer ?? null;
  }

  public async exists(documentId: string): Promise<boolean> {
    return (await this.offerModel.exists({ _id: documentId })) !== null;
  }

  find(limit?: number | undefined): Promise<DocumentType<OfferEntity>[]> {
    return this.offerModel
      .find()
      .populate(['author'])
      .sort({ postDate: SortType.Down })
      .limit(limit ?? DEFAULT_OFFER_COUNT)
      .exec();
  }

  updateById(offerId: string, dto: UpdateOfferData): Promise<DocumentType<OfferEntity> | null> {
    return this.offerModel
      .findByIdAndUpdate(offerId, dto, { new: true, runValidators: true })
      .populate(['author'])
      .exec();
  }

  async deleteById(offerId: string): Promise<DocumentType<OfferEntity> | null> {
    const deletedOffer = await this.offerModel
      .findByIdAndDelete(offerId)
      .exec();

    if (deletedOffer) {
      await this.commentModel
        .deleteMany({ offerId })
        .exec();

      await this.favoriteModel
        .deleteMany({ offerId })
        .exec();

      this.logger.info(
        `Deleted offer with ID: ${offerId}, its comments and favorite records`
      );
    }

    return deletedOffer;
  }

  public findPremium(city: CityName): Promise<DocumentType<OfferEntity>[]> {
    return this.offerModel
      .find({
        'city.name': city,
        isPremium: true,
      })
      .populate(['author'])
      .sort({ postDate: SortType.Down })
      .limit(DEFAULT_PREMIUM_OFFER_COUNT)
      .exec();
  }

  public async updateRatingAndCommentCount(offerId: string): Promise<void> {
    const [stats] = await this.commentModel.aggregate<{ count: number; sum: number }>([
      { $match: { offerId: new Types.ObjectId(offerId) } },
      { $group: { _id: null, count: { $sum: 1 }, sum: { $sum: '$rating' } } },
    ]).exec();

    if (!stats) {
      return;
    }

    const rating = Number((stats.sum / stats.count).toFixed(RATING_LIMITS.digits));
    // A slower request must not overwrite a newer count and rating.
    await this.offerModel.updateOne(
      { _id: offerId, commentCount: { $lte: stats.count } },
      { $set: { rating, commentCount: stats.count } },
    ).exec();
  }
}
