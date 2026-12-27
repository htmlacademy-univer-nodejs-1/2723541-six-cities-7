import { OfferFieldsDto } from './offer-fields.dto.js';

export class UpdateOfferDto extends OfferFieldsDto {}

export type UpdateOfferData = Partial<UpdateOfferDto>;
