import { renderHook } from '@testing-library/react';
import { Map as LeafletMap, TileLayer } from 'leaflet';
import { CITIES } from '../../../consts';
import useMap from './use-map';

describe('Хук карты', () => {
  afterEach(() => vi.restoreAllMocks());

  it('Возвращает null, если контейнер отсутствует', () => {
    const { result } = renderHook(() => useMap({ current: null }, CITIES[0]));
    expect(result.current).toBeNull();
  });

  it('Создаёт карту с координатами города, масштабом и слоем тайлов', () => {
    const addLayer = vi.spyOn(LeafletMap.prototype, 'addLayer');
    const ref = { current: document.createElement('div') };
    const { result, unmount } = renderHook(() => useMap(ref, CITIES[0]));
    expect(result.current).toBeInstanceOf(LeafletMap);
    expect(result.current?.getCenter().lat).toBeCloseTo(CITIES[0].lat);
    expect(result.current?.getCenter().lng).toBeCloseTo(CITIES[0].lng);
    expect(result.current?.getZoom()).toBe(CITIES[0].zoom);
    expect(addLayer).toHaveBeenCalledWith(expect.any(TileLayer));
    unmount();
  });

  it('Сохраняет экземпляр при повторном рендере и удаляет карту при размонтировании', () => {
    const remove = vi.spyOn(LeafletMap.prototype, 'remove');
    const ref = { current: document.createElement('div') };
    const { result, rerender, unmount } = renderHook(({ city }) => useMap(ref, city), { initialProps: { city: CITIES[0] } });
    const instance = result.current;
    rerender({ city: CITIES[3] });
    expect(result.current).toBe(instance);
    expect(remove).not.toHaveBeenCalled();
    unmount();
    expect(remove).toHaveBeenCalledTimes(1);
  });
});
