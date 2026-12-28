// The robot. Reads the hotel's own pages and weekly PDF and writes one JSON that every phone picks up (src/lib/hotel.ts).
//   pnpm vigilar                     updates src/data/hotel.json, the copy that ships with the app
//   node vigilar.ts <hotel.json>     what the scheduled workflow runs (scripts/robot/hotel.yml)
// A part that fails keeps its last good value and is named in `fallas`. A programme that reads badly is thrown away.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { LUGARES } from '../src/data/lugares.ts'
import { PROGRAMA, PROGRAMA_URL } from '../src/data/programa.ts'
import type { Evento, Franja } from '../src/data/tipos.ts'
import type { Cambio, DatosHotel } from '../src/lib/hotel.ts'
import { franjaTexto, nombreDia } from '../src/lib/tiempo.ts'
import { leerActividades, leerHoras, leerRestaurantes, leerSemana, lineasDe, REGLAS, textosPdf, urlDe } from './leer-hotel.ts'

const CALENDARIO = 'https://hotel.hardrock.com/punta-cana/calendar.aspx?format=ical'
/** The PDF that data/programa.ts was typed from. */
export const SHA_BASE = 'fece0c79820da452344934dbd71893f07b1b3cff55fb30a2bd1eae4e964c1e04'
const compacta = (d: Date) => d.toISOString().slice(0, 10).replaceAll('-', '')
/* Hotel day, UTC-4 all year. No dashes on purpose: scripts/fugas.ts looks for the trip's dates in that form. */
const hoy = compacta(new Date(Date.now() - 4 * 3600_000))
const pedir = async (u: string) => {
  const r = await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; weekly-program-check)' }, signal: AbortSignal.timeout(45_000) })
  if (!r.ok) throw new Error(`${r.status} en ${u}`)
  return r
}

/** DTSTART;TZID=…:20261227T210000 (hotel wall time), or …Z (UTC). */
export function leerIcal(t: string): Evento[] {
  return t.replace(/\r?\n[ \t]/g, '').split('BEGIN:VEVENT').slice(1).flatMap((v) => {
    const campo = (k: string) => v.match(new RegExp(`^${k}(?:;[^:\\r\\n]*)?:(.*)$`, 'm'))?.[1].trim().replace(/\\([,;\\])/g, '$1').replace(/\\n/gi, ' ') ?? ''
    const hora = (s: string) => {
      const m = s.match(/^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)\d\d(Z?))?/)
      if (!m) return null
      const ms = Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] ?? 0), +(m[5] ?? 0)) - (m[6] ? 4 * 3600_000 : 0)
      return new Date(ms)
    }
    const de = hora(campo('DTSTART')), a = hora(campo('DTEND'))
    if (!de) return []
    const min = de.getUTCHours() * 60 + de.getUTCMinutes()
    const nombre = campo('SUMMARY').replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '').trim()
    /* LOCATION is always the hotel's address, so the spot comes from the text. Shows are at the theatre. */
    const donde = `${campo('DESCRIPTION')} ${nombre}`.toLowerCase()
    return [{
      f: compacta(de), de: min, a: a ? min + Math.max(15, Math.round((a.getTime() - de.getTime()) / 60_000)) : min + 60, nombre, url: campo('URL') || 'https://hotel.hardrock.com/punta-cana/calendar.aspx',
      lugar: /\boro\b/.test(donde) ? 'oro' : /casino/.test(donde) ? 'casino' : /beach|playa/.test(donde) ? 'playa-central' : /pool|pileta/.test(donde) ? 'central' : /moon/.test(donde) ? 'moon-lounge' : 'teatro',
    }]
  })
}
const enTexto = (l: Franja[] | undefined) => (l ?? []).map((f) => `${f.que ? `${f.que} ` : ''}${franjaTexto(f)}${f.dias ? ` (${f.dias.map((d) => nombreDia(d).slice(0, 3)).join(', ')})` : ''}`).join(', ')

