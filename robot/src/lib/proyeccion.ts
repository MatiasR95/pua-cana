// GPS ↔ the hotel's local grid (metres). +y looks at the sea, +x runs from building 1 to building 8.
export const LAT0 = 18.7362
export const LON0 = -68.4808
const KX = 111320 * Math.cos((LAT0 * Math.PI) / 180)
const KY = 110574
const TH = (-38.2 * Math.PI) / 180
const C = Math.cos(-TH)
const S = Math.sin(-TH)

export function aLocal(lat: number, lon: number): [number, number] {
  const x = (lon - LON0) * KX
  const y = (lat - LAT0) * KY
  return [x * C - y * S, x * S + y * C]
}

export function aGps([x, y]: readonly [number, number]): { lat: number; lon: number } {
  const e = x * C + y * S
  const n = -x * S + y * C
  return { lat: LAT0 + n / KY, lon: LON0 + e / KX }
}
