import React, { useCallback, useEffect, useRef } from 'react';
import {
  Map,
  Marker,
  Popup,
  NavigationControl,
  useMap,
} from 'react-map-gl/mapbox-legacy';
import type { Map as MapboxMap, MapLayerMouseEvent } from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Memory, Location } from '../types';

const MAPBOX_ACCESS_TOKEN =
  import.meta.env.VITE_MAPBOX_ACCESS_TOKEN ||
  'pk.eyJ1IjoiamFtaWVsb2giLCJhIjoiY21sYnhyZnJoMHQzYTNmb2dpNXFzajFsZCJ9.aoRlC1j3cEVXqzehMJNloA';

interface MapDisplayProps {
  memories: Memory[];
  onMapClick: (loc: Location) => void;
  selectedLocation: Location | null;
}

// Component to handle map panning when selectedLocation changes
const MapController: React.FC<{ location: Location | null }> = ({ location }) => {
  const mapCollection = useMap();
  const prevLocationRef = useRef<Location | null>(null);

  useEffect(() => {
    const mapRef = mapCollection.current;
    if (!mapRef || !location) return;
    
    const map = mapRef.getMap();
    if (!map) return;
    
    // Only pan if the location actually changed
    const prevLoc = prevLocationRef.current;
    if (prevLoc && 
        prevLoc.lat === location.lat && 
        prevLoc.lng === location.lng) {
      return;
    }

    // Fly to the location with smooth animation
    map.flyTo({
      center: [location.lng, location.lat],
      zoom: 12,
      duration: 1500,
      essential: true,
    });

    prevLocationRef.current = location;
  }, [mapCollection, location]);

  return null;
};

const MapDisplay: React.FC<MapDisplayProps> = ({
  memories,
  onMapClick,
  selectedLocation,
}) => {
  const handleLoad = useCallback((e: { target: MapboxMap }) => {
    const map = e.target;
    map.scrollZoom.disable();
    map.setFog({});
  }, []);

  const handleClick = useCallback(
    (e: MapLayerMouseEvent) => {
      const { lng, lat } = e.lngLat;
      onMapClick({
        lat,
        lng,
        name: `${lat.toFixed(4)}, ${lng.toFixed(4)}`,
      });
    },
    [onMapClick]
  );

  return (
    <div className="h-full w-full relative z-0">
      <Map
        mapboxAccessToken={MAPBOX_ACCESS_TOKEN}
        initialViewState={{
          longitude: 30,
          latitude: 15,
          zoom: 1,
        }}
        style={{ width: '100%', height: '100%' }}
        mapStyle="mapbox://styles/mapbox/standard"
        projection="globe"
        attributionControl={false}
        onLoad={handleLoad}
        onClick={handleClick}
      >
        <NavigationControl position="top-right" />
        <MapController location={selectedLocation} />

        {memories.map((mem) => (
          <Marker
            key={mem.id}
            longitude={mem.location.lng}
            latitude={mem.location.lat}
          >
            <Popup
              longitude={mem.location.lng}
              latitude={mem.location.lat}
              closeButton
              closeOnClick={false}
            >
              <div className="text-sm min-w-[160px]">
                <strong>{mem.title}</strong>
                <br />
                {mem.date}
                {mem.photos.length > 0 && (
                  <img
                    src={mem.photos[0].url}
                    alt="memory"
                    className="mt-2 w-full h-24 object-cover rounded"
                  />
                )}
              </div>
            </Popup>
          </Marker>
        ))}

        {selectedLocation && (
          <Marker
            longitude={selectedLocation.lng}
            latitude={selectedLocation.lat}
          >
            <span className="text-xs opacity-80">New selection</span>
          </Marker>
        )}
      </Map>
    </div>
  );
};

export default MapDisplay;
