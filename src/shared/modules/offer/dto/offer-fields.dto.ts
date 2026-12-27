import { Transform, Type } from 'class-transformer';
import { trimText } from '../../../helpers/common.js';
import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsObject,
  IsString,
  IsUrl,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Amenity, HousingType } from '../../../types/index.js';
import { OFFER_LIMITS } from '../offer.constant.js';
import { CityDto } from './city.dto.js';
import { CreateOfferValidationMessage } from './create-offer.messages.js';
import { LocationDto } from './location.dto.js';

export class OfferFieldsDto {
  @Transform(trimText)
  @IsString({ message: CreateOfferValidationMessage.title.invalidFormat })
  @MinLength(OFFER_LIMITS.title.min, { message: CreateOfferValidationMessage.title.minLength })
  @MaxLength(OFFER_LIMITS.title.max, { message: CreateOfferValidationMessage.title.maxLength })
  public title: string;

  @Transform(trimText)
  @IsString({ message: CreateOfferValidationMessage.description.invalidFormat })
  @MinLength(OFFER_LIMITS.description.min, { message: CreateOfferValidationMessage.description.minLength })
  @MaxLength(OFFER_LIMITS.description.max, { message: CreateOfferValidationMessage.description.maxLength })
  public description: string;

  @IsDateString({ strict: true }, { message: CreateOfferValidationMessage.postDate.invalidFormat })
  public postDate: string;

  @IsObject({ message: CreateOfferValidationMessage.city.invalidFormat })
  @ValidateNested({ message: CreateOfferValidationMessage.city.invalidFormat })
  @Type(() => CityDto)
  public city: CityDto;

  @IsUrl({}, { message: CreateOfferValidationMessage.previewImage.invalidFormat })
  public previewImage: string;

  @IsArray({ message: CreateOfferValidationMessage.images.invalidFormat })
  @ArrayMinSize(OFFER_LIMITS.images.min, { message: CreateOfferValidationMessage.images.invalidCount })
  @ArrayMaxSize(OFFER_LIMITS.images.max, { message: CreateOfferValidationMessage.images.invalidCount })
  @IsUrl({}, { each: true, message: CreateOfferValidationMessage.images.invalidItem })
  public images: string[];

  @IsBoolean({ message: CreateOfferValidationMessage.isPremium.invalidFormat })
  public isPremium: boolean;

  @IsEnum(HousingType, { message: CreateOfferValidationMessage.housingType.invalid })
  public housingType: HousingType;

  @IsInt({ message: CreateOfferValidationMessage.roomsCount.invalidFormat })
  @Min(OFFER_LIMITS.roomsCount.min, { message: CreateOfferValidationMessage.roomsCount.minValue })
  @Max(OFFER_LIMITS.roomsCount.max, { message: CreateOfferValidationMessage.roomsCount.maxValue })
  public roomsCount: number;

  @IsInt({ message: CreateOfferValidationMessage.guestsCount.invalidFormat })
  @Min(OFFER_LIMITS.guestsCount.min, { message: CreateOfferValidationMessage.guestsCount.minValue })
  @Max(OFFER_LIMITS.guestsCount.max, { message: CreateOfferValidationMessage.guestsCount.maxValue })
  public guestsCount: number;

  @IsInt({ message: CreateOfferValidationMessage.price.invalidFormat })
  @Min(OFFER_LIMITS.price.min, { message: CreateOfferValidationMessage.price.minValue })
  @Max(OFFER_LIMITS.price.max, { message: CreateOfferValidationMessage.price.maxValue })
  public price: number;

  @IsArray({ message: CreateOfferValidationMessage.amenities.invalidFormat })
  @ArrayMinSize(OFFER_LIMITS.amenities.min, { message: CreateOfferValidationMessage.amenities.empty })
  @ArrayUnique({ message: CreateOfferValidationMessage.amenities.notUnique })
  @IsEnum(Amenity, { each: true, message: CreateOfferValidationMessage.amenities.invalid })
  public amenities: Amenity[];

  @IsObject({ message: CreateOfferValidationMessage.location.invalidFormat })
  @ValidateNested({ message: CreateOfferValidationMessage.location.invalidFormat })
  @Type(() => LocationDto)
  public location: LocationDto;
}
