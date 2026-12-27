import { FormEvent, useCallback, useState } from 'react';
import Select from 'react-select';

import { City, NewOffer, Offer, Type } from '../../types/types';

import LocationPicker from '../location-picker/location-picker';
import { CITIES, CityLocation, GOODS, TYPES } from '../../const';
import { capitalize } from '../../utils';
import { toast } from 'react-toastify';

const OFFER_LIMITS = {
  title: { min: 10, max: 100 },
  description: { min: 20, max: 1024 },
  price: { min: 100, max: 100000 },
  bedrooms: { min: 1, max: 8 },
  maxAdults: { min: 1, max: 10 },
  images: 6,
} as const;

enum FormFieldName {
  Title = 'title',
  Description = 'description',
  CityName = 'cityName',
  PreviewImage = 'previewImage',
  Images = 'images',
  IsPremium = 'isPremium',
  HousingType = 'type',
  Bedrooms = 'bedrooms',
  MaxAdults = 'maxAdults',
  Price = 'price',
  Good = 'good-',
}

const getGoods = (
  entries: IterableIterator<[string, FormDataEntryValue]>
): string[] => {
  const chosenGoods: string[] = [];
  for (const entry of entries) {
    if (entry[0].startsWith(FormFieldName.Good)) {
      chosenGoods.push(entry[0].slice(FormFieldName.Good.length));
    }
  }
  return chosenGoods;
};

const getCity = (cityName: FormDataEntryValue | null): City => {
  const name = String(cityName);
  if (cityName && CITIES.includes(name)) {
    return {
      name,
      location: CityLocation[name],
    };
  }

  return { name: CITIES[0], location: CityLocation[CITIES[0]] };
};

const OfferDetails = ({ title, isPremium, description, previewImage }: NewOffer) => (
  <>
    <fieldset className="title-fieldset">
      <div className="form__input-wrapper">
        <label htmlFor="title" className="title-fieldset__label">
          Title
        </label>
        <input
          className="form__input title-fieldset__text-input"
          placeholder="Title"
          name={FormFieldName.Title}
          id="title"
          minLength={OFFER_LIMITS.title.min}
          maxLength={OFFER_LIMITS.title.max}
          required
          defaultValue={title}
        />
      </div>
      <div className="title-fieldset__checkbox-wrapper">
        <input
          className="form__input"
          type="checkbox"
          name={FormFieldName.IsPremium}
          id="isPremium"
          defaultChecked={isPremium}
        />
        <label htmlFor="isPremium" className="title-fieldset__checkbox-label">
          Premium
        </label>
      </div>
    </fieldset>
    <div className="form__input-wrapper">
      <label htmlFor="description" className="offer-form__label">
        Description
      </label>
      <textarea
        className="form__input offer-form__textarea"
        placeholder="Description"
        name={FormFieldName.Description}
        id="description"
        minLength={OFFER_LIMITS.description.min}
        maxLength={OFFER_LIMITS.description.max}
        required
        defaultValue={description}
      />
    </div>
    <div className="form__input-wrapper">
      <label htmlFor="previewImage" className="offer-form__label">
        Preview Image
      </label>
      <input
        className="form__input offer-form__text-input"
        type="url"
        placeholder="Preview image"
        name={FormFieldName.PreviewImage}
        id="previewImage"
        required
        defaultValue={previewImage}
      />
    </div>
  </>
);

const OfferPhotos = ({ images }: NewOffer) => (
  <>
    {Array.from({ length: OFFER_LIMITS.images }, (_, index) => (
      <div className="form__input-wrapper" key={index}>
        <label htmlFor={`image-${index}`} className="offer-form__label">
          Photo {index + 1}
        </label>
        <input
          className="form__input offer-form__text-input"
          type="url"
          name={FormFieldName.Images}
          id={`image-${index}`}
          required
          defaultValue={images[index]}
        />
      </div>
    ))}
  </>
);

