// Turns the hotel's own pages and weekly PDF into data. Pure functions, no network, so scripts/check.ts can run them
// on saved copies. Everything here is defensive: a line that does not read cleanly is left out, never guessed.
import type { Actividad, Dia, Franja } from '../src/data/tipos.ts'

/* ---------------- Hours ---------------- */
const RANGO = /(\d{1,2})(?::(\d\d))?\s*([ap])?\.?\s*m?\.?\s*(?:-|–|—|\bto\b|�)\s*(\d{1,2})(?::(\d\d))?\s*([ap])\.?\s*m/i
/** "5:30 - 10:00PM", "8:00 AM - 12:00 PM", "6:00 - 4:00AM". Minutes from midnight; the end may pass 1440. */
export function leerRango(t: string): { de: number; a: number } | null {
  const m = t.match(RANGO)
  if (!m) return null
  const min = (h: string, mm: string | undefined, x: string) => (Number(h) % 12) * 60 + Number(mm ?? 0) + (x.toLowerCase() === 'p' ? 720 : 0)
  const fin = m[6].toLowerCase()
  const a = min(m[4], m[5], fin)
  let de = min(m[1], m[2], m[3] ?? fin)
  if (!m[3] && de >= a) de = min(m[1], m[2], fin === 'a' ? 'p' : 'a')
  const cierra = a <= de ? a + 1440 : a
  return cierra - de >= 15 && cierra - de <= 1440 ? { de, a: cierra } : null
}
const SEMANA: [RegExp, Dia][] = [[/\bsun(day)?\b/i, 0], [/\bmon(day)?\b/i, 1], [/\btue(s|sday)?\b/i, 2], [/\bwed(nesday)?\b/i, 3], [/\bthu(rs|rsday)?\b/i, 4], [/\bfri(day)?\b/i, 5], [/\bsat(urday)?\b/i, 6]]
const leerDias = (t: string): Dia[] | undefined => {
  const l = SEMANA.flatMap(([r, d]) => { const i = t.search(r); return i < 0 ? [] : [{ i, d }] }).sort((x, y) => x.i - y.i)
  if (l.length < 2) return undefined
  const dias: Dia[] = []
  for (let d = l[0].d; dias.length < 7; d = ((d + 1) % 7) as Dia) { dias.push(d); if (d === l[1].d) break }
  return dias.length === 7 ? undefined : dias.sort()
}
const COMIDA: [RegExp, string][] = [[/breakfast/i, 'Desayuno'], [/lunch/i, 'Almuerzo'], [/dinner/i, 'Cena']]

export function lineasDe(html: string): string[] {
  return html.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, '\n').replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/&(?:#8211|ndash|#8212|mdash);/g, '-').replace(/&#?\w+;/g, ' ')
    .split('\n').map((x) => x.replace(/\s+/g, ' ').trim()).filter(Boolean)
}
export interface Regla { pagina: string; lugar: string; /** The exact line that names the place. */ ancla: RegExp; /** Which of the lines with hours to take, when a place lists more than one thing. */ solo?: RegExp }
/** The hours written under a place's name on one of the hotel's pages. */
export function leerHoras(lineas: string[], r: Pick<Regla, 'ancla' | 'solo'>, antes: Franja[] = []): Franja[] | null {
  for (let i = 0; i < lineas.length; i++) {
    if (!r.ancla.test(lineas[i])) continue
    const l: Franja[] = []
    for (let k = i + 1, seguidas = 0; k < Math.min(lineas.length, i + 14); k++) {
      const x = lineas[k], h = x.length < 90 ? leerRango(x) : null
      if (!h) { if (l.length && ++seguidas > 1) break; if (l.length && /reservation[^.]*required/i.test(x)) l.at(-1)!.reserva = true; continue }
      if (r.solo && !r.solo.test(x)) continue
      const que = COMIDA.find(([c]) => c.test(x))?.[1], dias = leerDias(x)
      l.push({ ...h, ...(que ? { que } : {}), ...(dias ? { dias } : {}) })
    }
    if (!l.length) continue
    /* A single unnamed slot keeps the label we gave it ("Pizza", "Helados"). */
    return l.map((f, n) => (f.que || !antes[n]?.que || l.length !== antes.length ? f : { ...f, que: antes[n].que }))
  }
  return null
}

