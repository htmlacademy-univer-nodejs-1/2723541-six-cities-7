import { Type } from 'class-transformer';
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
  ValidateIf,
  IsString,
  IsUrl,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Amenity, HousingType } from '../../../types/index.js';
import { CityDto } from './city.dto.js';
import { LocationDto } from './location.dto.js';
import { UpdateOfferValidationMessage } from './update-offer.messages.js';

export class UpdateOfferDto {
  @ValidateIf((_dto, value) => value !== undefined)
  @IsString({ message: UpdateOfferValidationMessage.title.invalidFormat })
  @MinLength(10, { message: UpdateOfferValidationMessage.title.minLength })
  @MaxLength(100, { message: UpdateOfferValidationMessage.title.maxLength })
  public title?: string;

  @ValidateIf((_dto, value) => value !== undefined)
  @IsString({ message: UpdateOfferValidationMessage.description.invalidFormat })
  @MinLength(20, { message: UpdateOfferValidationMessage.description.minLength })
  @MaxLength(1024, { message: UpdateOfferValidationMessage.description.maxLength })
  public description?: string;

  @ValidateIf((_dto, value) => value !== undefined)
  @IsDateString({}, { message: UpdateOfferValidationMessage.postDate.invalidFormat })
  public postDate?: Date;

  @ValidateIf((_dto, value) => value !== undefined)
  @IsObject({ message: UpdateOfferValidationMessage.city.invalidFormat })
  @ValidateNested({ message: UpdateOfferValidationMessage.city.invalidFormat })
  @Type(() => CityDto)
  public city?: CityDto;

  @ValidateIf((_dto, value) => value !== undefined)
  @IsUrl({}, { message: UpdateOfferValidationMessage.previewImage.invalidFormat })
  public previewImage?: string;

  @ValidateIf((_dto, value) => value !== undefined)
  @IsArray({ message: UpdateOfferValidationMessage.images.invalidFormat })
  @ArrayMinSize(6, { message: UpdateOfferValidationMessage.images.invalidCount })
  @ArrayMaxSize(6, { message: UpdateOfferValidationMessage.images.invalidCount })
  @IsUrl({}, { each: true, message: UpdateOfferValidationMessage.images.invalidItem })
  public images?: string[];

  @ValidateIf((_dto, value) => value !== undefined)
  @IsBoolean({ message: UpdateOfferValidationMessage.isPremium.invalidFormat })
  public isPremium?: boolean;

  @ValidateIf((_dto, value) => value !== undefined)
  @IsEnum(HousingType, { message: UpdateOfferValidationMessage.housingType.invalid })
  public housingType?: HousingType;

  @ValidateIf((_dto, value) => value !== undefined)
  @IsInt({ message: UpdateOfferValidationMessage.roomsCount.invalidFormat })
  @Min(1, { message: UpdateOfferValidationMessage.roomsCount.minValue })
  @Max(8, { message: UpdateOfferValidationMessage.roomsCount.maxValue })
  public roomsCount?: number;

  @ValidateIf((_dto, value) => value !== undefined)
  @IsInt({ message: UpdateOfferValidationMessage.guestsCount.invalidFormat })
  @Min(1, { message: UpdateOfferValidationMessage.guestsCount.minValue })
  @Max(10, { message: UpdateOfferValidationMessage.guestsCount.maxValue })
  public guestsCount?: number;

  @ValidateIf((_dto, value) => value !== undefined)
  @IsInt({ message: UpdateOfferValidationMessage.price.invalidFormat })
  @Min(100, { message: UpdateOfferValidationMessage.price.minValue })
  @Max(100000, { message: UpdateOfferValidationMessage.price.maxValue })
  public price?: number;

  @ValidateIf((_dto, value) => value !== undefined)
  @IsArray({ message: UpdateOfferValidationMessage.amenities.invalidFormat })
  @ArrayMinSize(1, { message: UpdateOfferValidationMessage.amenities.empty })
  @ArrayUnique({ message: UpdateOfferValidationMessage.amenities.notUnique })
  @IsEnum(Amenity, { each: true, message: UpdateOfferValidationMessage.amenities.invalid })
  public amenities?: Amenity[];

  @ValidateIf((_dto, value) => value !== undefined)
  @IsObject({ message: UpdateOfferValidationMessage.location.invalidFormat })
  @ValidateNested({ message: UpdateOfferValidationMessage.location.invalidFormat })
  @Type(() => LocationDto)
  public location?: LocationDto;
}
