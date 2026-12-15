import { useEffect, useState, MutableRefObject, useRef } from 'react';
import { Map, TileLayer } from 'leaflet';
import { City } from '../../../types';

function useMap(
  mapRef: MutableRefObject<HTMLElement | null>,
  city: City,
): Map | null {
  const [map, setMap] = useState<Map | null>(null);
  const initialCityRef = useRef(city);

  useEffect(() => {
    if (mapRef.current !== null) {
      const initialCity = initialCityRef.current;
      const instance = new Map(mapRef.current, {
        center: {
          lat: initialCity.lat,
          lng: initialCity.lng,
        },
        zoom: initialCity.zoom,
      });

      const layer = new TileLayer(
        'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
        {
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
        },
      );

      instance.addLayer(layer);

      setMap(instance);
      return () => {
        instance.remove();
      };
    }
  }, [mapRef]);

  return map;
}

export default useMap;
