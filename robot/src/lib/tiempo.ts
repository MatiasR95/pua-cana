// The Dominican Republic is UTC-4 all year, so hotel time is plain arithmetic: every Date below carries
// hotel wall time in its UTC fields. `?ahora=2027-03-21T18:00` rehearses any moment (QA only).
import type { Dia, Franja } from '../data/tipos.ts'

const DESFASE = -4 * 3600_000
const ensayo = (() => {
  if (typeof location === 'undefined') return null
  const m = new URLSearchParams(location.search).get('ahora')?.match(/^(\d{4}-\d\d-\d\d)T(\d\d):(\d\d)$/)
  return m ? { t: Date.parse(`${m[1]}T${m[2]}:${m[3]}:00Z`), desde: Date.now() } : null
})()

/** Now, as hotel wall time held in UTC fields. */
export const ahora = (): Date => new Date(ensayo ? ensayo.t + (Date.now() - ensayo.desde) : Date.now() + DESFASE)
export const fechaDe = (d: Date) => d.toISOString().slice(0, 10)
export const minutosDe = (d: Date) => d.getUTCHours() * 60 + d.getUTCMinutes()
export const diaDe = (fecha: string) => new Date(`${fecha}T00:00:00Z`).getUTCDay() as Dia
export const aMin = (hm: string) => Number(hm.slice(0, 2)) * 60 + Number(hm.slice(3, 5))

export function hhmm(min: number): string {
  const m = ((min % 1440) + 1440) % 1440
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`
}

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
export const nombreDia = (d: Dia) => DIAS[d]
export const nombreFecha = (f: string) => `${DIAS[diaDe(f)]} ${Number(f.slice(8))} de ${MESES[Number(f.slice(5, 7)) - 1]}`
export const diasEntre = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400_000)

export interface Estado { abierto: boolean; franja?: Franja; texto: string; pronto: boolean }

/**
 * Open or closed at a given weekday and minute. A slot that runs past midnight (22:00–26:00) also covers
 * the small hours of the next day, so yesterday's slots are checked too.
 */
export function estado(franjas: Franja[] | undefined, dia: Dia, min: number): Estado | null {
  if (!franjas?.length) return null
  if (franjas.some((f) => f.a - f.de >= 1440)) return { abierto: true, texto: 'Abierto las 24 horas', pronto: false }
  const vale = (f: Franja, d: number) => !f.dias || f.dias.includes(((d + 7) % 7) as Dia)
  for (const f of franjas) {
    const hoy = vale(f, dia) && min >= f.de && min < f.a
    const ayer = vale(f, dia - 1) && min + 1440 < f.a
    if (hoy || ayer) {
      const queda = f.a - (hoy ? min : min + 1440)
      return { abierto: true, franja: f, pronto: queda <= 45, texto: queda <= 45 ? `Cierra en ${queda} min` : `Abierto hasta las ${hhmm(f.a)}` }
    }
  }
  for (let k = 0; k < 8; k++) {
    const prox = franjas.filter((f) => vale(f, dia + k) && (k > 0 || f.de > min)).sort((a, b) => a.de - b.de)[0]
    if (prox) {
      const falta = prox.de + k * 1440 - min
      const cuando = k === 0 ? `a las ${hhmm(prox.de)}` : k === 1 ? `mañana ${hhmm(prox.de)}` : `el ${DIAS[(dia + k) % 7]} ${hhmm(prox.de)}`
      return { abierto: false, franja: prox, pronto: falta <= 60, texto: `Abre ${cuando}` }
    }
  }
  return { abierto: false, texto: 'Cerrado', pronto: false }
}

export const franjaTexto = (f: Franja) => (f.a - f.de >= 1440 ? '24 horas' : `${hhmm(f.de)} a ${hhmm(f.a)}`)

/** Sun over the hotel, Mar 19–26 (sunrise-sunset.org): changes by six minutes in the week. */
export const SOL = { sale: 6 * 60 + 36, pone: 18 * 60 + 45 }

/** How long until something, the way one says it. */
export const enCuanto = (min: number) => (min < 60 ? `en ${min} min` : `en ${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60}` : ''}`)

/** Share of the moon that is lit, 0 to 1, and whether it is growing. Mean synodic month: off by a few hours at most, plenty for a walk on the sand. */
export function luna(fecha: string): { luz: number; crece: boolean } {
  const MES = 29.530588853
  const edad = ((((Date.parse(`${fecha}T23:00:00Z`) - Date.UTC(2000, 0, 6, 18, 14)) / 86400_000) % MES) + MES) % MES
  return { luz: (1 - Math.cos((2 * Math.PI * edad) / MES)) / 2, crece: edad < MES / 2 }
}
