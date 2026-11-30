import type { MapPin } from "../../../src/components/map/PropertyMapTypes";
export type { MapPin };
export function PropertyMap({ pins }: { pins: MapPin[]; height?: number; label?: string }) {
  return <div data-testid="map" data-pins={pins.length} />;
}
