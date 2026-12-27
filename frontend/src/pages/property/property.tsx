import { Link, useParams } from 'react-router-dom';
import { useEffect } from 'react';

import ReviewList from '../../components/review-list/review-list';
import OfferMap from '../../components/map/map';
import Card from '../../components/card/card';
import { useAppDispatch, useAppSelector } from '../../hooks';
import {
  fetchOffer,
  fetchPremiumOffers,
  fetchComments,
  postComment,
  deleteOffer,
} from '../../store/action';
import Spinner from '../../components/spinner/spinner';
import { capitalize, getStarsWidth, pluralize } from '../../utils';
import { CommentAuth, Offer } from '../../types/types';
import { getIsAuthorized } from '../../store/user-process/selectors';
import {
  getIsOfferLoading,
  getPremiumOffers,
  getOffer,
  selectComments,
  getCommentStatus,
} from '../../store/site-data/selectors';
import { getUser } from '../../store/user-process/selectors';
import Bookmark from '../../components/bookmark/bookmark';
import { AppRoute } from '../../const';

const PropertyGallery = ({ images }: Pick<Offer, 'images'>) => {
  const imageCounts = new Map<string, number>();
  return (
    <div className="property__gallery-container container">
      <div className="property__gallery">
        {images.map((image) => {
          const count = (imageCounts.get(image) ?? 0) + 1;
          imageCounts.set(image, count);
          return (
            <div key={`${image}-${count}`} className="property__image-wrapper">
              <img className="property__image" src={image} alt="Studio" />
            </div>
          );
        })}
      </div>
    </div>
  );
};

const PropertyDetails = ({ rating, type, bedrooms, maxAdults, price, goods }: Offer) => (
  <>
    <div className="property__rating rating">
      <div className="property__stars rating__stars">
        <span style={{ width: getStarsWidth(rating) }} />
        <span className="visually-hidden">Rating</span>
      </div>
      <span className="property__rating-value rating__value">
        {rating}
      </span>
    </div>
    <ul className="property__features">
      <li className="property__feature property__feature--entire">
        {capitalize(type)}
      </li>
      <li className="property__feature property__feature--bedrooms">
        {bedrooms} {pluralize('Bedroom', bedrooms)}
      </li>
      <li className="property__feature property__feature--adults">
      Max {maxAdults} {pluralize('adult', maxAdults)}
      </li>
    </ul>
    <div className="property__price">
      <b className="property__price-value">€{price}</b>
      <span className="property__price-text">&nbsp;night</span>
    </div>
    <div className="property__inside">
      <h2 className="property__inside-title">What&apos;s inside</h2>
      {goods.length > 0 && (
        <ul className="property__inside-list">
          {goods.map((good) => (
            <li key={good} className="property__inside-item">
              {good}
            </li>
          ))}
        </ul>
      )}
    </div>
  </>
);

const HostInfo = ({ host }: { host: NonNullable<Offer['host']> }) => (
  <>
    <h2 className="property__host-title">Meet the host</h2>
    <div className="property__host-user user">
      <div
        className={`property__avatar-wrapper${
          host.isPro ? ' property__avatar-wrapper--pro' : ''
        } user__avatar-wrapper`}
      >
        <img
          className="property__avatar user__avatar"
          src={host.avatarUrl}
          width={74}
          height={74}
          alt={host.name}
        />
      </div>
      <span className="property__user-name">{host.name}</span>
      {host.isPro && (
        <span className="property__user-status">Pro</span>
      )}
    </div>
  </>
);

const PropertyHost = ({ host, description }: Pick<Offer, 'host' | 'description'>) => (
  <div className="property__host">
    {host ? <HostInfo host={host} /> : <p>Host information is unavailable.</p>}
    <div className="property__description">
      <p className="property__text">{description}</p>
    </div>
  </div>
);

const Property = (): JSX.Element | null => {
  const params = useParams();
  const dispatch = useAppDispatch();
  const isAuthorized = useAppSelector(getIsAuthorized);
  const isOfferLoading = useAppSelector(getIsOfferLoading);
  const user = useAppSelector(getUser);
  const offer = useAppSelector(getOffer);
  const premiumOffers = useAppSelector(getPremiumOffers).filter((item) => item.id !== offer?.id);
  const comments = useAppSelector(selectComments);
  const commentStatus = useAppSelector(getCommentStatus);

  useEffect(() => {
    const { id } = params;
    if (id) {
      dispatch(fetchOffer(id));
      dispatch(fetchComments(id));
    }
  }, [params, dispatch]);

  useEffect(() => {
    if (offer) {
      dispatch(fetchPremiumOffers(offer.city.name));
    }
  }, [dispatch, offer]);

  if (isOfferLoading) {
    return <Spinner />;
  }

  if (!offer) {
    return (
      <main className="page__main container">
        <p>Unable to load this offer.</p>
        <Link to={AppRoute.Root}>Back to offers</Link>
      </main>
    );
  }

  const {
    id,
    images,
    isPremium,
    isFavorite,
    title,
    host,
    description,
    city,
    location,
  } = offer;
  const isAuthor = isAuthorized && host?.email === user;
  const locations = premiumOffers.map(
    ({ id: premiumId, location: premiumLocation }) => ({
      id: premiumId,
      ...premiumLocation,
    })
  );
  locations.push({ id, ...location });

  const handleDeleteClick = () => {
    dispatch(deleteOffer(id));
  };

  const handleFormSubmit = (formData: Omit<CommentAuth, 'id'>) => {
    dispatch(postComment({ id, ...formData }));
  };

  return (
    <div className="page">
      <main className="page__main page__main--property">
        <section className="property">
          <PropertyGallery images={images} />
          <div className="property__container container">
            <div className="property__wrapper">
              {isPremium && (
                <div className="property__mark">
                  <span>Premium</span>
                </div>
              )}
              <div className="property__name-wrapper">
                <h1 className="property__name">{title}</h1>
                <Bookmark id={id} isActive={isFavorite} place="property" />
              </div>
              {isAuthor && (
                <div className="property__controls">
                  <Link
                    to={`${AppRoute.Property}/${id}${AppRoute.Edit}`}
                    className="property__edit-link"
                  >
                    Edit
                  </Link>
                  <button
                    className="property__delete-button"
                    type="button"
                    onClick={handleDeleteClick}
                  >
                    Delete
                  </button>
                </div>
              )}
              <PropertyDetails {...offer} />
              <PropertyHost host={host} description={description} />
              <ReviewList
                reviews={comments}
                isAuthorized={isAuthorized}
                onSubmit={handleFormSubmit}
                submitStatus={commentStatus}
              />
            </div>
          </div>
          <OfferMap
            city={city}
            locations={locations}
            activeOffer={id}
            place="property"
          />
        </section>
        <div className="container">
          <section className="near-places places">
            <h2 className="near-places__title">
              Premium offers
            </h2>
            <div className="near-places__list places__list">
              {premiumOffers.map((premiumOffer) => (
                <Card
                  key={premiumOffer.id}
                  {...premiumOffer}
                  classPrefix="near-places"
                />
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

export default Property;
