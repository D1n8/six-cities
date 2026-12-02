import type { City, Offer, Point, Points } from '../types';
import { CITIES } from '../consts';

export const AMSTERDAM_LOCATION: City = {
  title: 'Amsterdam',
  lat: 52.35514938496378,
  lng: 4.673877537499948,
  zoom: 8,
};

const OFFER_LOCATION_1: Point = {
  title: 'Offer 1',
  lat: 52.3909553943508,
  lng: 4.85309666406198,
};

const OFFER_LOCATION_2: Point = {
  title: 'Offer 2',
  lat: 52.3609553943508,
  lng: 4.85309666406198,
};

const OFFER_LOCATION_3: Point = {
  title: 'Offer 3',
  lat: 52.3909553943508,
  lng: 4.929309666406198,
};

const OFFER_LOCATION_4: Point = {
  title: 'Offer 4',
  lat: 52.3809553943508,
  lng: 4.939309666406198,
};

export const POINTS: Points = [
  OFFER_LOCATION_1,
  OFFER_LOCATION_2,
  OFFER_LOCATION_3,
  OFFER_LOCATION_4,
];

const IMAGES = [
  'img/room.jpg',
  'img/apartment-01.jpg',
  'img/apartment-02.jpg',
  'img/apartment-03.jpg',
  'img/studio-01.jpg',
  'img/apartment-01.jpg',
];

const AMENITIES = [
  'Wi-Fi',
  'Washing machine',
  'Towels',
  'Heating',
  'Coffee machine',
  'Baby seat',
  'Kitchen',
  'Dishwasher',
  'Cabel TV',
  'Fridge',
];

