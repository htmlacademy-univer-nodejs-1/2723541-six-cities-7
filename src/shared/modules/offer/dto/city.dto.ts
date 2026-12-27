import { Type } from 'class-transformer';
import { IsDefined, IsEnum, IsObject, ValidateNested } from 'class-validator';
import { CityName } from '../../../types/index.js';
import { CreateOfferValidationMessage } from './create-offer.messages.js';
import { LocationDto } from './location.dto.js';

export class CityDto {
  @IsDefined()
  @IsEnum(CityName, { message: CreateOfferValidationMessage.city.invalidName })
  public name: CityName;

  @IsDefined()
  @IsObject({ message: CreateOfferValidationMessage.location.invalidFormat })
  @ValidateNested({ message: CreateOfferValidationMessage.location.invalidFormat })
  @Type(() => LocationDto)
  public location: LocationDto;
}
