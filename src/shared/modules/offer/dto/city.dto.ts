import { Type } from 'class-transformer';
import { IsDefined, IsEnum, IsObject, ValidateBy, ValidateNested } from 'class-validator';
import { CITY_LOCATIONS } from '../offer.constant.js';
import { CityName } from '../../../types/index.js';
import { CreateOfferValidationMessage } from './create-offer.messages.js';
import { LocationDto } from './location.dto.js';

export class CityDto {
  @IsDefined()
  @IsEnum(CityName, { message: CreateOfferValidationMessage.city.invalidName })
  public name: CityName;

  @IsDefined()
  @IsObject({ message: CreateOfferValidationMessage.location.invalidFormat })
  @ValidateBy({
    name: 'matchesCityLocation',
    validator: {
      validate: (location: LocationDto, args) => {
        if (!args || !location) {
          return false;
        }
        const { name } = args.object as CityDto;
        const expected = CITY_LOCATIONS[name];
        return Boolean(expected &&
          location.latitude === expected.latitude && location.longitude === expected.longitude);
      },
    },
  }, { message: CreateOfferValidationMessage.city.invalidLocation })
  @ValidateNested({ message: CreateOfferValidationMessage.location.invalidFormat })
  @Type(() => LocationDto)
  public location: LocationDto;
}