const WEB = 'https://hotel.hardrock.com/punta-cana/'
const linea = (s: string) => new RegExp(`^${s}$`, 'i')
export const REGLAS: Regla[] = [
  ...([['ciao-trattoria', 'Ciao Trattoria'], ['stacked', 'Stacked'], ['the-split', 'The Split'], ['ice-cone', 'Ice Cone'], ['bowling-bar', 'Bowling Bar'], ['youyu', 'Youyu'], ['market', 'The Market'], ['bistro-med', 'Bistro Med'], ['ciao', 'Ciao'], ['isla', 'Isla Gastro Market'], ['los-gallos', 'Los Gallos'], ['toro', 'Toro'], ['zen', 'Zen']] as const).map(([lugar, n]) => ({ pagina: 'eat-and-drink.aspx', lugar, ancla: linea(n) })),
  { pagina: 'eat-and-drink.aspx', lugar: 'montserrat', ancla: linea('Montserrat Manor'), solo: /restaurant/i },
  ...([['mini-golf', 'Mini-Golf'], ['bowling', 'Bowling Bar'], ['escapology', 'Escapology'], ['laser', 'Laser Tag Punta Cana'], ['vr', 'VR Exgame'], ['arcade', 'Arcade Center'], ['flowrider', 'FlowRider'], ['forza', 'Forza Racing Simulator']] as const).map(([lugar, n]) => ({ pagina: 'family-amenities.aspx', lugar, ancla: linea(n) })),
  { pagina: 'rockaway-bay-water-park.aspx', lugar: 'rockaway', ancla: /^hours of operation/i, solo: /water park/i },
  { pagina: 'rockaway-bay-water-park.aspx', lugar: 'snack-rockaway', ancla: /^hours of operation/i, solo: /snack/i },
  { pagina: 'body-rock.aspx', lugar: 'body-rock', ancla: /^gym dimensions/i },
  { pagina: 'rock-spa.aspx', lugar: 'rock-spa', ancla: /^operating hours/i, solo: /^open from/i },
  { pagina: 'posh-beauty-salon.aspx', lugar: 'posh', ancla: linea('beauty bar') },
]
export const urlDe = (p: string) => WEB + p

/* ---------------- The weekly programme ---------------- */
export interface Texto { x: number; y: number; w: number; t: string }
const PDF_LUGAR: [RegExp, string][] = [[/^market$/i, 'market'], [/^isla$/i, 'isla'], [/^toro$/i, 'toro'], [/^ciao$/i, 'ciao'], [/^(los )?gallos$/i, 'los-gallos'], [/^zen$/i, 'zen'], [/^bistro med$/i, 'bistro-med']]

