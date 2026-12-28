import type { Actividad, Dia } from './tipos.ts'

// Programa semanal oficial del hotel, semana del 21 al 27 de diciembre de 2026 (fuentes/programa-semanal-2026-12-21.pdf).
// Se quitaron los shows navideños. Es una muestra: el hotel publica uno nuevo cada semana.
export const PROGRAMA_DE = '21 al 27 de diciembre de 2026'
export const PROGRAMA_URL = 'https://hotel.hardrock.com/punta-cana/files/6136/weekly-activities-program-hard-rock-hotel-punta-cana.pdf'

type Fila = [hora: string, dias: Partial<Record<Dia, string>> | string, lugar: string, tipo: Actividad['tipo'], dura?: number]
const FILAS: Fila[] = [
  ['8:30', { 1: 'Full body', 2: 'Core', 3: 'Full body', 4: 'Core', 5: 'Full body', 6: 'Glúteos, abdominales y piernas', 0: 'Core' }, 'body-rock', 'gimnasio', 45],
  ['9:30', { 1: 'Circuito', 2: 'Glúteos, abdominales y piernas', 3: 'HIIT Tabata', 4: 'Circuito', 5: 'HIIT Tabata', 6: 'Circuito', 0: 'Circuito' }, 'body-rock', 'gimnasio', 45],
  ['10:00', 'Estiramiento', 'drums', 'pileta', 30],
  ['11:00', { 1: 'Trivia musical', 2: 'Dardos', 3: 'Trivia musical', 4: 'Un minuto para ganar', 5: 'Juego en la pileta', 0: 'Pescar la botella' }, 'central', 'juego', 45],
  ['11:00', { 6: 'Olimpíadas de playa' }, 'playa-central', 'playa', 90],
  ['12:00', { 1: 'Aquagym', 2: 'Aquagym', 3: 'Aquagym', 4: 'Aquagym', 5: 'Aquagym', 0: 'Aquagym' }, 'central', 'pileta', 45],
  ['13:00', { 4: 'Música en vivo', 6: 'Música en vivo' }, 'central', 'musica', 90],
  ['14:00', { 1: 'Vóley acuático', 2: 'Vóley acuático', 3: 'Vóley acuático', 5: 'Vóley acuático', 0: 'Vóley acuático' }, 'guitar', 'pileta', 45],
  ['14:30', { 1: 'DJ en vivo', 2: 'DJ en vivo', 3: 'DJ en vivo', 0: 'DJ en vivo' }, 'central', 'musica', 60],
  ['15:00', { 1: 'Hora rockera', 2: 'Hora rockera', 3: 'Hora rockera', 4: 'Hora rockera', 6: 'Hora rockera', 0: 'Hora rockera' }, 'central', 'juego', 30],
  ['15:00', { 5: 'Pool Party' }, 'central', 'fiesta', 90],
  ['15:30', { 1: 'Bingo', 4: 'Corn hole', 0: 'Reventar globos' }, 'drums', 'juego', 30],
  ['15:30', { 2: 'Carrera de kayaks', 3: 'Reventar globos' }, 'central', 'juego', 30],
  ['15:30', { 6: 'Vóley de playa' }, 'playa-central', 'playa', 60],
  ['16:00', { 1: 'Vóley de playa', 4: 'Vóley de playa', 5: 'Vóley de playa', 0: 'Vóley de playa' }, 'playa-central', 'playa', 60],
  ['16:00', { 2: 'Torneo de mini golf' }, 'mini-golf', 'juego', 60],
  ['16:00', { 3: 'Herraduras' }, 'playa-central', 'playa', 30],
  ['16:00', { 6: 'Corn hole' }, 'guitar', 'juego', 30],
  ['16:30', { 1: 'Clase de baile', 2: 'Clase de baile', 3: 'Clase de baile', 4: 'Clase de baile', 6: 'Clase de baile', 0: 'Clase de baile' }, 'central', 'baile', 45],
  ['16:30', { 5: 'Herraduras' }, 'playa-central', 'playa', 30],
  ['19:30', { 1: 'Música en vivo', 2: 'Música en vivo', 3: 'Banda en vivo', 6: 'Música en vivo' }, 'terraza-eclipse', 'musica', 60],
  ['20:00', { 0: 'Banda en vivo' }, 'terraza-eclipse', 'musica', 60],
  ['21:00', { 1: 'Show de Madonna', 2: 'Show Divas', 3: 'Tributo a los Beatles', 5: 'Show de Michael Jackson', 6: 'Tributo a Queen', 0: 'Retro Show' }, 'teatro', 'show', 60],
  ['21:00', { 3: 'Beach Party' }, 'playa-toro', 'fiesta', 120],
  ['21:15', { 1: 'Desfile dominicano' }, 'constant-grind', 'fiesta', 45],
  ['21:30', { 2: 'Cantante en vivo', 6: 'Sesión de saxo', 0: 'Sesión de violín' }, 'moon-lounge', 'musica', 90],
  ['21:30', { 4: 'Banda en vivo' }, 'terraza-eclipse', 'musica', 60],
  ['22:00', { 5: 'DJ en vivo' }, 'terraza-eclipse', 'musica', 120],
]

export const PROGRAMA: Actividad[] = FILAS.flatMap(([hora, dias, lugar, tipo, dura = 45]) => {
  const [a, b] = hora.split(':').map(Number)
  const ent: [number, string][] = typeof dias === 'string' ? [0, 1, 2, 3, 4, 5, 6].map((d) => [d, dias]) : Object.entries(dias).map(([d, n]) => [Number(d), n])
  return ent.map(([d, nombre]) => ({ dia: d as Dia, hora: a * 60 + b, dura, nombre, lugar, tipo }))
}).sort((a, b) => a.dia - b.dia || a.hora - b.hora)
