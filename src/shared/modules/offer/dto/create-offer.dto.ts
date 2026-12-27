import { OfferFieldsDto } from './offer-fields.dto.js';

export class CreateOfferDto extends OfferFieldsDto {
  public authorId: string;
}