/** The restaurant tables: name, hours and one tick or cross per weekday. Which meal it is comes from the hour. */
export function leerRestaurantes(t: Texto[], todas: Texto[]): Record<string, Franja[]> {
  const out: Record<string, Franja[]> = {}
  const piden = todas.map((x) => x.t).join(' ').match(/our ([\w\s,]+?) restaurants require\s+prior/i)?.[1].toLowerCase() ?? ''
  for (const n of t) {
    const id = PDF_LUGAR.find(([r]) => r.test(n.t.trim()))?.[1]
    if (!id) continue
    const fila = t.filter((x) => Math.abs(x.y - n.y) <= 4 && x.x > n.x && x.x < n.x + 260).sort((a, b) => a.x - b.x)
    const cruces = fila.filter((x) => /^[✔✓Xx✗✘]$/.test(x.t.trim()))
    const h = leerRango(fila.filter((x) => !cruces.includes(x)).map((x) => x.t).join(' '))
    if (!h || cruces.length !== 7) continue
    /* The hotel typed "8:00AM - 11:30PM" for a breakfast. No breakfast lasts fifteen hours. */
    if (h.de < 660 && h.a - h.de > 480 && h.a >= 1320) h.a -= 720
    const dias = cruces.flatMap((x, i) => (/x|✗|✘/i.test(x.t) ? [] : [((i + 1) % 7) as Dia]))
    if (!dias.length) continue
    const que = h.de < 660 ? 'Desayuno' : h.de < 1020 ? 'Almuerzo' : 'Cena'
    const nombre = PDF_LUGAR.find((x) => x[1] === id)![0].source.replace(/[\^$()?]/g, '').replace('los ', '')
    ;(out[id] ??= []).push({ ...h, que, ...(dias.length < 7 ? { dias: dias.sort() } : {}), ...(que === 'Cena' && piden.includes(nombre) ? { reserva: true } : {}) })
  }
  for (const l of Object.values(out)) l.sort((a, b) => a.de - b.de)
  return out
}

type Tipo = Actividad['tipo']
/** The hotel's names, in our words: name, place when the PDF does not say it, kind and how long it usually lasts (our estimate). */
const CONOCIDAS: [RegExp, string, string | null, Tipo, number][] = [
  [/full body/i, 'Full body', 'body-rock', 'gimnasio', 45], [/core train/i, 'Core', 'body-rock', 'gimnasio', 45], [/abs\s*&\s*legs/i, 'Glúteos, abdominales y piernas', 'body-rock', 'gimnasio', 45],
  [/circuit/i, 'Circuito', 'body-rock', 'gimnasio', 45], [/tabata/i, 'HIIT Tabata', 'body-rock', 'gimnasio', 45], [/stretch/i, 'Estiramiento', 'drums', 'pileta', 30], [/yoga/i, 'Yoga', 'playa-central', 'gimnasio', 45], [/zumba/i, 'Zumba', 'central', 'baile', 45],
  [/musical quiz/i, 'Trivia musical', 'central', 'juego', 45], [/darts/i, 'Dardos', 'central', 'juego', 45], [/one minute/i, 'Un minuto para ganar', 'central', 'juego', 45], [/pool game/i, 'Juego en la pileta', 'central', 'juego', 45], [/fishing the bottle/i, 'Pescar la botella', 'central', 'juego', 45],
  [/olympic/i, 'Olimpíadas de playa', 'playa-central', 'playa', 90], [/water workout|aqua/i, 'Aquagym', 'central', 'pileta', 45], [/water volley/i, 'Vóley acuático', 'guitar', 'pileta', 45], [/beach volley/i, 'Vóley de playa', 'playa-central', 'playa', 60],
  [/pool party/i, 'Pool Party', 'central', 'fiesta', 90], [/rocking crazy/i, 'Hora rockera', 'central', 'juego', 30], [/bingo/i, 'Bingo', 'drums', 'juego', 30], [/kayak race/i, 'Carrera de kayaks', 'central', 'juego', 30], [/pop the ball/i, 'Reventar globos', 'central', 'juego', 30],
  [/corn ?hole/i, 'Corn hole', 'drums', 'juego', 30], [/mini ?golf/i, 'Torneo de mini golf', 'mini-golf', 'juego', 60], [/horseshoe/i, 'Herraduras', 'playa-central', 'playa', 30], [/dance lesson/i, 'Clase de baile', 'central', 'baile', 45],
  [/dominican parade/i, 'Desfile dominicano', 'constant-grind', 'fiesta', 45], [/beach party/i, 'Beach Party', 'playa-toro', 'fiesta', 120], [/live singer/i, 'Cantante en vivo', null, 'musica', 90], [/sax session/i, 'Sesión de saxo', null, 'musica', 90], [/violin session/i, 'Sesión de violín', null, 'musica', 90],
  [/live band/i, 'Banda en vivo', null, 'musica', 60], [/live music/i, 'Música en vivo', null, 'musica', 60], [/live dj/i, 'DJ en vivo', null, 'musica', 60],
  [/madonna/i, 'Show de Madonna', 'teatro', 'show', 60], [/divas/i, 'Show Divas', 'teatro', 'show', 60], [/beatles/i, 'Tributo a los Beatles', 'teatro', 'show', 60], [/dominican show/i, 'Show dominicano', 'teatro', 'show', 60], [/new year/i, 'Fiesta de Año Nuevo', 'woodstock', 'fiesta', 180], [/michael jackson/i, 'Show de Michael Jackson', 'teatro', 'show', 60], [/queen/i, 'Tributo a Queen', 'teatro', 'show', 60], [/retro show/i, 'Retro Show', 'teatro', 'show', 60],
]
const ESCRITO: [RegExp, string][] = [[/central beach/i, 'playa-central'], [/central pool/i, 'central'], [/toro beach/i, 'playa-toro'], [/moon lounge/i, 'moon-lounge'], [/boulevard/i, 'constant-grind'], [/fillmore/i, 'fillmore'], [/eclipse terrace/i, 'terraza-eclipse'], [/eclipse pool/i, 'eclipse'], [/theat/i, 'teatro']]
/** The legend at the foot of the page: how many dots mean which pool. */
const PUNTOS = ['', 'central', 'moon', 'guitar', 'drums']
const HORA = /(\d{1,2}):(\d\d)\s*([ap])\s*\.?\s*m\.?/i
const aHora = (t: string) => { const m = t.match(HORA); return m ? (Number(m[1]) % 12) * 60 + Number(m[2]) + (m[3].toLowerCase() === 'p' ? 720 : 0) : null }

