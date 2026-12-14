export interface Pin { lat: number; lng: number }
export function LocationPicker({ area, value, onChange }: { area: string; value: Pin | null; onChange: (p: Pin | null) => void }) {
  return <div data-testid="picker" data-area={area}><button type="button" onClick={() => onChange({ lat: 24.9230, lng: 67.0940 })}>drop pin</button>{value && <span data-testid="pin">{value.lat},{value.lng}</span>}</div>;
}