/** One full reading. `pedirTexto` and `pedirBytes` are injected so the check can run it on saved files. */
export async function leerTodo(antes: DatosHotel, pedirTexto: (u: string) => Promise<string>, pedirBytes: (u: string) => Promise<Uint8Array>, ahora = Date.now()): Promise<{ d: DatosHotel; pdf: Uint8Array | null }> {
  const d: DatosHotel = { ...antes, franjas: { ...antes.franjas }, leido: ahora, fallas: [] }
  const propias = new Map(LUGARES.map((l) => [l.id, l.franjas]))
  for (const pagina of new Set(REGLAS.map((r) => r.pagina))) {
    try {
      const lineas = lineasDe(await pedirTexto(urlDe(pagina)))
      for (const r of REGLAS.filter((x) => x.pagina === pagina)) {
        const h = leerHoras(lineas, r, propias.get(r.lugar))
        if (h) d.franjas[r.lugar] = h
        else d.fallas.push(r.lugar)
      }
    } catch { d.fallas.push(pagina) }
  }
  let pdf: Uint8Array | null = null
  try {
    pdf = await pedirBytes(PROGRAMA_URL)
    if (new TextDecoder('latin1').decode(pdf.subarray(0, 5)) !== '%PDF-') throw new Error('no es un PDF')
    const sha = createHash('sha256').update(pdf).digest('hex')
    const p = await textosPdf(pdf)
    /* The printed week wins over the web for the restaurants it lists: it is newer and has the breakfasts. */
    const mesas = p.reduce<Record<string, Franja[]>>((o, t) => (Object.keys(o).length ? o : leerRestaurantes(t, p.flat())), {})
    if (Object.keys(mesas).length >= 5) Object.assign(d.franjas, mesas)
    else d.fallas.push('mesas del programa')
    if (sha === SHA_BASE) Object.assign(d, { sha, programa: null, semana: leerSemana(p.flat()) })
    else {
      const l = p.map(leerActividades).sort((a, b) => b.length - a.length)[0] ?? []
      /* A real week has something every day and about ninety entries. Less than that means the layout changed. */
      if (l.length >= PROGRAMA.length * 0.55 && new Set(l.map((a) => a.dia)).size === 7) Object.assign(d, { sha, programa: l, semana: leerSemana(p.flat()) })
      else d.fallas.push('programa')
    }
  } catch { d.fallas.push('programa') }
  try { d.eventos = leerIcal(await pedirTexto(CALENDARIO)).filter((e) => e.f >= hoy).sort((x, y) => x.f.localeCompare(y.f) || x.de - y.de).slice(0, 60) } catch { d.fallas.push('calendario') }
  const nuevos: Cambio[] = Object.entries(d.franjas).flatMap(([lugar, l]) => { const a = enTexto(antes.franjas[lugar] ?? propias.get(lugar)), b = enTexto(l); return a && a !== b ? [{ t: ahora, lugar, antes: a, ahora: b }] : [] })
  d.cambios = [...nuevos, ...antes.cambios.filter((c) => ahora - c.t < 10 * 86400_000 && !nuevos.some((n) => n.lugar === c.lugar))].slice(0, 20)
  return { d, pdf }
}

if (import.meta.main) {
  const salida = process.argv[2] ?? new URL('../src/data/hotel.json', import.meta.url)
  const base: DatosHotel = { v: 1, leido: 0, sha: SHA_BASE, semana: null, franjas: {}, programa: null, eventos: [], cambios: [], fallas: [] }
  const antes: DatosHotel = existsSync(salida) ? JSON.parse(readFileSync(salida, 'utf8')) : base
  const { d, pdf } = await leerTodo(antes, async (u) => (await pedir(u)).text(), async (u) => new Uint8Array(await (await pedir(u)).arrayBuffer()))
  if (d.fallas.length > REGLAS.length) throw new Error('no se pudo leer nada: el archivo anterior queda como está')
  writeFileSync(salida, `${JSON.stringify(d, null, 1)}\n`)
  console.log(`leídos ${Object.keys(d.franjas).length} horarios, ${d.eventos.length} evento(s), programa ${d.programa ? `nuevo (${d.semana}, ${d.programa.length} actividades)` : 'sin cambios'}`)
  if (d.fallas.length) console.log(`no se leyó: ${d.fallas.join(', ')}`)
  for (const c of d.cambios.filter((x) => x.t === d.leido)) console.log(`cambió ${c.lugar}: ${c.antes} -> ${c.ahora}`)
  const carpeta = new URL('../../trips/2027-03-punta-cana/fuentes/', import.meta.url)
  if (pdf && d.sha !== antes.sha && !process.argv[2] && existsSync(carpeta)) writeFileSync(new URL(`programa-semanal-visto-${hoy}.pdf`, carpeta), pdf)
}