const OfferParameters = ({ type, price, bedrooms, maxAdults }: NewOffer) => (
  <fieldset className="type-fieldset">
    <div className="form__input-wrapper">
      <label htmlFor="type" className="type-fieldset__label">
          Type
      </label>
      <Select
        className="type-fieldset__select"
        classNamePrefix="react-select"
        name={FormFieldName.HousingType}
        id="type"
        defaultValue={{ value: type, label: capitalize(type) }}
        options={TYPES.map((typeItem) => ({
          value: typeItem,
          label: capitalize(typeItem),
        }))}
      />
    </div>
    <div className="form__input-wrapper">
      <label htmlFor="price" className="type-fieldset__label">
          Price
      </label>
      <input
        className="form__input type-fieldset__number-input"
        type="number"
        placeholder="100"
        name={FormFieldName.Price}
        id="price"
        required
        min={OFFER_LIMITS.price.min}
        max={OFFER_LIMITS.price.max}
        defaultValue={price}
      />
    </div>
    <div className="form__input-wrapper">
      <label htmlFor="bedrooms" className="type-fieldset__label">
          Bedrooms
      </label>
      <input
        className="form__input type-fieldset__number-input"
        type="number"
        placeholder="1"
        name={FormFieldName.Bedrooms}
        id="bedrooms"
        min={OFFER_LIMITS.bedrooms.min}
        max={OFFER_LIMITS.bedrooms.max}
        required
        step={1}
        defaultValue={bedrooms}
      />
    </div>
    <div className="form__input-wrapper">
      <label htmlFor="maxAdults" className="type-fieldset__label">
          Max adults
      </label>
      <input
        className="form__input type-fieldset__number-input"
        type="number"
        placeholder="1"
        name={FormFieldName.MaxAdults}
        id="maxAdults"
        min={OFFER_LIMITS.maxAdults.min}
        max={OFFER_LIMITS.maxAdults.max}
        required
        step={1}
        defaultValue={maxAdults}
      />
    </div>
  </fieldset>
);

const OfferAmenities = ({ goods: chosenGoods }: NewOffer) => (
  <fieldset className="goods-list">
    <h2 className="goods-list__title">Goods</h2>
    <ul className="goods-list__list">
      {GOODS.map((good) => (
        <li key={good} className="goods-list__item">
          <input
            type="checkbox"
            id={good}
            name={`${FormFieldName.Good}${good}`}
            defaultChecked={chosenGoods.includes(good)}
          />
          <label className="goods-list__label" htmlFor={good}>
            {good}
          </label>
        </li>
      ))}
    </ul>
  </fieldset>
);

type OfferFormProps<T> = {
  offer: T;
  onSubmit: (offerData: T) => void;
};

const OfferForm = <T extends Offer | NewOffer>({
  offer,
  onSubmit,
}: OfferFormProps<T>): JSX.Element => {
  const { city, location } = offer;
  const [chosenLocation, setChosenLocation] = useState(location);
  const [chosenCity, setChosenCity] = useState(city);

  const handleCityChange = (value: keyof typeof CityLocation) => {
    setChosenCity(getCity(value));
    setChosenLocation(CityLocation[value]);
  };

  const handleLocationChange = useCallback(
    ({ lat, lng }: { lat: number; lng: number }) => {
      setChosenLocation({ latitude: lat, longitude: lng });
    },
    []
  );

  const handleFormSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    const goods = getGoods(formData.entries());
    if (!goods.length) {
      toast.warn('Select at least one amenity.');
      return;
    }
    const data = {
      ...offer,
      title: String(formData.get(FormFieldName.Title)),
      description: String(formData.get(FormFieldName.Description)),
      city: getCity(formData.get(FormFieldName.CityName)),
      previewImage: String(formData.get(FormFieldName.PreviewImage)),
      images: formData.getAll(FormFieldName.Images).map(String),
      isPremium: Boolean(formData.get(FormFieldName.IsPremium)),
      type: formData.get(FormFieldName.HousingType) as Type,
      bedrooms: Number(formData.get(FormFieldName.Bedrooms)),
      maxAdults: Number(formData.get(FormFieldName.MaxAdults)),
      price: Number(formData.get(FormFieldName.Price)),
      goods,
      location: chosenLocation,
    };

    onSubmit(data);
  };

  return (
    <form
      className="form offer-form"
      action="#"
      method="post"
      onSubmit={handleFormSubmit}
    >
      <OfferDetails {...offer} />
      <OfferPhotos {...offer} />
      <OfferParameters {...offer} />
      <OfferAmenities {...offer} />
      <div className="form__input-wrapper location-picker">
        <label htmlFor="cityName" className="location-picker__label">
          Location
        </label>
        <Select
          className="location-picker__select"
          classNamePrefix="react-select"
          name={FormFieldName.CityName}
          id="cityName"
          defaultValue={{ value: city.name, label: city.name }}
          options={CITIES.map((cityItem) => ({
            value: cityItem,
            label: cityItem,
          }))}
          onChange={(evt) => {
            if (evt) {
              handleCityChange(evt.value);
            }
          }}
        />
      </div>
      <LocationPicker
        city={chosenCity}
        onChange={handleLocationChange}
        location={chosenLocation}
      />
      <button className="form__submit button" type="submit">
        Save
      </button>
    </form>
  );
};

export default OfferForm;
