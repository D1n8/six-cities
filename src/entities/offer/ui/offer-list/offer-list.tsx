import { memo } from 'react';
import classNames from 'classnames';
import type { Offer } from '../../../../types';
import OfferCard from '../offer-card';

type OfferListType = {
  offers: Offer[];
  isNear?: boolean;
  setActiveOfferId?: (id: string | null) => void;
};

function OfferList({ offers, isNear, setActiveOfferId }: OfferListType) {
  return (
    <div
      className={classNames(
        isNear ? 'near-places__list' : 'cities__places-list',
        'places__list',
        'tabs__content',
      )}
    >
      {offers.map((offer) => (
        <OfferCard
          offer={offer}
          isNear
          key={offer.id}
          setActiveOfferId={setActiveOfferId}
        />
      ))}
    </div>
  );
}

const MemoizedOfferList = memo(OfferList);

export default MemoizedOfferList;