export function leerActividades(t: Texto[]): Actividad[] {
  const DIAS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY']
  const cab = DIAS.map((d) => { const a = t.find((x) => x.t.toUpperCase().startsWith(d)); if (!a) return null; const b = t.filter((x) => Math.abs(x.y - a.y) < 3 && x.x > a.x).sort((p, q) => p.x - q.x)[0]; return { y: a.y, c: (a.x + Math.max(a.x + a.w, b && b.x - (a.x + a.w) < 12 ? b.x + b.w : 0)) / 2 } })
  if (cab.some((c) => !c)) return []
  const col = cab as { y: number; c: number }[]
  const izq = col[0].c - (col[1].c - col[0].c) / 2, arriba = col[0].y + 8
  const pie = Math.min(...t.filter((x) => /^(central pool|body rock)$/i.test(x.t.trim()) && x.x < izq).map((x) => x.y), Infinity) - 6
  const cuerpo = t.filter((x) => x.y > arriba && x.y < pie)
  /* Left column: an hour, or a place whose hour is inside each cell. */
  const rotulos = cuerpo.filter((x) => x.x + x.w / 2 < izq).sort((a, b) => a.y - b.y).reduce<{ y: number; t: string }[]>((l, x) => { const u = l.at(-1); if (u && x.y - u.y < 12) { u.t += ` ${x.t}`; u.y = (u.y + x.y) / 2 } else l.push({ y: x.y, t: x.t }); return l }, [])
  const out: Actividad[] = []
  col.forEach((_, i) => {
    const mia = cuerpo.filter((x) => { const m = x.x + x.w / 2; return m >= izq && col.reduce((b, k, n) => (Math.abs(k.c - m) < Math.abs(col[b].c - m) ? n : b), 0) === i }).sort((a, b) => a.y - b.y || a.x - b.x)
    const celdas: Texto[][] = []
    for (const x of mia) { const u = celdas.at(-1); if (u && x.y - u.at(-1)!.y <= 12) u.push(x); else celdas.push([x]) }
    for (const cel of celdas) {
      const texto = cel.map((x) => x.t.trim()).filter((x) => !/^●+$/.test(x)).join(' ').replace(/\s+/g, ' ')
      const y = (cel[0].y + cel.at(-1)!.y) / 2
      const r = rotulos.reduce((b, k) => (Math.abs(k.y - y) < Math.abs(b.y - y) ? k : b), rotulos[0])
      const hora = aHora(texto) ?? aHora(r.t)
      if (hora === null || !/[a-z]{3}/i.test(texto)) continue
      const k = CONOCIDAS.find(([x]) => x.test(texto))
      const puntos = cel.map((x) => x.t.trim()).find((x) => /^●+$/.test(x))?.length ?? 0
      const fijo = k && ['mini-golf', 'body-rock', 'teatro'].includes(k[2] ?? '') ? k[2] : null
      const lugar = fijo ?? ESCRITO.find(([x]) => x.test(texto))?.[1] ?? PUNTOS[puntos] ?? k?.[2] ?? null
      const donde = lugar || k?.[2] || (/eclipse/i.test(r.t) ? 'terraza-eclipse' : /show/i.test(r.t) ? 'teatro' : 'central')
      /* A name we have never seen stays as the hotel wrote it. */
      const crudo = texto.replace(HORA, '').replace(/central (pool|beach)|toro beach|moon lounge|boulevard|fillmore ballroom/gi, '').replace(/\s+/g, ' ').trim()
      const nombre = k?.[1] ?? crudo[0] + crudo.slice(1).toLowerCase()
      const tipo: Tipo = k?.[3] ?? (/show|tribute/i.test(texto) ? 'show' : /party/i.test(texto) ? 'fiesta' : /live|session|band/i.test(texto) ? 'musica' : 'juego')
      const dura = k?.[2] === null && donde === 'moon-lounge' ? 90 : tipo === 'musica' && donde === 'central' && /music/i.test(texto) ? 90 : /live dj/i.test(texto) && hora >= 1260 ? 120 : k?.[4] ?? 60
      out.push({ dia: ((i + 1) % 7) as Dia, hora, dura, nombre, lugar: donde, tipo })
    }
  })
  return out.sort((a, b) => a.dia - b.dia || a.hora - b.hora)
}
/** "21 al 27 de diciembre de 2026", from the heading of the weekly programme. */
export function leerSemana(t: Texto[]): string | null {
  const s = [...t].sort((a, b) => a.y - b.y || a.x - b.x).map((x) => x.t).join(' ').replace(/\s+/g, ' ')
  /* A week across New Year prints both years: "DEL 28 DICIEMBRE 2026 AL 03 ENERO 2027". */
  const m = s.match(/DEL (\d{1,2})(?: DE)?(?: (?!AL\b)([A-ZÁÉÍÓÚ]+))?(?:(?: DE)? (20\d\d))? AL (\d{1,2})(?: DE)? ([A-ZÁÉÍÓÚ]+)(?:(?: DE)? (20\d\d))?/i)
  const anio = m?.[6] ?? s.match(/\b(20\d\d)\b/)?.[1]
  if (!m || !anio) return null
  return `${+m[1]}${m[2] ? ` de ${m[2].toLowerCase()}` : ''}${m[3] && m[3] !== anio ? ` de ${m[3]}` : ''} al ${+m[4]} de ${m[5].toLowerCase()} de ${anio}`
}

export async function textosPdf(bytes: Uint8Array): Promise<Texto[][]> {
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs')
  const d = await getDocument({ data: new Uint8Array(bytes), verbosity: 0 }).promise
  const out: Texto[][] = []
  for (let n = 1; n <= Math.min(d.numPages, 6); n++) {
    const p = await d.getPage(n), alto = p.getViewport({ scale: 1 }).height
    out.push((await p.getTextContent()).items.flatMap((i) => ('str' in i && i.str.trim() ? [{ x: i.transform[4], y: alto - i.transform[5], w: i.width, t: i.str }] : [])))
  }
  return out
}
