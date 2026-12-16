import { memo } from 'react';
import classNames from 'classnames';
import type { City, CityName } from '../../../../types';

type CityListProps = {
  cities: City[];
  selectedCity: CityName;
  onCityChange: (city: City) => void;
};

function CityList({ cities, selectedCity, onCityChange }: CityListProps) {
  return (
    <ul className="locations__list tabs__list">
      {cities.map((city) => (
        <li className="locations__item" key={city.title}>
          <a
            className={classNames('locations__item-link', 'tabs__item', {
              'tabs__item--active': city.title === selectedCity,
            })}
            href="#"
            onClick={(event) => {
              event.preventDefault();
              onCityChange(city);
            }}
          >
            <span>{city.title}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

const MemoizedCityList = memo(CityList);

export default MemoizedCityList;
