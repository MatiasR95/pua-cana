export type Cat = 'comer' | 'tomar' | 'pileta' | 'playa' | 'moverse' | 'diversion' | 'show' | 'calma' | 'servicio' | 'tienda' | 'evento' | 'seguridad' | 'edificio' | 'bano'
/** 0 = domingo … 6 = sábado, como Date.getUTCDay(). */
export type Dia = 0 | 1 | 2 | 3 | 4 | 5 | 6

export interface Franja {
  /** Qué se sirve o qué pasa en esa franja (Desayuno, Cena…). */
  que?: string
  /** Minutos desde medianoche. `a` puede pasar de 1440 si cierra de madrugada. */
  de: number
  a: number
  dias?: Dia[]
  /** Hace falta reservar en esta franja. */
  reserva?: boolean
}

/** De dónde sale el dato, para que en la app se note qué está confirmado y qué no. */
export type Fuente = 'web' | 'programa' | 'mapa' | 'faq' | 'huespedes' | 'nuestra'

export interface Lugar {
  id: string
  nombre: string
  cat: Cat
  xy: [number, number]
  /** Está en el primer piso del edificio principal (se sube por ascensor). */
  arriba?: boolean
  /** La posición sale del mapa ilustrado, sin huella propia en OpenStreetMap. */
  aprox?: boolean
  incluido: 'si' | 'no' | 'socios'
  franjas?: Franja[]
  /** Una línea: qué es. */
  que: string
  /** Lo que conviene saber y no es obvio. */
  dato?: string
  detalles?: string[]
  precio?: string
  tel?: string
  /** Se marca desde el teléfono de la habitación. */
  interno?: string
  edad?: string
  /** Lo que todavía hay que confirmar allá. */
  duda?: string
  fuentes: Fuente[]
  /** Cuanto más alto, antes aparece su púa en el mapa al alejarse. */
  peso: 1 | 2 | 3
  /** Otras palabras con las que lo buscarías. */
  alias?: string
}

export interface Actividad {
  dia: Dia
  hora: number
  dura: number
  nombre: string
  lugar: string
  tipo: 'gimnasio' | 'pileta' | 'playa' | 'baile' | 'musica' | 'show' | 'fiesta' | 'juego'
}

export interface Reliquia {
  id: string
  nombre: string
  quien: string
  donde: string
  xy: [number, number]
  dato: string
  soloAdultos?: boolean
}

export interface Tip {
  id: string
  titulo: string
  texto: string
  tema: 'antes' | 'llegada' | 'comer' | 'pileta' | 'plata' | 'cuarto' | 'noche' | 'moverse' | 'salida'
  /** Clave: los que se destacan arriba. */
  clave?: boolean
  lugar?: string
  fuente: Fuente
  /** De dónde sale, para poder comprobarlo. */
  links?: { t: string; u: string }[]
  /** Mes o año de lo que contó la fuente. */
  visto?: string
  /** Otra fuente dice otra cosa. */
  choque?: string
}

/** Un evento con fecha propia, leído del calendario web del hotel (scripts/vigilar.ts). */
export interface Evento {
  /** AAAAMMDD, sin guiones. */
  f: string
  de: number
  a: number
  nombre: string
  lugar: string
  url: string
}
