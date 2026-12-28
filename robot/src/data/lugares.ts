import type { Franja, Lugar } from './tipos.ts'

// Posiciones en la grilla local (metros, ver lib/proyeccion.ts). Las que no tienen huella propia en
// OpenStreetMap salen de proyectar el mapa oficial del hotel sobre esa grilla (error medio: 8 m).
// Horarios: programa semanal del hotel (21 al 27 de diciembre de 2026) donde existe, si no la web oficial.

const h = (t: string) => {
  const [a, b] = t.split(':').map(Number)
  return a * 60 + (b || 0)
}
/** f('7-11', 'Desayuno') · después de medianoche se escribe 26 = 2:00. */
const f = (r: string, que?: string, extra?: Partial<Franja>): Franja => {
  const [de, a] = r.split('-')
  return { de: h(de), a: h(a), ...(que ? { que } : {}), ...extra }
}
const DIA: Franja[] = [{ de: 0, a: 1440 }]

export const LUGARES: Lugar[] = [
  /* ---------------- Comer ---------------- */
  {
    id: 'toro', nombre: 'Toro', cat: 'comer', xy: [174, 122], incluido: 'si', peso: 3,
    que: 'Parrilla de cortes, a metros de la playa. La mejor cena incluida del hotel.',
    dato: 'También abre a la mañana: es el desayuno con mejor vista al mar.',
    detalles: ['La costilla se separa del hueso con el tenedor.', 'La cena se reserva y es la primera que se llena.', 'El almuerzo es a la carta y sin reserva.', 'La Beach Party, que suele ser los miércoles, es en la playa de al lado.'],
    franjas: [f('8-11:30', 'Desayuno'), f('12:30-15:30', 'Almuerzo'), f('17:30-22', 'Cena', { reserva: true })],
    fuentes: ['programa', 'web', 'huespedes'], alias: 'carne bife steakhouse asado parrilla desayuno mar',
  },
  {
    id: 'market', nombre: 'The Market', cat: 'comer', xy: [-34, -372], incluido: 'si', peso: 3,
    que: 'Buffet enorme con estaciones de varios países y platos hechos en el momento.',
    dato: 'Abre en las tres comidas y nunca pide reserva, así que sirve de plan B cualquier día.',
    detalles: ['A la mañana, lo mejor son los omelettes en el momento, la estación mexicana y la fruta.', 'Para cenar hay opciones mejores.', 'Hay un trago del día, distinto cada jornada.'],
    franjas: [f('7-11', 'Desayuno'), f('12-16', 'Almuerzo'), f('17:30-22', 'Cena')],
    fuentes: ['programa', 'web', 'huespedes'], alias: 'buffet omelette waffles fruta desayuno',
  },
  {
    id: 'isla', nombre: 'Isla Gastro Market', cat: 'comer', xy: [-224, 113], incluido: 'si', peso: 3,
    que: 'Ocho estaciones de cocina frente a la playa, del lado del edificio 1.',
    dato: 'Rinde más al mediodía: queda a pasos del mar y comen sin volver al edificio principal.',
    detalles: ['Solo la cena pide reserva.', 'La pileta de al lado (Isla) es exclusiva de socios. El restaurante no.'],
    franjas: [f('7-11', 'Desayuno'), f('12-16', 'Almuerzo'), f('18-22', 'Cena', { reserva: true })],
    fuentes: ['programa', 'web', 'huespedes'], alias: 'buffet playa almuerzo',
  },
  {
    id: 'ciao', nombre: 'Ciao', cat: 'comer', xy: [-46, -334], incluido: 'si', peso: 3,
    que: 'Italiano a la carta en el Boulevard. De noche es de los lindos para arreglarse.',
    dato: 'Sirve desayuno hasta las 12, para cuando trasnocharon.',
    detalles: ['Las pastas se hacen en el momento.', 'Queda a pocos minutos del teatro: sirve para cenar antes del show.'],
    franjas: [f('8-12', 'Desayuno'), f('17:30-22:30', 'Cena', { reserva: true })],
    duda: 'Si abre al mediodía. La web lo anuncia y el programa no.', fuentes: ['programa', 'web'], alias: 'pasta italiano desayuno tarde',
  },
  {
    id: 'los-gallos', nombre: 'Los Gallos', cat: 'comer', xy: [-110, -316], incluido: 'si', peso: 3,
    que: 'Mexicano de recetas tradicionales, con buena carta de tequilas.',
    dato: 'No toma reservas para la cena: lleguen 17:30 o esperen. Pidan la degustación de tequilas, que no está a la vista.',
    detalles: ['También hay desayuno mexicano, de 8 a 11.', 'Lo mejor de la carta: tacos y mahi-mahi. El mole es intenso, pidan uno para probar.', 'En la puerta está el bajo de Gene Simmons.'],
    franjas: [f('8-11', 'Desayuno'), f('17:30-22', 'Cena')],
    fuentes: ['programa', 'web', 'huespedes'], alias: 'mexicano tacos tequila',
  },
  {
    id: 'zen', nombre: 'Zen', cat: 'comer', xy: [-125, -374], incluido: 'si', peso: 3,
    que: 'Japonés con barra de sushi: rolls, nigiris y sashimi.',
    dato: 'Pidan lugar en la barra de sushi. En las otras mesas sirven apenas unas piezas de entrada.',
    detalles: ['El sushi es correcto, sin llegar a ser la mejor cena del hotel.', 'La cena se reserva.'],
    franjas: [f('17:30-22', 'Cena', { reserva: true })],
    fuentes: ['programa', 'web', 'faq', 'huespedes'], alias: 'sushi japones asiatico rolls sashimi',
  },
  {
    id: 'bistro-med', nombre: 'Bistro Med', cat: 'comer', xy: [-65, -332], incluido: 'si', peso: 2,
    que: 'Mediterráneo y libanés: kebabs, hummus, platos vegetarianos.',
    dato: 'Cena sin reserva hasta las 22:30. Ideal para la primera noche, cuando todavía no reservaron nada.',
    detalles: ['Las dos tablas valen la pena: la de kebabs y la vegetariana.'],
    franjas: [f('11:30-18', 'Almuerzo'), f('18-22:30', 'Cena')],
    fuentes: ['programa', 'web', 'huespedes'], alias: 'arabe libanes vegetariano kebab',
  },
  {
    id: 'ciao-trattoria', nombre: 'Ciao Trattoria', cat: 'comer', xy: [-80, -352], incluido: 'si', peso: 2,
    que: 'Pizza sobre el Boulevard, sin reserva ni vueltas.',
    franjas: [f('12-22', 'Pizza')], fuentes: ['web'], alias: 'pizza pizzeria',
  },
  {
    id: 'stacked', nombre: 'Stacked', cat: 'comer', xy: [-94, -340], incluido: 'si', peso: 2,
    que: 'Smash burgers y milkshakes.',
    dato: 'Es la cocina que cierra más tarde. Sirve después del show de las 21.',
    franjas: [f('11-23:30', 'Hamburguesas')],
    duda: 'Si esa noche cierra a las 23:30. Algunas semanas figura solo hasta las 18.', fuentes: ['web', 'programa'], alias: 'hamburguesa burger milkshake',
  },
  {
    id: 'the-split', nombre: 'The Split', cat: 'comer', xy: [119, -363], incluido: 'si', peso: 2,
    que: 'Sándwiches de panes caseros, fríos o calientes.',
    dato: 'Pídanlos para llevar camino a la playa y se ahorran la fila del snack bar.',
    franjas: [f('11-23', 'Sándwiches')], fuentes: ['web', 'huespedes'], alias: 'sandwich sanguche',
  },
  {
    id: 'ice-cone', nombre: 'Ice Cone', cat: 'comer', xy: [89, -354], incluido: 'si', peso: 2,
    que: 'Heladería artesanal, incluida.',
    dato: 'No se paga, aunque tenga pinta de local aparte.',
    franjas: [f('11-23', 'Helados')], fuentes: ['web', 'huespedes'], alias: 'helado postre',
  },
  {
    id: 'constant-grind', nombre: 'Constant Grind', cat: 'comer', xy: [100, -336], incluido: 'si', peso: 3,
    que: 'Café y bar abierto las 24 horas, al final del Boulevard.',
    dato: 'Hay espresso a cualquier hora, también antes del amanecer. Tiene linda vista al atardecer.',
    franjas: DIA, fuentes: ['web', 'huespedes'], alias: 'cafe espresso medialuna 24 horas madrugada',
  },
  {
    id: 'ipanema', nombre: 'Ipanema', cat: 'comer', xy: [308, 129], incluido: 'si', peso: 2,
    que: 'Rodizio brasileño rodeado por el río lento.',
    dato: 'Estuvo en obra junto con el río lento. Todavía no volvió al programa del hotel.',
    duda: 'Si está abierto. Pregunten apenas llegan: si abre, es una cena más para sumar.', fuentes: ['mapa', 'huespedes'], alias: 'brasilero rodizio carne',
  },
  {
    id: 'snack-central', nombre: 'Snack bar Central', cat: 'comer', xy: [63, 148], incluido: 'si', peso: 1, aprox: true,
    que: 'Comida rápida al lado de la pileta Central.', franjas: [f('12-18', 'Snacks')], duda: 'Horario exacto.', fuentes: ['mapa'], alias: 'papas hamburguesa pancho',
  },
  {
    id: 'snack-eden', nombre: 'Snack y bar Eden', cat: 'comer', xy: [-232, -92], incluido: 'si', peso: 1,
    que: 'Barra y snacks de la pileta solo para adultos.', duda: 'Horario exacto.', fuentes: ['mapa'],
  },
  {
    id: 'snack-sax', nombre: 'Snack y bar Sax', cat: 'comer', xy: [-95, -114], incluido: 'si', peso: 1,
    que: 'Barra y snacks de la pileta tranquila.', duda: 'Horario exacto.', fuentes: ['mapa'],
  },
  {
    id: 'snack-bongos', nombre: 'Snack y bar Bongos', cat: 'comer', xy: [175, -87], incluido: 'si', peso: 1,
    que: 'Barra y snacks con música latina, junto al mini golf.', duda: 'Horario exacto.', fuentes: ['mapa'],
  },
  {
    id: 'montserrat', nombre: 'Montserrat Manor', cat: 'comer', xy: [142, -352], incluido: 'no', peso: 2,
    que: 'Cortes añejados, langosta viva y menú degustación, dentro del casino.',
    dato: 'Es la cena más cara del hotel. El bar sigue hasta las 2.',
    franjas: [f('18-23', 'Cena')], precio: 'Se paga aparte', tel: '+18499450215', fuentes: ['web'], alias: 'langosta lujo steak',
  },
  {
    id: 'awaken', nombre: 'Awaken Your Senses', cat: 'comer', xy: [-124, -354], incluido: 'no', peso: 2, edad: '18+',
    que: 'Siete pasos con proyecciones, aromas y un trago por plato.',
    dato: 'Pide un mínimo de 4 personas para abrir la mesa.',
    detalles: ['Turnos 17, 19 y 21. Los lunes no abre.', 'Se reserva con los Vacation Planners.'],
    franjas: [f('17-23', 'Turnos', { dias: [0, 2, 3, 4, 5, 6], reserva: true })], precio: 'USD 150 por persona', tel: '+18097310099', fuentes: ['web', 'huespedes'], alias: 'experiencia sensorial cena show',
  },
  {
    id: 'youyu', nombre: 'Youyu', cat: 'comer', xy: [197, -363], incluido: 'no', peso: 1,
    que: 'Fideos y cocina asiática dentro del casino.', dato: 'Lo único que sirve comida caliente a las 3 de la mañana, además del room service.',
    franjas: [f('13-28', 'Todo el día')], precio: 'Se paga aparte', fuentes: ['web', 'programa'], alias: 'noodles ramen chino',
  },

  /* ---------------- Tomar ---------------- */
  {
    id: 'moon-lounge', nombre: 'Moon Lounge', cat: 'tomar', xy: [78, -330], incluido: 'si', peso: 3, edad: '18+',
    que: 'El bar de la noche: karaoke temprano, sax, violín o DJ después.',
    dato: 'El karaoke va de 20 a 22:30. Algunas noches hay saxo o violín a las 21:30.',
    franjas: [f('20-26', 'Noche')], fuentes: ['web', 'programa'], alias: 'karaoke dj bar tragos',
  },
  {
    id: 'bowling-bar', nombre: 'Bowling Bar', cat: 'tomar', xy: [10, -334], incluido: 'si', peso: 1,
    que: 'Bar junto a las pistas. Los tragos están incluidos, la pista no.', franjas: [f('11-23')], fuentes: ['web'],
  },
  {
    id: 'zen-lounge', nombre: 'Zen Lounge', cat: 'tomar', xy: [-106, -362], incluido: 'si', peso: 1,
    que: 'Barra tranquila para esperar la mesa de Zen.', duda: 'Horario.', fuentes: ['mapa'],
  },
  {
    id: 'tiki-bar', nombre: 'Tiki Bar', cat: 'tomar', xy: [142, 217], incluido: 'si', peso: 2,
    que: 'La barra sobre la arena, entre las playas Central y Toro.', dato: 'Es la barra más cercana al agua del mapa oficial.', duda: 'Horario.', fuentes: ['mapa'], alias: 'playa tragos',
  },
  {
    id: 'sports-bar', nombre: 'Sports Bar', cat: 'tomar', xy: [207, -294], incluido: 'no', peso: 1, edad: '18+',
    que: 'Pantallas y camisetas de músicos, dentro del casino.', dato: 'En el casino los tragos no entran en el all inclusive.', franjas: [f('12-28')], precio: 'Se paga aparte', fuentes: ['web', 'programa'], alias: 'futbol partido',
  },
  {
    id: 'oro', nombre: 'Oro Nightclub', cat: 'tomar', xy: [161, -285], incluido: 'no', peso: 2, edad: '18+',
    que: 'El boliche del hotel, con DJs invitados.',
    dato: 'No está incluido. Viernes y sábado abre seguro; miércoles y jueves, pregunten.',
    detalles: ['Entrada sin cargo para mujeres de miércoles a sábado. Los tragos se pagan.'],
    franjas: [f('23-28', 'Boliche', { dias: [5, 6] })], precio: 'Entrada y tragos aparte', tel: '+18097547095', fuentes: ['web', 'programa'], alias: 'boliche disco bailar',
  },

  /* ---------------- Piletas ---------------- */
  {
    id: 'eclipse', nombre: 'Eclipse', cat: 'pileta', xy: [39, 176], incluido: 'si', peso: 3,
    que: 'La pileta grande frente al mar, donde pasan los eventos y las fiestas.', dato: 'El FlowRider está en una punta. Para dormir la siesta, busquen otra.', fuentes: ['web', 'mapa'], alias: 'piscina fiesta',
  },
  {
    id: 'central', nombre: 'Central', cat: 'pileta', xy: [39, 142], incluido: 'si', peso: 2,
    que: 'Acá pasa casi todo el programa de día: aquagym, juegos, DJ y clases de baile.', dato: 'La Pool Party suele ser los viernes a las 15. Algunos mediodías hay música en vivo.', fuentes: ['programa', 'web'], alias: 'piscina aquagym dj',
  },
  {
    id: 'woodstock', nombre: 'Woodstock', cat: 'pileta', xy: [38, 102], incluido: 'si', peso: 2,
    que: 'Rock clásico, detrás de la Central.', dato: 'Está a unos 50 metros de la Central. Buen lugar si allá no quedan reposeras.', fuentes: ['web', 'mapa'], alias: 'piscina rock',
  },
  {
    id: 'guitar', nombre: 'Guitar', cat: 'pileta', xy: [108, 176], incluido: 'si', peso: 3,
    que: 'Pop con mucha energía. Vóley acuático a las 14.', fuentes: ['web', 'programa'], alias: 'piscina guitarra voley',
  },
  {
    id: 'drums', nombre: 'Drums', cat: 'pileta', xy: [-34, 176], incluido: 'si', peso: 3,
    que: 'Rock y movimiento. Estiramiento a las 10 y bingo una vez por semana.', fuentes: ['web', 'programa'], alias: 'piscina bateria bingo',
  },
  {
    id: 'moon', nombre: 'Moon', cat: 'pileta', xy: [174, 183], incluido: 'si', peso: 2,
    que: 'Pop más suave, pegada a la playa Toro.', fuentes: ['web', 'mapa'], alias: 'piscina luna',
  },
  {
    id: 'sax', nombre: 'Sax', cat: 'pileta', xy: [-95, -67], incluido: 'si', peso: 3,
    que: 'La tranquila: música baja y vista a la laguna.', dato: 'Está lejos del mar, así que a media tarde suele quedar lugar cuando las de la playa están llenas.', fuentes: ['web', 'huespedes', 'nuestra'], alias: 'piscina tranquila siesta leer',
  },
  {
    id: 'bongos', nombre: 'Bongos', cat: 'pileta', xy: [175, -59], incluido: 'si', peso: 2,
    que: 'Música latina con servicio de comida y tragos.', fuentes: ['web', 'mapa'], alias: 'piscina salsa merengue',
  },
  {
    id: 'eden', nombre: 'Eden', cat: 'pileta', xy: [-233, -77], incluido: 'si', peso: 3, edad: 'Solo adultos',
    que: 'Solo adultos, con barra completa. Topless opcional.', dato: 'Tiene música alta y ambiente de fiesta. Para silencio, vayan a Sax.', fuentes: ['web', 'mapa'], alias: 'piscina adultos',
  },
  {
    id: 'kids', nombre: 'Pileta de chicos', cat: 'pileta', xy: [310, 196], incluido: 'si', peso: 1,
    que: 'Bajita y con juegos, en la punta del edificio 8.', dato: 'Sin chicos en el grupo, esquiven esta punta de la playa.', fuentes: ['mapa'], alias: 'piscina familiar',
  },
  {
    id: 'lazy', nombre: 'Río lento', cat: 'pileta', xy: [276, 116], incluido: 'si', peso: 2,
    que: 'Un canal que rodea Ipanema para flotar sin hacer nada.', dato: 'No es parte del parque acuático. Está detrás de la pileta de chicos y cuesta encontrarlo.', duda: 'Si está abierto. Estuvo en obra hasta fines de 2026.', fuentes: ['mapa', 'web'], alias: 'lazy river gomon inflable',
  },
  {
    id: 'isla-pool', nombre: 'Isla (socios)', cat: 'pileta', xy: [-225, 152], incluido: 'socios', peso: 1,
    que: 'Exclusiva de miembros Deluxe y VIP.', dato: 'Parece abierta al público. Piden la pulsera.', fuentes: ['mapa', 'web'],
  },
  {
    id: 'sun-pool', nombre: 'Sun (socios)', cat: 'pileta', xy: [-96, 172], incluido: 'socios', peso: 1,
    que: 'Exclusiva de miembros Hall of Fame y Chairman.', fuentes: ['mapa', 'web'],
  },
  {
    id: 'rockaway', nombre: 'Rockaway Bay', cat: 'pileta', xy: [342, -308], incluido: 'si', peso: 3, aprox: true,
    que: 'Parque acuático con 26 toboganes, 9 de ellos de alta velocidad. Incluido.',
    dato: 'Vayan a las 10 en punto y en día de semana: a la tarde se arma fila.',
    detalles: ['Se entra y se sale las veces que quieran, sin entrada ni reserva.', 'Los food trucks y el snack bar van de 12 a 18.', 'La barra de adentro es sin alcohol.', 'Lleven zapatillas de agua: se camina y se sube escalera todo el rato.'],
    duda: 'Si hay lockers. Por las dudas, lleven lo mínimo.',
    franjas: [f('10-18')], fuentes: ['web', 'huespedes'], alias: 'toboganes parque acuatico water park',
  },

  /* ---------------- Playa ---------------- */
  {
    id: 'playa-central', nombre: 'Playa Central', cat: 'playa', xy: [40, 234], incluido: 'si', peso: 3,
    que: 'La del medio, con guardavidas y la mayoría de las actividades.', dato: 'Las Olimpíadas de playa suelen ser los sábados a las 11.', fuentes: ['mapa', 'programa'], alias: 'mar arena voley',
  },
  {
    id: 'playa-toro', nombre: 'Playa Toro', cat: 'playa', xy: [178, 238], incluido: 'si', peso: 2,
    que: 'Frente al restaurante Toro. Miércoles a las 21, Beach Party.', fuentes: ['mapa', 'programa'], alias: 'mar arena fiesta',
  },
  {
    id: 'playa-trompeta', nombre: 'Playa Trompeta', cat: 'playa', xy: [242, 244], incluido: 'si', peso: 2,
    que: 'Tramo con guardavidas y sin pileta detrás.', dato: 'Sin pileta ni parlantes atrás, es el tramo más calmo.', fuentes: ['mapa', 'nuestra'], alias: 'mar arena tranquila',
  },
  {
    id: 'playa-armonica', nombre: 'Playa Armónica', cat: 'playa', xy: [-262, 218], incluido: 'si', peso: 2,
    que: 'La punta del edificio 1, lejos del ruido.', dato: 'Para llegar pasan frente al sector de socios. Las reposeras de la punta pueden ser de socios: pregunten antes de instalarse.', fuentes: ['mapa'], alias: 'mar arena tranquila',
  },
  {
    id: 'playa-ipanema', nombre: 'Playa Ipanema', cat: 'playa', xy: [318, 252], incluido: 'si', peso: 1,
    que: 'La punta familiar, frente a la pileta de chicos.', fuentes: ['mapa'], alias: 'mar arena',
  },
  {
    id: 'playa-vip', nombre: 'Sector de socios', cat: 'playa', xy: [-108, 230], incluido: 'socios', peso: 1,
    que: 'Reposeras exclusivas de miembros.', dato: 'Si los sientan ahí sin ser socios, probablemente siga una charla de ventas.', fuentes: ['mapa', 'huespedes'],
  },
  {
    id: 'kayak', nombre: 'Kayak y stand up paddle', cat: 'moverse', xy: [84, 246], incluido: 'si', peso: 2, aprox: true,
    que: 'Deportes de agua sin motor, incluidos.', dato: 'Salen solo con mar tranquilo, y acá suele haber olas. Pregunten el primer día en la playa Central.',
    detalles: ['Moto de agua, parasailing y lancha se pagan aparte.', 'No lo dejen para el final: un día de mar bravo alcanza para perderlo.'],
    duda: 'El punto exacto de la playa donde los entregan y el horario.', fuentes: ['web', 'nuestra'], alias: 'sup paddle remo deportes acuaticos snorkel',
  },

  /* ---------------- Moverse ---------------- */
  {
    id: 'body-rock', nombre: 'Gimnasio Body Rock', cat: 'moverse', xy: [110, -322], incluido: 'si', peso: 3, arriba: true,
    que: '460 m² con pesas, Skillmill, spinning, cintas y clases grupales gratis.',
    dato: 'Está en el primer piso y se sube por ascensor, por eso cuesta encontrarlo. Clases a las 8:30 y 9:30, todos los días.',
    detalles: ['16 bicis de spinning, 8 cintas, 5 elípticas, 4 bicis fijas, escaladora Climb Excite.', 'Si van apenas abre, cuenten con 6:30.'],
    franjas: [f('6-20')], fuentes: ['web', 'programa'], alias: 'gym pesas entrenar crossfit cinta clases',
  },
  {
    id: 'mini-golf', nombre: 'Mini golf Rockstar', cat: 'moverse', xy: [174, -147], incluido: 'no', peso: 2,
    que: 'Circuito al aire libre entre los edificios 5B, 6 y 7B.', dato: 'El torneo semanal figura en el programa de actividades, con encuentro en la pileta Guitar. Pregunten si ese no se cobra.',
    franjas: [f('15-22:45')], precio: 'USD 35 la vuelta, 48 el día', fuentes: ['web', 'programa', 'huespedes'], alias: 'minigolf',
  },
  {
    id: 'flowrider', nombre: 'FlowRider', cat: 'moverse', xy: [72, 176], incluido: 'no', peso: 2,
    que: 'Ola artificial para surfear, pegada a la pileta Eclipse.', dato: 'Conviene el paquete de 4 pases: son uno para cada uno.',
    franjas: [f('9-18')], precio: 'USD 40 un pase, 150 cuatro, 250 ocho', fuentes: ['web'], alias: 'surf ola',
  },
  {
    id: 'bike-path', nombre: 'Sendero de bicis', cat: 'moverse', xy: [308, -159], incluido: 'si', peso: 1, aprox: true,
    que: 'Circuito verde entre 7B, 8B y 8C. Sirve para correr.', duda: 'Si prestan bicicletas.', fuentes: ['mapa'], alias: 'bici correr running trotar',
  },
  {
    id: 'cancha', nombre: 'Cancha de básquet', cat: 'moverse', xy: [296, -67], incluido: 'si', peso: 1,
    que: 'Al lado de la sala de juegos, cerca de 7B.', duda: 'Dónde piden la pelota.', fuentes: ['mapa', 'nuestra'], alias: 'basquet futbol deporte',
  },
  {
    id: 'golf', nombre: 'Golf Cana Bay', cat: 'moverse', xy: [372, -432], incluido: 'no', peso: 2, aprox: true,
    que: 'Cancha de 18 hoyos diseñada por Nicklaus, a 10 minutos.',
    dato: 'La clínica de 20 minutos es gratis, todos los días a las 10 y a las 15, y los llevan desde el lobby. No hace falta saber jugar.',
    detalles: ['Comida y bebida del hoyo 19: incluidas.', 'Para jugar piden remera con cuello, sin jean ni malla. Las zapatillas sirven.', 'El alquiler de palos sale USD 75.'], interno: '4653', franjas: [f('10-10:20', 'Clínica gratis'), f('15-15:20', 'Clínica gratis')],
    precio: 'Salida USD 300, desde las 14 USD 180', fuentes: ['web'], alias: 'clinica clase nicklaus',
  },

  /* ---------------- Diversión ---------------- */
  {
    id: 'teatro', nombre: 'Teatro', cat: 'show', xy: [266, -314], incluido: 'si', peso: 3,
    que: 'Un show distinto cada noche a las 21: Queen, Michael Jackson, Beatles…', dato: 'La puerta queda al fondo, pasando el casino: unos 5 minutos desde el lobby.',
    franjas: [f('21-22', 'Show')], fuentes: ['programa', 'web'], alias: 'show espectaculo tributo queen',
  },
  {
    id: 'terraza-eclipse', nombre: 'Terraza Eclipse', cat: 'show', xy: [42, -302], incluido: 'si', peso: 2,
    que: 'Música en vivo al aire libre antes del show, casi todas las noches a las 19:30.', dato: 'Con el canal de fondo, es la foto del atardecer del edificio principal.',
    franjas: [f('19:30-20:30', 'Música en vivo', { dias: [1, 2, 3, 6] }), f('20-21', 'Banda en vivo', { dias: [0] }), f('21:30-22:30', 'Banda en vivo', { dias: [4] }), f('22-24', 'DJ', { dias: [5] })], fuentes: ['programa', 'mapa'], alias: 'banda musica vivo',
  },
  {
    id: 'casino', nombre: 'Casino', cat: 'diversion', xy: [167, -334], incluido: 'no', peso: 3, edad: '18+',
    que: '4.200 m² de mesas y tragamonedas.', dato: 'Entrar es gratis, jugar y tomar no. Adentro está medio museo: Lady Gaga, Elvis, Axl Rose.',
    detalles: ['Piden documento en la puerta.', 'La sala de póker abre de 18 a 4.', 'Los miércoles a las 23:30 suele haber música latina en el bar central.'],
    franjas: [f('12-28', 'Abierto', { dias: [0, 1, 2, 3, 4] }), f('12-31', 'Abierto', { dias: [5, 6] })], fuentes: ['web', 'mapa'], alias: 'ruleta poker blackjack tragamonedas',
  },
  {
    id: 'bowling', nombre: 'Bowling', cat: 'diversion', xy: [27, -348], incluido: 'no', peso: 2,
    que: 'Pistas en pleno Boulevard.', franjas: [f('9-23')], precio: 'USD 12 por persona', fuentes: ['web'], alias: 'bolos',
  },
  {
    id: 'escapology', nombre: 'Sala de escape', cat: 'diversion', xy: [-93, -376], incluido: 'no', peso: 1,
    que: 'Escapology, sobre el Boulevard.', dato: 'Plan perfecto si llueve: son 4, el tamaño justo.', franjas: [f('11-23')], precio: 'USD 45 por persona', fuentes: ['web'], alias: 'escape room lluvia',
  },
  {
    id: 'laser', nombre: 'Laser Tag', cat: 'diversion', xy: [68, -364], incluido: 'no', peso: 1,
    que: 'Frente a Moon Lounge.', franjas: [f('15-24')], precio: 'Desde USD 20 por persona, 2 rondas', fuentes: ['web'],
  },
  {
    id: 'arcade', nombre: 'Arcade', cat: 'diversion', xy: [79, -372], incluido: 'no', peso: 1,
    que: 'Fichines al lado de la heladería.', franjas: [f('9-23')], precio: 'Se paga aparte', fuentes: ['web'], alias: 'fichines juegos',
  },
  {
    id: 'forza', nombre: 'Simulador Forza', cat: 'diversion', xy: [-60, -366], incluido: 'no', peso: 1,
    que: 'Butaca de carrera frente a Ciao Trattoria.', dato: 'El crédito del resort no vale acá.', franjas: [f('10-24')], precio: 'USD 15 por 6 min, 25 por 10', fuentes: ['web'], alias: 'autos carrera',
  },
  {
    id: 'vr', nombre: 'Realidad virtual', cat: 'diversion', xy: [-104, -330], incluido: 'no', peso: 1,
    que: 'Juegos de VR sobre el Boulevard.', franjas: [f('10-24')], precio: 'Se paga aparte', fuentes: ['web'],
  },
  {
    id: 'kids-club', nombre: 'Roxity Kids Club', cat: 'diversion', xy: [-118, -306], incluido: 'si', peso: 1, arriba: true,
    que: 'Club de chicos de 4 a 12 años.', franjas: [f('10-13'), f('14-22:45')], fuentes: ['programa', 'web'],
  },

  /* ---------------- Calma ---------------- */
  {
    id: 'rock-spa', nombre: 'Rock Spa', cat: 'calma', xy: [97, -370], incluido: 'no', peso: 3, arriba: true,
    que: '5.500 m² con circuito de aguas: hidromasajes, sauna, vapor, sala de hielo.',
    dato: 'Si tienen el crédito del resort, úsenlo acá. Ojo: igual se paga en efectivo un cargo de servicio del 35%.',
    detalles: ['El circuito cierra a las 17. Llegar a la mañana rinde más.', 'Los masajes arrancan a las 9. En pareja, 50 minutos salen USD 510.', 'Lleven malla y lleguen una hora antes, o una y media si pagaron el circuito.', 'Si no se presentan, pierden el turno. Con quemaduras de sol pueden negarles el masaje.'], interno: '4444',
    franjas: [f('8-18')], precio: 'Circuito USD 60. Masajes desde USD 250', fuentes: ['web', 'huespedes', 'programa'], alias: 'masaje sauna hidroterapia',
  },
  {
    id: 'posh', nombre: 'Posh', cat: 'calma', xy: [88, -376], incluido: 'no', peso: 1, arriba: true,
    que: 'Peluquería, uñas y barbería.', interno: '4151', franjas: [f('9-18')], precio: 'Se paga aparte', fuentes: ['web', 'programa'], alias: 'manicura pelo',
  },
  {
    id: 'laguna-sax', nombre: 'Laguna del edificio 3', cat: 'calma', xy: [-99, -168], incluido: 'si', peso: 1,
    que: 'Reserva natural entre 2B, 3 y 4B.', dato: 'Vuelta corta a la sombra para ver aves temprano.', fuentes: ['mapa', 'nuestra'], alias: 'caminar naturaleza aves',
  },
  {
    id: 'laguna-1c', nombre: 'Laguna del edificio 1C', cat: 'calma', xy: [-224, -172], incluido: 'si', peso: 1,
    que: 'Reserva natural entre 1B, 1C y 2B. En el mapa oficial también es un paseo para mascotas.', fuentes: ['mapa'], alias: 'caminar naturaleza',
  },
  {
    id: 'canal', nombre: 'Canal de agua', cat: 'calma', xy: [40, -190], incluido: 'si', peso: 1,
    que: 'La línea recta que une la terraza con los jardines.', dato: 'Sirve para ubicarse. Con el edificio principal a la espalda, síganlo y salen al mar.', fuentes: ['mapa', 'nuestra'], alias: 'orientarse foto',
  },

  /* ---------------- Servicios ---------------- */
  {
    id: 'recepcion', nombre: 'Recepción', cat: 'servicio', xy: [36, -356], incluido: 'si', peso: 3,
    que: 'Check-in 15:00 y check-out 12:00.', dato: 'Si llegan antes les dan la pulsera, guardan las valijas y ya pueden comer.', detalles: ['Solo aceptan pasaporte vigente para el check-in.'],
    franjas: DIA, tel: '+18096870000', fuentes: ['faq'], alias: 'lobby front desk check in valijas',
  },
  {
    id: 'concierge', nombre: 'Concierge', cat: 'servicio', xy: [44, -332], incluido: 'si', peso: 2,
    que: 'Reservas, quejas, reposición del minibar y tour de memorabilia.', dato: 'La guitarra gratis se pide en este lobby, de 7 a 23.', franjas: DIA, fuentes: ['web', 'programa'], alias: 'guitarra fender vinilos ayuda',
  },
  {
    id: 'reservas', nombre: 'Escritorio de reservas', cat: 'servicio', xy: [-165, -346], incluido: 'si', peso: 3,
    que: 'Lobby de Grupos: acá se reservan las cenas.', dato: 'Primera parada después del check-in. También se puede por la web de reservas del hotel, con habitación, nombre y número de confirmación.',
    franjas: [f('9-17')], fuentes: ['web', 'faq'], alias: 'reservar restaurante groups lobby',
  },
  {
    id: 'planners', nombre: 'Vacation Planners', cat: 'servicio', xy: [-14, -330], incluido: 'si', peso: 2,
    que: 'Excursiones, spa y experiencias.', detalles: ['También arman cata de ron, clase de coctelería y cena en la playa, pagando.'], tel: '+18097310099', franjas: [f('8-20')], fuentes: ['faq', 'web'], alias: 'excursiones saona tours',
  },
  {
    id: 'ventas', nombre: 'Sales Center', cat: 'servicio', xy: [-96, 107], incluido: 'si', peso: 1,
    que: 'Oficina de venta de membresías (tiempo compartido).', dato: 'Si los invitan a un desayuno o a un "regalo de bienvenida", termina acá y dura más de 90 minutos.', fuentes: ['mapa', 'huespedes'], alias: 'timeshare tiempo compartido membresia',
  },
  {
    id: 'legendary', nombre: 'Welcome Center', cat: 'servicio', xy: [-45, -358], incluido: 'si', peso: 1,
    que: 'Mostrador del programa de socios.', dato: 'No es trámite obligatorio del check-in. Se puede decir "no, gracias".', fuentes: ['mapa', 'huespedes'], alias: 'timeshare legendary',
  },
  {
    id: 'medico', nombre: 'Médico (casino)', cat: 'servicio', xy: [222, -290], incluido: 'no', peso: 2,
    que: 'Atención las 24 horas.', dato: 'Consulta y remedios se cobran: guarden el recibo para la asistencia al viajero.', franjas: DIA, precio: 'Se paga aparte', fuentes: ['mapa', 'faq'], alias: 'doctor emergencia enfermeria',
  },
  {
    id: 'medico-playa', nombre: 'Médico (playa)', cat: 'servicio', xy: [-264, 142], incluido: 'no', peso: 2,
    que: 'Consultorio al lado de Isla.', precio: 'Se paga aparte', duda: 'Horario.', fuentes: ['mapa'], alias: 'doctor emergencia enfermeria',
  },
  {
    id: 'farmacia', nombre: 'Cana Market y farmacia', cat: 'tienda', xy: [-120, -334], incluido: 'no', peso: 2,
    que: 'Remedios, protector solar y cosas olvidadas.', dato: 'Los precios son de hotel. Traigan protector y repelente de casa.', precio: 'Se paga aparte', fuentes: ['mapa', 'nuestra'], alias: 'protector solar kiosco',
  },
  {
    id: 'rock-shop', nombre: 'Rock Shop', cat: 'tienda', xy: [58, -354], incluido: 'no', peso: 1,
    que: 'Remeras y pins. Adentro está el traje de Paulina Rubio.', franjas: [f('8-23')], precio: 'Se paga aparte', fuentes: ['web'], alias: 'remera souvenirs regalos',
  },
  {
    id: 'cajero', nombre: 'Cajero automático', cat: 'servicio', xy: [51, -344], incluido: 'si', peso: 1,
    que: 'Junto a la Rock Shop. Hay otro en el Lobby de Grupos.', fuentes: ['mapa'], alias: 'atm plata efectivo pesos',
  },
  {
    id: 'business', nombre: 'Centro de negocios', cat: 'servicio', xy: [-133, -342], incluido: 'si', peso: 1,
    que: 'Computadoras e impresora, en el @bizz. 30 minutos gratis.', dato: 'Para imprimir pases de abordar o el e-ticket de salida.', franjas: [f('8-22')], fuentes: ['web', 'mapa'], alias: 'imprimir computadora',
  },
  {
    id: 'gaming', nombre: 'Gaming Room', cat: 'diversion', xy: [318, -104], incluido: 'si', peso: 1,
    que: 'Sala de videojuegos entre 7B y 8B.', duda: 'Si se cobra.', fuentes: ['mapa'], alias: 'play videojuegos',
  },

  /* ---------------- Barras y snacks de las piletas (29 y 36 del mapa oficial) ---------------- */
  {
    id: 'snack-isla', nombre: 'Snack bar Isla', cat: 'comer', xy: [-250, 141], incluido: 'si', peso: 1, aprox: true,
    que: 'Comida rápida entre el edificio 1A y la pileta Isla.', dato: 'La pileta es de socios. El mapa no aclara si el snack también.', duda: 'Horario y si atiende a todos.', fuentes: ['mapa'], alias: 'papas hamburguesa pancho',
  },
  {
    id: 'bar-isla', nombre: 'Barra Isla', cat: 'tomar', xy: [-225, 162], incluido: 'socios', peso: 1,
    que: 'La barra de la pileta de socios.', fuentes: ['mapa'],
  },
  {
    id: 'snack-drums', nombre: 'Snack bar Drums', cat: 'comer', xy: [-73, 144], incluido: 'si', peso: 1,
    que: 'Comida rápida entre las piletas Sun y Drums.', duda: 'Horario exacto.', fuentes: ['mapa'], alias: 'papas hamburguesa pancho',
  },
  {
    id: 'bar-drums', nombre: 'Barra Drums', cat: 'tomar', xy: [-54, 176], incluido: 'si', peso: 1,
    que: 'Tragos pegados a la pileta Drums.', duda: 'Horario exacto.', fuentes: ['mapa'], alias: 'tragos pileta',
  },
  {
    id: 'snack-eclipse', nombre: 'Snack bar Eclipse', cat: 'comer', xy: [5, 196], incluido: 'si', peso: 1, aprox: true,
    que: 'El más cómodo desde la arena: entre la pileta Eclipse y la playa Central.', duda: 'Horario exacto.', fuentes: ['mapa'], alias: 'papas hamburguesa pancho playa',
  },
  {
    id: 'bar-central', nombre: 'Barra Central', cat: 'tomar', xy: [38, 127], incluido: 'si', peso: 1,
    que: 'La barra de la pileta donde pasan los juegos.', duda: 'Horario exacto.', fuentes: ['mapa'], alias: 'tragos pileta swim up',
  },
  {
    id: 'bar-guitar', nombre: 'Barra Guitar', cat: 'tomar', xy: [131, 175], incluido: 'si', peso: 1,
    que: 'Tragos entre Guitar y Moon.', duda: 'Horario exacto.', fuentes: ['mapa'], alias: 'tragos pileta',
  },
  {
    id: 'bar-kids', nombre: 'Barra Ipanema', cat: 'tomar', xy: [349, 189], incluido: 'si', peso: 1, aprox: true,
    que: 'La barra de la punta familiar, junto al edificio 8A.', duda: 'Horario exacto.', fuentes: ['mapa'], alias: 'tragos pileta',
  },
  {
    id: 'snack-rockaway', nombre: 'Food trucks de Rockaway', cat: 'comer', xy: [370, -300], incluido: 'si', peso: 1, aprox: true,
    que: 'El almuerzo sin salir del parque acuático.', franjas: [f('12-18', 'Snacks')], fuentes: ['web', 'mapa'], alias: 'papas hamburguesa pancho',
  },
  {
    id: 'bar-rockaway', nombre: 'Barra de Rockaway', cat: 'tomar', xy: [360, -276], incluido: 'si', peso: 1, aprox: true,
    que: 'Jugos y gaseosas. La web dice que es sin alcohol.', franjas: [f('10-18')], fuentes: ['web', 'mapa'],
  },
  {
    id: 'bar-casino', nombre: 'Bar central del casino', cat: 'tomar', xy: [176, -338], incluido: 'no', peso: 1, edad: '18+',
    que: 'La barra ovalada, con el vestido de Lady Gaga al lado.', dato: 'Miércoles a las 23:30, música latina.', franjas: [f('12-28')], precio: 'Se paga aparte', fuentes: ['web', 'mapa'], alias: 'tragos musica latina',
  },
  {
    id: 'uncorked', nombre: 'Uncorked', cat: 'tomar', xy: [-4, -334], incluido: 'no', peso: 1,
    que: 'Vinoteca sobre el Boulevard, con catas.', precio: 'Se paga aparte', duda: 'Horario. La web no lo publica.', fuentes: ['web', 'mapa'], alias: 'vino cata vinoteca',
  },

  /* ---------------- Piletas de los edificios del fondo ---------------- */
  ...([['3', -99, -238], ['6', 173, -239], ['8C', 303, -239]] as [string, number, number][]).map(([n, x, y]): Lugar => ({
    id: `swim-${n.toLowerCase()}`, nombre: `Canal del edificio ${n}`, cat: 'pileta', xy: [x, y], incluido: 'si', peso: 1,
    que: `Pileta larga pegada a la planta baja del ${n}, con entrada desde los cuartos.`, duda: 'Si la puede usar cualquiera o solo esas habitaciones.', fuentes: ['mapa', 'nuestra'], alias: 'swim up piscina',
  })),
  {
    id: 'reserva-2a', nombre: 'Reserva entre 2A y 4A', cat: 'calma', xy: [-94, -6], incluido: 'si', peso: 1,
    que: 'Parque marcado como reserva natural, entre el mar y el canal ancho.', fuentes: ['mapa'], alias: 'caminar naturaleza verde',
  },
  {
    id: 'reserva-5a', nombre: 'Reserva entre 5A y 7A', cat: 'calma', xy: [178, -14], incluido: 'si', peso: 1,
    que: 'La otra reserva natural grande, detrás de Toro.', fuentes: ['mapa'], alias: 'caminar naturaleza verde',
  },

  /* ---------------- Mostradores que faltaban ---------------- */
  {
    id: 'vip-check-in', nombre: 'Check-in VIP', cat: 'servicio', xy: [53, -367], incluido: 'socios', peso: 1,
    que: 'Mostrador aparte dentro del lobby principal.', duda: 'A quién atiende. Si la reserva dice Rock Royalty, pregunten si les toca acá.', fuentes: ['mapa'], alias: 'rock royalty lobby',
  },
  {
    id: 'resort-services', nombre: 'Resort Services', cat: 'servicio', xy: [40, -326], incluido: 'si', peso: 1,
    que: 'Mostrador de atención en el lobby principal, camino a la terraza.', duda: 'Qué resuelve ahí y qué en Concierge.', fuentes: ['mapa'], alias: 'quejas ayuda toallas',
  },
  {
    id: 'concierge-grupos', nombre: 'Concierge del Lobby de Grupos', cat: 'servicio', xy: [-170, -318], incluido: 'si', peso: 1,
    que: 'El segundo concierge, para no volver hasta el lobby principal.', fuentes: ['mapa'], alias: 'ayuda groups lobby',
  },
  {
    id: 'on-tour', nombre: 'Mostrador On Tour', cat: 'servicio', xy: [-24, -352], incluido: 'si', peso: 2, aprox: true,
    que: 'Acá se confirma el horario del traslado al aeropuerto. Está frente a The Market.', dato: 'Pasen el día anterior a la vuelta.', franjas: [f('9-17')], fuentes: ['faq'], alias: 'traslado aeropuerto transfer van',
  },
  {
    id: 'cajero-grupos', nombre: 'Cajero del Lobby de Grupos', cat: 'servicio', xy: [-176, -304], incluido: 'si', peso: 1,
    que: 'El otro cajero, junto al salón Avalon.', fuentes: ['mapa'], alias: 'atm plata efectivo pesos',
  },
  {
    id: 'bodas', nombre: 'Oficina de bodas', cat: 'servicio', xy: [-132, -292], incluido: 'si', peso: 1,
    que: 'Casamientos y renovación de votos.', fuentes: ['mapa'], alias: 'casamiento weddings',
  },
  {
    id: 'mascotas-1c', nombre: 'Paseo de mascotas 1C', cat: 'servicio', xy: [-232, -164], incluido: 'si', peso: 1,
    que: 'Zona Unleashed, sobre la laguna del edificio 1C.', fuentes: ['mapa'], alias: 'perro unleashed',
  },
  {
    id: 'mascotas-8c', nombre: 'Paseo de mascotas 8C', cat: 'servicio', xy: [282, -170], incluido: 'si', peso: 1,
    que: 'Zona Unleashed, junto al sendero de bicis.', fuentes: ['mapa'], alias: 'perro unleashed',
  },

  /* ---------------- Tiendas ---------------- */
  ...([
    ['rock-studio', 'Rock Studio', 6, -360, 'Fotos profesionales de las vacaciones. Frente a The Market, junto a la Rock Shop.', [f('8-21')], 'fotos fotografo'],
    ['cana-kids', 'Cana Market Kids', -122, -318, 'Juguetes, golosinas y ropa de chicos, al lado de Los Gallos.', [f('8-23')], 'golosinas juguetes'],
    ['sunglassestime', 'Sunglassestime', 96, -358, 'Anteojos de sol, al lado de la heladería.', [f('9-23:45')], 'lentes anteojos'],
    ['sun-shades', 'Sun and Shades', -72, -354, 'Más anteojos de sol, al lado de Ciao Trattoria.', [f('9-23')], 'lentes anteojos'],
    ['little-switzerland', 'Little Switzerland', 124, -338, 'Relojes y joyas en la entrada del casino.', [f('10-23:30')], 'joyeria reloj'],
    ['pandora', 'Pandora', 6, -346, 'Joyería, frente al Bowling Bar.', [f('8-22:30', undefined, { dias: [0, 1, 2, 3, 4] }), f('8-23', undefined, { dias: [5, 6] })], 'joyeria pulsera'],
    ['swarovski', 'Swarovski', 16, -346, 'Cristales, frente al Bowling Bar.', [f('8-22:30', undefined, { dias: [0, 1, 2, 3, 4] }), f('8-23', undefined, { dias: [5, 6] })], 'joyeria cristal'],
    ['pro-shop', 'Golf Pro Shop', 352, -402, 'La tienda de la cancha de golf.', undefined, 'golf ropa'],
    ['tienda-rockaway', 'Tienda de Rockaway', 330, -276, 'La tienda del parque acuático, para lo que se hayan olvidado.', [f('10-18')], 'malla ojotas'],
  ] as [string, string, number, number, string, Franja[] | undefined, string][]).map(([id, nombre, x, y, que, franjas, alias]): Lugar => ({
    id, nombre, cat: 'tienda', xy: [x, y], incluido: 'no', peso: 1, aprox: true, que, ...(franjas ? { franjas } : { duda: 'Horario.' }), precio: 'Se paga aparte', fuentes: ['pro-shop'].includes(id) ? ['mapa'] : ['web'], alias: `tienda compras ${alias}`,
  })),
  {
    id: 'tiendas-boulevard', nombre: 'Otras tiendas del Boulevard', cat: 'tienda', xy: [30, -340], incluido: 'no', peso: 1, aprox: true,
    que: 'Las que la web nombra sin decir en qué local están.',
    detalles: ['Getrum (ron y café dominicano): 8 a 24.', 'Henna Studio (tatuajes temporarios): 12 a 24.', 'Billabong: 8 a 22:30, viernes y sábado hasta las 23.', 'Quiksilver, Agua Menta y Tumbler: 9 a 23.', 'Amatista (estética dental): 11 a 19.'],
    precio: 'Se paga aparte', duda: 'El local exacto de cada una.', fuentes: ['web'], alias: 'tienda compras ron cafe dominicano henna tatuaje billabong quiksilver malla getrum agua menta tumbler termo regalos',
  },
  ...([['4A', -24, 122], ['5A', 100, 122], ['7A', 248, 132]] as [string, number, number][]).map(([n, x, y]): Lugar => ({
    id: `tienda-${n.toLowerCase()}`, nombre: `Tienda del ${n}`, cat: 'tienda', xy: [x, y], incluido: 'no', peso: 1, aprox: true,
    que: `Local al aire libre junto al edificio ${n}. Sirve para no volver al Boulevard por un protector.`, precio: 'Se paga aparte', duda: 'Qué venden y el horario.', fuentes: ['mapa'], alias: 'tienda compras protector solar kiosco',
  })),

  /* ---------------- Salones, plazas y jardines ---------------- */
  ...([
    ['avalon', 'Salón Avalon', -212, -272, 'Salón de convenciones. En el foyer hay dos reliquias.', '66'],
    ['fillmore', 'Salón Fillmore', -214, -352, 'El salón más grande. A veces pasa música en vivo por fechas especiales.', '65'],
    ['board', 'Board of Directors', -166, -286, 'Sala de reuniones, en el primer piso.', '67'],
    ['odeon', 'Odeon', -150, -300, 'Sala de reuniones, en el primer piso.', '68'],
    ['palm-garden', 'Palm Garden', -92, -262, 'Jardín entre el edificio 3 y Los Gallos.', '70'],
    ['palm-garden-sax', 'Palm Garden de Sax', -66, -114, 'Jardín al lado de la pileta Sax.', '70'],
    ['isle-of-wight', 'Isle of Wight', -226, 40, 'Plaza de eventos entre 1A y 2A.', '71'],
    ['gazebo-armonica', 'Gazebo Armónica', -297, 180, 'Glorieta sobre el agua, en la punta de la playa Armónica.', '72'],
    ['gazebo-piano', 'Gazebo Piano', -160, 163, 'Glorieta frente al edificio 2A.', '73'],
    ['element-terrace', 'Element Terrace', -96, 88, 'Terraza de eventos del Sales Center.', '74'],
    ['plaza-woodstock', 'Plaza Woodstock', 39, 12, 'La plaza grande entre 4A y 5A, detrás de la pileta Woodstock.', '75'],
    ['toro-terrace', 'Terraza Toro', 175, 94, 'Terraza de eventos del lado de atrás de Toro.', '76'],
    ['gazebo-trompeta', 'Gazebo Trompeta', 239, 186, 'Glorieta frente al 7A. Buena foto con el mar atrás.', '77'],
    ['jardin-ipanema', 'Jardín Ipanema', 354, 164, 'Jardín junto al 8A.', '78'],
    ['tropicana', 'Plaza Tropicana', 306, 20, 'Plaza de eventos entre 7A y 8A.', '79'],
  ] as [string, string, number, number, string, string][]).map(([id, nombre, x, y, que]): Lugar => ({
    id, nombre, cat: 'evento', xy: [x, y], incluido: 'si', peso: 1, que, ...(['board', 'odeon'].includes(id) ? { arriba: true } : {}), ...(['gazebo-piano', 'gazebo-trompeta', 'plaza-woodstock'].includes(id) ? {} : { aprox: true }), fuentes: ['mapa'], alias: 'evento salon jardin plaza boda',
  })),

  /* ---------------- Seguridad ---------------- */
  ...([['Socios', -91, 224], ['Central', 27, 226], ['Trompeta', 239, 226]] as [string, number, number][]).map(([n, x, y]): Lugar => ({
    id: `guardavidas-${n.toLowerCase()}`, nombre: `Guardavidas ${n}`, cat: 'seguridad', xy: [x, y], incluido: 'si', peso: 2,
    que: 'Torre del mapa oficial. Métanse al mar frente a una de las tres.', duda: 'Horario.', fuentes: ['mapa'], alias: 'salvavidas bandera mar',
  })),
  ...([
    ['Playa Armónica', -256, 205], ['Playa Central', 5, 214], ['Playa Ipanema', 391, 179], ['Isle of Wight', -222, 20], ['Reserva 2A', -114, 18], ['Plaza Woodstock', 40, 40], ['Plaza Tropicana', 302, -4],
    ['Canal, lado 4B norte', 14, -162], ['Canal, lado 4B sur', 14, -234], ['Canal, lado 5B norte', 71, -164], ['Canal, lado 5B sur', 71, -234], ['Gaming Room', 303, -88], ['Teatro', 306, -352], ['Entrada principal', 44, -412], ['Casino', 148, -257], ['Palm Garden', -68, -259], ['Convenciones oeste', -304, -336], ['Convenciones fondo', -201, -432],
  ] as [string, number, number][]).map(([n, x, y], i): Lugar => ({
    id: `reunion-${i + 1}`, nombre: `Reunión: ${n}`, cat: 'seguridad', xy: [x, y], incluido: 'si', peso: 1, aprox: true,
    que: 'Punto de reunión si hay que evacuar.', fuentes: ['mapa'], alias: 'evacuacion emergencia punto de encuentro',
  })),

  /* ---------------- Baños (los que se buscan con apuro) ---------------- */
  ...([
    ['2A', -132, 130], ['4A', -8, 138], ['5A', 94, 135], ['7A', 263, 144], ['Ipanema', 307, 112], ['Plaza Woodstock', 5, 59], ['4B', 6, -99], ['Eden', -216, -108],
    ['Sax', -84, -105], ['Bongos', 189, -80], ['Isla', -206, 102], ['Toro', 196, 131], ['Lobby', 20, -372], ['Boulevard', -58, -352], ['Casino', 128, -372], ['Teatro', 226, -330],
    ['Avalon', -222, -296], ['Lobby de Grupos', -153, -314], ['Zen', -137, -360], ['Lobby, lado Rock Shop', 64, -368], ['Playa Isla', -203, 188], ['Plaza Woodstock este', 77, -9], ['Playa Toro', 206, 178],
    ['Playa Ipanema', 284, 212], ['Tropicana', 274, 41], ['Gaming oeste', 326, -104], ['Gaming este', 340, -86],
  ] as [string, number, number][]).map(([n, x, y]): Lugar => ({
    id: `bano-${n.toLowerCase().replace(/[\s,]+/g, '-')}`, nombre: `Baño ${n}`, cat: 'bano', xy: [x, y], incluido: 'si', peso: 1, que: 'Baño público del mapa oficial.', fuentes: ['mapa'], alias: 'toilette',
  })),
]

