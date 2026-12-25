import { render } from '@testing-library/react';
import { Map as LeafletMap, Marker } from 'leaflet';
import { CITIES } from '../../../consts';
import { URL_MARKER_CURRENT, URL_MARKER_DEFAULT } from '../consts';
import Map from './map';

describe('Компонент карты', () => {
  const points = [
    { id: 'one', title: 'Первое предложение', lat: 48.85, lng: 2.35 },
    { id: 'two', title: 'Второе предложение', lat: 48.86, lng: 2.36 },
  ];
  afterEach(() => vi.restoreAllMocks());

  it('Создаёт маркеры и меняет только иконки при выборе предложения', () => {
    const { container, rerender } = render(<Map city={CITIES[0]} points={points} />);
    const markers = Array.from(container.querySelectorAll('.leaflet-marker-icon'));
    expect(markers).toHaveLength(2);
    const addTo = vi.spyOn(Marker.prototype, 'addTo');
    rerender(<Map city={CITIES[0]} points={points} activeOfferId="one" />);
    expect(markers[0]).toHaveAttribute('src', URL_MARKER_CURRENT);
    expect(markers[1]).toHaveAttribute('src', URL_MARKER_DEFAULT);
    rerender(<Map city={CITIES[0]} points={points} activeOfferId="two" />);
    expect(markers[0]).toHaveAttribute('src', URL_MARKER_DEFAULT);
    expect(markers[1]).toHaveAttribute('src', URL_MARKER_CURRENT);
    rerender(<Map city={CITIES[0]} points={points} />);
    markers.forEach((marker) => expect(marker).toHaveAttribute('src', URL_MARKER_DEFAULT));
    expect(addTo).not.toHaveBeenCalled();
  });

  it('Обновляет маркеры и центр при изменении города и предложений', () => {
    const { container, rerender } = render(<Map city={CITIES[0]} points={points} />);
    const setView = vi.spyOn(LeafletMap.prototype, 'setView');
    rerender(<Map city={CITIES[3]} points={[{ ...points[0], lat: 52.36, lng: 4.9 }]} />);
    expect(container.querySelectorAll('.leaflet-marker-icon')).toHaveLength(1);
    expect(setView).toHaveBeenCalledWith({ lat: CITIES[3].lat, lng: CITIES[3].lng }, CITIES[3].zoom);
  });

  it('Удаляет карту при размонтировании', () => {
    const { unmount } = render(<Map city={CITIES[0]} points={points} />);
    const remove = vi.spyOn(LeafletMap.prototype, 'remove');
    unmount();
    expect(remove).toHaveBeenCalledTimes(1);
  });
});
