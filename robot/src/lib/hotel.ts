// What the hotel publishes, kept in step without touching the app. Its site sends no CORS header, so a phone cannot
// read it. A small robot (scripts/vigilar.ts, four times a day on GitHub) reads the pages and the weekly PDF and leaves
// the result as one public JSON. The app fetches it every time it opens or comes back to the front, and lays it over
// the hours and programme it shipped with. With no signal it keeps the last copy. Never "live": the hour is shown.
import { useSyncExternalStore } from 'react'
import semilla from '../data/hotel.json' with { type: 'json' }
import { LUGARES } from '../data/lugares.ts'
import { PROGRAMA, PROGRAMA_DE } from '../data/programa.ts'
import type { Actividad, Evento, Franja } from '../data/tipos.ts'

export interface Cambio { /** Epoch ms when the robot saw it. */ t: number; lugar: string; antes: string; ahora: string }
export interface DatosHotel {
  v: 1
  /** Epoch ms of the last reading that worked. */
  leido: number
  /** Digest of the weekly PDF, and the week printed on it. */
  sha: string
  semana: string | null
  franjas: Record<string, Franja[]>
  /** Null while the week matches the one typed in data/programa.ts. */
  programa: Actividad[] | null
  eventos: Evento[]
  cambios: Cambio[]
  /** Parts that could not be read this time. Their last good values stay. */
  fallas: string[]
}
const FUENTES = ['https://raw.githubusercontent.com/MatiasR95/pua-cana/datos/hotel.json', './datos/hotel.json']
const CLAVE = 'pua-cana:hotel'
const DE_FABRICA = { franjas: new Map(LUGARES.map((l) => [l.id, l.franjas])), programa: [...PROGRAMA] }

const esFranja = (f: unknown): f is Franja => { const x = f as Franja; return typeof x?.de === 'number' && typeof x.a === 'number' && x.de >= 0 && x.a > x.de && x.a <= 2880 }
/** Anything malformed is refused whole: better the hours the app shipped with than half a file. */
export function valido(d: unknown): d is DatosHotel {
  const x = d as DatosHotel
  return x?.v === 1 && typeof x.leido === 'number' && typeof x.sha === 'string' && Array.isArray(x.eventos) && Array.isArray(x.cambios) && Boolean(x.franjas)
    && Object.values(x.franjas).every((l) => Array.isArray(l) && l.length > 0 && l.length < 9 && l.every(esFranja))
    && (x.programa === null || (Array.isArray(x.programa) && x.programa.length > 20 && x.programa.every((a) => a.dia >= 0 && a.dia < 7 && a.hora >= 0 && a.dura > 0 && typeof a.nombre === 'string' && DE_FABRICA.franjas.has(a.lugar))))
}

let datos = semilla as unknown as DatosHotel
let buscando = false
const oyentes = new Set<() => void>()
aplicar(datos)
function aplicar(d: DatosHotel) {
  datos = d
  for (const l of LUGARES) l.franjas = d.franjas[l.id] ?? DE_FABRICA.franjas.get(l.id)
  PROGRAMA.splice(0, PROGRAMA.length, ...(d.programa ?? DE_FABRICA.programa))
  oyentes.forEach((f) => f())
}
export const hotel = () => datos
export const semanaDe = () => (datos.programa ? datos.semana : PROGRAMA_DE)
/** For tests and for a phone that opens with no signal. */
export const usarDatos = (d: unknown) => { if (valido(d) && d.leido >= datos.leido) aplicar(d) }

let ultimo = 0
export async function ponerAlDia(forzar = false): Promise<void> {
  if (buscando || (!forzar && Date.now() - ultimo < 5 * 60_000)) return
  buscando = true
  try {
    for (const u of FUENTES) {
      try {
        const r = await fetch(u, { cache: 'no-cache', credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(9000) })
        if (!r.ok) continue
        const d: unknown = await r.json()
        if (!valido(d)) continue
        ultimo = Date.now()
        if (d.leido > datos.leido) {
          aplicar(d)
          try { localStorage.setItem(CLAVE, JSON.stringify(d)) } catch { /* Full or blocked: it lasts this session. */ }
        }
        return
      } catch { /* No signal or not published yet: try the copy that shipped with the app. */ }
    }
  } finally { buscando = false }
}
export function empezar() {
  try { usarDatos(JSON.parse(localStorage.getItem(CLAVE) ?? 'null')) } catch { /* A broken copy is ignored. */ }
  void ponerAlDia()
  const vuelve = () => { if (document.visibilityState === 'visible') void ponerAlDia() }
  addEventListener('online', vuelve)
  document.addEventListener('visibilitychange', vuelve)
  setInterval(vuelve, 15 * 60_000)
}
export const useHotel = () => useSyncExternalStore((f) => { oyentes.add(f); return () => { oyentes.delete(f) } }, () => datos)