export const mockOffers: Offer[] = [
  {
    id: '1',
    title: 'Beautiful & luxurious studio at great location',
    housingType: 'apartment',
    price: 120,
    city: AMSTERDAM_LOCATION,
    location: OFFER_LOCATION_1,
    isFavorite: true,
    isPremium: true,
    rating: 4.8,
    description:
      'A quiet cozy and picturesque that hides behind a a river by the unique lightness of Amsterdam. The building is green and from 18th century.\n\n' +
      'An independent House, strategically located between Rembrand Square and National Opera, but where the bustle of the city comes to rest in this alley flowery and colorful.',
    bedroomsCount: 3,
    guestsMaxCount: 4,
    amenities: AMENITIES,
    author: {
      name: 'Angelina',
      avatar: 'img/avatar-angelina.jpg',
      isPro: true,
    },
    images: IMAGES,
  },
  {
    id: '2',
    title: 'Wood and stone place',
    housingType: 'room',
    price: 80,
    city: AMSTERDAM_LOCATION,
    location: OFFER_LOCATION_2,
    isFavorite: true,
    isPremium: false,
    rating: 4.5,
    description:
      'A cozy room with natural wood and stone details. A great choice for travelers looking for a comfortable and affordable place to stay.\n\n' +
      'Located in the heart of the city, within walking distance to museums, cafes and public transport.',
    bedroomsCount: 1,
    guestsMaxCount: 2,
    amenities: [
      'Wi-Fi',
      'Heating',
      'Kitchen',
      'Towels',
      'Coffee machine',
      'Fridge',
    ],
    author: { name: 'Max', avatar: 'img/avatar-max.jpg', isPro: false },
    images: [...IMAGES].reverse(),
  },
  {
    id: '3',
    title: 'Canal View Prinsengracht',
    housingType: 'apartment',
    price: 132,
    city: AMSTERDAM_LOCATION,
    location: OFFER_LOCATION_3,
    isFavorite: true,
    isPremium: false,
    rating: 4.7,
    description:
      'Enjoy a lovely view of the Amsterdam canals from this stylish apartment. Discover charming streets, local cafes, and famous landmarks just around the corner.\n\n' +
      'The apartment is fully equipped with everything you need for a comfortable stay, including a fully stocked kitchen and a cozy living room.',
    bedroomsCount: 1,
    guestsMaxCount: 3,
    amenities: [
      'Wi-Fi',
      'Heating',
      'Kitchen',
      'Dishwasher',
      'Fridge',
      'Towels',
      'Washing machine',
    ],
    author: {
      name: 'Angelina',
      avatar: 'img/avatar-angelina.jpg',
      isPro: true,
    },
    images: [
      'img/apartment-02.jpg',
      'img/apartment-01.jpg',
      'img/apartment-03.jpg',
      'img/studio-01.jpg',
      'img/apartment-02.jpg',
      'img/room.jpg',
    ],
  },
  {
    id: '4',
    title: 'Nice, cozy, warm big bed apartment',
    housingType: 'apartment',
    price: 180,
    city: AMSTERDAM_LOCATION,
    location: OFFER_LOCATION_4,
    isFavorite: false,
    isPremium: true,
    rating: 3.4,
    description:
      'A spacious, warm, and cozy apartment with a large comfortable bed. Perfect for a relaxing getaway in the heart of Amsterdam.\n\n' +
      'Plenty of natural light, quiet neighborhood and easy access to the main attractions of the city.',
    bedroomsCount: 2,
    guestsMaxCount: 5,
    amenities: AMENITIES.slice(0, 6),
    author: { name: 'Max', avatar: 'img/avatar-max.jpg', isPro: false },
    images: [
      'img/apartment-03.jpg',
      'img/apartment-01.jpg',
      'img/apartment-02.jpg',
      'img/room.jpg',
      'img/apartment-03.jpg',
      'img/studio-01.jpg',
    ],
  },
  {
    id: '5',
    title: 'Cozy studio in the heart of Paris',
    housingType: 'apartment',
    price: 140,
    city: CITIES[0],
    location: { title: 'Paris studio', lat: 48.8584, lng: 2.3546 },
    isFavorite: false,
    isPremium: true,
    rating: 4.9,
    description:
      'A bright studio in central Paris, close to local bakeries, cafes and the banks of the Seine.',
    bedroomsCount: 1,
    guestsMaxCount: 2,
    amenities: AMENITIES,
    author: {
      name: 'Angelina',
      avatar: 'img/avatar-angelina.jpg',
      isPro: true,
    },
    images: IMAGES,
  },
  {
    id: '6',
    title: 'Quiet room near the Latin Quarter',
    housingType: 'room',
    price: 75,
    city: CITIES[0],
    location: { title: 'Paris room', lat: 48.8493, lng: 2.3471 },
    isFavorite: false,
    isPremium: false,
    rating: 4.3,
    description:
      'A comfortable room on a quiet street in the Latin Quarter, within walking distance of gardens and bookshops.',
    bedroomsCount: 1,
    guestsMaxCount: 1,
    amenities: AMENITIES.slice(0, 5),
    author: { name: 'Max', avatar: 'img/avatar-max.jpg', isPro: false },
    images: [...IMAGES].reverse(),
  },
  {
    id: '7',
    title: 'Modern apartment near Cologne Cathedral',
    housingType: 'apartment',
    price: 110,
    city: CITIES[1],
    location: { title: 'Cologne apartment', lat: 50.9413, lng: 6.9632 },
    isFavorite: false,
    isPremium: false,
    rating: 4.6,
    description:
      'A modern apartment in central Cologne, close to the cathedral, the Rhine promenade and public transport.',
    bedroomsCount: 2,
    guestsMaxCount: 4,
    amenities: AMENITIES,
    author: { name: 'Max', avatar: 'img/avatar-max.jpg', isPro: false },
    images: IMAGES,
  },
  {
    id: '8',
    title: 'Charming apartment in central Brussels',
    housingType: 'apartment',
    price: 95,
    city: CITIES[2],
    location: { title: 'Brussels apartment', lat: 50.8488, lng: 4.3557 },
    isFavorite: false,
    isPremium: true,
    rating: 4.7,
    description:
      'A charming apartment near the Grand Place, surrounded by cafes, chocolate shops and historic streets.',
    bedroomsCount: 1,
    guestsMaxCount: 3,
    amenities: AMENITIES,
    author: {
      name: 'Angelina',
      avatar: 'img/avatar-angelina.jpg',
      isPro: true,
    },
    images: [...IMAGES].reverse(),
  },
  {
    id: '9',
    title: 'Spacious apartment near Hamburg harbour',
    housingType: 'apartment',
    price: 125,
    city: CITIES[4],
    location: { title: 'Hamburg apartment', lat: 53.5445, lng: 9.9937 },
    isFavorite: false,
    isPremium: false,
    rating: 4.5,
    description:
      'A spacious apartment near the historic warehouses of Hamburg, with easy access to the harbour and city centre.',
    bedroomsCount: 2,
    guestsMaxCount: 4,
    amenities: AMENITIES,
    author: { name: 'Max', avatar: 'img/avatar-max.jpg', isPro: false },
    images: IMAGES,
  },
  {
    id: '10',
    title: 'Bright studio in Dusseldorf old town',
    housingType: 'apartment',
    price: 85,
    city: CITIES[5],
    location: { title: 'Dusseldorf studio', lat: 51.2284, lng: 6.7735 },
    isFavorite: false,
    isPremium: false,
    rating: 4.4,
    description:
      'A bright studio in the old town of Dusseldorf, a short walk from the Rhine promenade, shops and restaurants.',
    bedroomsCount: 1,
    guestsMaxCount: 2,
    amenities: AMENITIES.slice(0, 6),
    author: {
      name: 'Angelina',
      avatar: 'img/avatar-angelina.jpg',
      isPro: true,
    },
    images: [...IMAGES].reverse(),
  },
];