/** Edificios de habitaciones, con los colores del mapa oficial, y qué dice la gente de cada uno. */
export const EDIFICIOS: { id: string; color: string; nota: string; mar: 0 | 1 | 2 | 3; ruido: 0 | 1 | 2 | 3 }[] = [
  { id: '1A', color: '#8E7CC3', mar: 3, ruido: 1, nota: 'Frente al mar y al lado de Isla. Lejos del edificio principal.' },
  { id: '1B', color: '#8E7CC3', mar: 1, ruido: 1, nota: 'Vecino de la pileta Eden, solo adultos.' },
  { id: '1C', color: '#E3A02C', mar: 0, ruido: 1, nota: 'Pegado al centro de convenciones y a la laguna.' },
  { id: '2A', color: '#E07B45', mar: 3, ruido: 1, nota: 'Frente al mar, junto al sector de socios.' },
  { id: '2B', color: '#E07B45', mar: 1, ruido: 1, nota: 'A un paso de Eden, Sax y el Boulevard.' },
  { id: '3', color: '#E3A02C', mar: 0, ruido: 1, nota: 'El más cerca de Los Gallos y Zen. Vista a la laguna.' },
  { id: '4A', color: '#E8C24A', mar: 3, ruido: 3, nota: 'Central y frente al mar: entre Drums, Eclipse y Central. Cómodo y ruidoso.' },
  { id: '4B', color: '#E8C24A', mar: 1, ruido: 1, nota: 'A mitad de camino entre lobby y playa. Muy equilibrado.' },
  { id: '5A', color: '#D9534F', mar: 3, ruido: 3, nota: 'El favorito en los foros: central, playa y Toro a la salida.' },
  { id: '5B', color: '#D9534F', mar: 1, ruido: 1, nota: 'Equilibrado, con Bongos y el mini golf al lado.' },
  { id: '6', color: '#E3A02C', mar: 0, ruido: 1, nota: 'El más cerca del casino, el gimnasio y el teatro.' },
  { id: '7A', color: '#93B874', mar: 3, ruido: 2, nota: 'Frente al mar, entre Toro e Ipanema. Zona de familias.' },
  { id: '7B', color: '#93B874', mar: 1, ruido: 1, nota: 'Cerca del teatro y el parque acuático.' },
  { id: '8A', color: '#6C9BD2', mar: 3, ruido: 2, nota: 'La punta de las familias, con la pileta de chicos.' },
  { id: '8B', color: '#6C9BD2', mar: 1, ruido: 1, nota: 'El más cerca de Rockaway Bay. Lejos de todo lo demás.' },
  { id: '8C', color: '#E3A02C', mar: 0, ruido: 1, nota: 'Entre el teatro y el parque acuático.' },
]
