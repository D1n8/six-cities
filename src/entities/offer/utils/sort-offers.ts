import type { Offer } from '../../../types';
import type { SortType } from '../consts/sorting';

export function sortOffers(offers: Offer[], sortType: SortType): Offer[] {
  switch (sortType) {
    case 'Price: low to high':
      return [...offers].sort((first, second) => first.price - second.price);
    case 'Price: high to low':
      return [...offers].sort((first, second) => second.price - first.price);
    case 'Top rated first':
      return [...offers].sort((first, second) => second.rating - first.rating);
    default:
      return offers;
  }
}
