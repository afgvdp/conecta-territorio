/* Conecta Territorio · datos del prototipo.
   Todo es ilustrativo salvo los bloques que indican su fuente en su propio comentario.
   Lo que va entre las marcas web:fuera no se publica en la web (lo quita publicar_web.py). */
window.CT = {};

CT.yo = 'yo';

CT.niveles = [
  { n: 1, nombre: 'Curioso', min: 0 },
  { n: 2, nombre: 'Explorador', min: 100 },
  { n: 3, nombre: 'Conector', min: 250 },
  { n: 4, nombre: 'Impulsor', min: 500 },
  { n: 5, nombre: 'Embajador', min: 900 }
];

CT.estados = [
  { id: 'borrador', nombre: 'Borrador' },
  { id: 'validacion', nombre: 'En validación' },
  { id: 'abierto', nombre: 'Abierto' },
  { id: 'equipo', nombre: 'Equipo en formación' },
  { id: 'activo', nombre: 'Activo' },
  { id: 'piloto', nombre: 'En piloto' },
  { id: 'cerrado', nombre: 'Cerrado' },
  { id: 'escalado', nombre: 'Escalado' }
];

CT.areas = ['Mantenimiento', 'Circulación', 'Estaciones', 'Personas y Formación', 'Sistemas', 'Seguridad', 'Servicios centrales'];

CT.etapas = [
  { id: 'Nueva incorporación', corto: 'Nueva', tramo: 'menos de 3 años' },
  { id: 'En crecimiento', corto: 'Crecimiento', tramo: '3 a 10 años' },
  { id: 'Sénior', corto: 'Sénior', tramo: '10 a 25 años' },
  { id: 'Legado', corto: 'Legado', tramo: 'más de 25 años o cambio de puesto' }
];

/* lab = lado de la etiqueta en el mapa (r, l, t, b) */
CT.territorios = [
  { id: 'monforte', nombre: 'Monforte de Lemos', region: 'Galicia', lon: -7.51, lat: 42.52, lab: 't', entorno: 'Rural', ensena: 'Llegar a instalaciones dispersas sin perder la mañana' },
  { id: 'leon', nombre: 'León', region: 'Castilla y León', lon: -5.57, lat: 42.6, lab: 't', entorno: 'Urbano intermedio', ensena: 'Avisar a tiempo cuando llegan la nieve y el hielo' },
  { id: 'venta', nombre: 'Venta de Baños', region: 'Castilla y León', lon: -4.49, lat: 41.92, lab: 'r', entorno: 'Rural', ensena: 'Cubrir guardias en líneas de baja densidad' },
  { id: 'bilbao', nombre: 'Bilbao', region: 'País Vasco', lon: -2.93, lat: 43.26, lab: 't', entorno: 'Urbano grande', ensena: 'Coordinar a varias contratas en poco espacio' },
  { id: 'zaragoza', nombre: 'Zaragoza', region: 'Aragón', lon: -0.89, lat: 41.65, lab: 'r', entorno: 'Urbano grande', ensena: 'Prevención compartida entre equipos' },
  { id: 'teruel', nombre: 'Teruel', region: 'Aragón', lon: -1.11, lat: 40.34, lab: 'r', entorno: 'Rural', ensena: 'Atender bien una estación pequeña con pocos recursos' },
  { id: 'barcelona', nombre: 'Barcelona', region: 'Cataluña', lon: 2.17, lat: 41.39, lab: 't', entorno: 'Urbano grande', ensena: 'Informar al viajero cuando hay una incidencia' },
  { id: 'valencia', nombre: 'València', region: 'Comunitat Valenciana', lon: -0.38, lat: 39.47, lab: 'r', entorno: 'Urbano grande', ensena: 'Encontrar el repuesto raro a la primera' },
  { id: 'madrid', nombre: 'Madrid', region: 'Servicios centrales', lon: -3.7, lat: 40.42, lab: 'r', entorno: 'Servicios centrales', ensena: 'Una sola plantilla para el mismo trámite' },
  { id: 'alcazar', nombre: 'Alcázar de San Juan', region: 'Castilla-La Mancha', lon: -3.21, lat: 39.39, lab: 'b', entorno: 'Urbano intermedio', ensena: 'Guardar lo que sabe quien lleva treinta años' },
  { id: 'merida', nombre: 'Mérida', region: 'Extremadura', lon: -6.34, lat: 38.92, lab: 'r', entorno: 'Urbano intermedio', ensena: 'Adelantarse al verano: vegetación y calor' },
  { id: 'sevilla', nombre: 'Sevilla', region: 'Andalucía', lon: -5.98, lat: 37.39, lab: 'r', entorno: 'Urbano grande', ensena: 'Enseñar el oficio en campo desde el primer día' },
  { id: 'almeria', nombre: 'Almería', region: 'Andalucía', lon: -2.46, lat: 36.84, lab: 'r', entorno: 'Urbano intermedio', ensena: 'Aprovechar ventanas de mantenimiento muy cortas' }
];

CT.personas = [
  { id: 'yo', nombre: 'Marta G.', rol: 'Técnica de mantenimiento', area: 'Mantenimiento', terr: 'bilbao', etapa: 'En crecimiento', disp: 'Disponible', sabe: ['Trabajos nocturnos', 'Planificación de rutas'], bio: 'Tú. Llevas siete años en mantenimiento y buscas cómo ganar tiempo en las noches de trabajo.' },
  { id: 'p1', nombre: 'Uxía V.', rol: 'Encargada de infraestructura', area: 'Mantenimiento', terr: 'monforte', etapa: 'Sénior', disp: 'Por turnos', sabe: ['Gestión de accesos', 'Trabajo en zonas rurales', 'Vegetación'], bio: 'Montó el llavero digital de accesos de su base. Sabe qué camino lleva a cada instalación.' },
  { id: 'p2', nombre: 'Antón S.', rol: 'Técnico de instalaciones', area: 'Mantenimiento', terr: 'monforte', etapa: 'Legado', disp: 'Disponible', sabe: ['Planificación de rutas', 'Instalaciones de seguridad', 'Mentoría'], bio: 'Treinta y dos años recorriendo la misma línea. Se jubila en 2027 y quiere dejarlo contado.', legado: { titulo: 'Las rutas que no salen en ningún plano', min: 14, puntos: ['Qué accesos se cortan cuando llueve tres días seguidos', 'A quién llamar en cada tramo antes de salir', 'Cómo ordenar una jornada con cuatro instalaciones lejanas'] } },
  { id: 'p3', nombre: 'Iker Z.', rol: 'Jefe de equipo de vía', area: 'Mantenimiento', terr: 'bilbao', etapa: 'En crecimiento', disp: 'Por turnos', sabe: ['Trabajos nocturnos', 'Coordinación con contratas'], bio: 'Coordina cada semana a tres contratas en la misma ventana de trabajo.' },
  { id: 'p4', nombre: 'Rosa M.', rol: 'Responsable de circulación', area: 'Circulación', terr: 'leon', etapa: 'Sénior', disp: 'Disponible', sabe: ['Vialidad invernal', 'Avisos y protocolos', 'Guardias'], bio: 'Diseñó el semáforo de nieve que avisa a los equipos antes de salir a vía.' },
  { id: 'p5', nombre: 'Chema P.', rol: 'Factor de circulación', area: 'Circulación', terr: 'venta', etapa: 'Legado', disp: 'Limitada', sabe: ['Guardias', 'Líneas de baja densidad', 'Mentoría'], bio: 'Organizó las guardias compartidas entre dos bases. Cambió de puesto, pero sigue respondiendo.', legado: { titulo: 'Guardias que no queman al equipo', min: 11, puntos: ['Cómo repartir una guardia entre dos bases', 'Qué avisos pueden esperar a la mañana', 'El cuadrante que usamos doce años'] } },
  { id: 'p6', nombre: 'Pilar L.', rol: 'Supervisora de estación', area: 'Estaciones', terr: 'teruel', etapa: 'Sénior', disp: 'Disponible', sabe: ['Atención en estaciones pequeñas', 'Accesibilidad', 'Trabajo en zonas rurales'], bio: 'Atiende una estación con dos personas por turno y un protocolo que cabe en una hoja.' },
  { id: 'p7', nombre: 'Jordi F.', rol: 'Técnico de información al viajero', area: 'Estaciones', terr: 'barcelona', etapa: 'En crecimiento', disp: 'Disponible', sabe: ['Información en incidencias', 'Accesibilidad', 'Datos'], bio: 'Redacta los mensajes que se leen en pantalla cuando algo falla.' },
  { id: 'p8', nombre: 'Amparo C.', rol: 'Responsable de almacén', area: 'Mantenimiento', terr: 'valencia', etapa: 'Sénior', disp: 'Disponible', sabe: ['Repuestos', 'Inventario', 'Coordinación con contratas'], bio: 'Creó el catálogo del repuesto raro: qué hay, dónde está y quién lo presta.' },
  { id: 'p9', nombre: 'Lucía R.', rol: 'Técnica de formación', area: 'Personas y Formación', terr: 'sevilla', etapa: 'En crecimiento', disp: 'Disponible', sabe: ['Onboarding', 'Diseño formativo', 'Mentoría'], bio: 'Cambió el primer mes de las nuevas incorporaciones: menos aula y más campo.' },
  { id: 'p10', nombre: 'Paco N.', rol: 'Encargado de obras', area: 'Mantenimiento', terr: 'almeria', etapa: 'Legado', disp: 'Por turnos', sabe: ['Trabajos nocturnos', 'Ventanas de mantenimiento', 'Coordinación con contratas'], bio: 'Veintinueve años sacando trabajo adelante en ventanas de menos de cuatro horas.', legado: { titulo: 'Una noche de trabajo en cuatro pasos', min: 9, puntos: ['La reunión de diez minutos antes de cortar', 'Quién entra primero y quién sale el último', 'El parte que se rellena en la propia vía'] } },
  { id: 'p11', nombre: 'Nuria B.', rol: 'Analista de procesos', area: 'Servicios centrales', terr: 'madrid', etapa: 'En crecimiento', disp: 'Disponible', sabe: ['Procesos', 'Plantillas y trámites', 'Datos'], bio: 'Trabaja con todos los territorios y ve el mismo trámite hecho de seis maneras.' },
  { id: 'p12', nombre: 'Dani H.', rol: 'Técnico de sistemas', area: 'Sistemas', terr: 'madrid', etapa: 'Nueva incorporación', disp: 'Disponible', sabe: ['Datos', 'Automatización', 'Planificación de rutas'], bio: 'Recién llegado. Convierte hojas de cálculo en herramientas que se usan.' },
  { id: 'p13', nombre: 'Carmen T.', rol: 'Técnica de prevención', area: 'Seguridad', terr: 'zaragoza', etapa: 'Sénior', disp: 'Por turnos', sabe: ['Prevención', 'Coordinación con contratas', 'Avisos y protocolos'], bio: 'Revisa cómo se trabaja cuando coinciden varios equipos en la misma zona.' },
  { id: 'p14', nombre: 'Emilio J.', rol: 'Capataz de vía', area: 'Mantenimiento', terr: 'merida', etapa: 'Sénior', disp: 'Limitada', sabe: ['Vegetación', 'Calor y dilatación', 'Trabajo en zonas rurales'], bio: 'Planifica el desbroce en marzo para no correr en julio.' },
  { id: 'p15', nombre: 'Sara O.', rol: 'Agente de mantenimiento', area: 'Mantenimiento', terr: 'alcazar', etapa: 'Nueva incorporación', disp: 'Disponible', sabe: ['Onboarding', 'Instalaciones de seguridad'], bio: 'Entró hace ocho meses. Aprendió más en dos salidas con Felisa que en el manual.' },
  { id: 'p16', nombre: 'Felisa A.', rol: 'Jefa de estación', area: 'Estaciones', terr: 'alcazar', etapa: 'Legado', disp: 'Limitada', sabe: ['Atención en estaciones pequeñas', 'Guardias', 'Mentoría'], bio: 'Deja la estación tras treinta y cuatro años. Acepta menciones como mentora.', legado: { titulo: 'Lo que una estación te enseña en treinta años', min: 16, puntos: ['Qué mirar al abrir la estación', 'Cómo se atiende a quien llega perdido', 'Las tres cosas que nunca se dejan para el relevo'] } }
];

CT.retos = [
  { id: 'r1', titulo: 'Media mañana perdida para llegar a una instalación', terr: 'monforte', area: 'Mantenimiento', estado: 'abierto', sponsor: 'Dirección de Mantenimiento', dias: 12, xp: 100, visita: 'Visita de 3 días',
    resumen: 'Las instalaciones están dispersas. Cada salida exige localizar llaves, permisos y el camino correcto antes de empezar a trabajar.',
    evidencia: 'En seis de cada diez salidas se pierde más de una hora antes de tocar la instalación.',
    resultado: 'Un sistema de accesos y rutas que un equipo nuevo pueda usar el primer día.',
    necesita: ['Gestión de accesos', 'Planificación de rutas', 'Trabajo en zonas rurales', 'Datos'],
    inscritos: ['p1', 'p2', 'p12', 'p14', 'p6', 'p13', 'p11', 'p8'] },
  { id: 'r2', titulo: 'Cubrir guardias en líneas de baja densidad sin quemar al equipo', terr: 'venta', area: 'Circulación', estado: 'equipo', sponsor: 'Dirección de Circulación', dias: 21, xp: 100, visita: 'Visita de 2 días',
    resumen: 'Pocas personas cubren muchos kilómetros. Las guardias se repiten y los avisos llegan siempre a los mismos.',
    evidencia: 'Cuatro personas asumen el 70 % de los avisos fuera de horario.',
    resultado: 'Un modelo de guardia compartida entre bases que se pueda probar un trimestre.',
    necesita: ['Guardias', 'Líneas de baja densidad', 'Prevención', 'Procesos'],
    inscritos: ['p4', 'p5', 'p16', 'p13', 'p11', 'p3', 'p15'] },
  { id: 'r3', titulo: 'Que una nueva incorporación aprenda el oficio en campo, no en un PDF', terr: 'sevilla', area: 'Personas y Formación', estado: 'piloto', sponsor: 'RRHH / Formación', dias: 64, xp: 120, visita: 'Visita de 2 días',
    resumen: 'El primer mes se va en documentación. Lo que de verdad se necesita se aprende después, preguntando.',
    evidencia: 'Las nuevas incorporaciones tardan cinco meses en salir solas a campo.',
    resultado: 'Un primer mes con salidas acompañadas y una mochila de bienvenida.',
    necesita: ['Onboarding', 'Diseño formativo', 'Mentoría', 'Trabajo en zonas rurales'],
    inscritos: ['p9', 'p15', 'p2', 'p5', 'p6', 'p12'] },
  { id: 'r4', titulo: 'Vegetación y calor: adelantarse al verano junto a la vía', terr: 'merida', area: 'Mantenimiento', estado: 'activo', sponsor: 'Dirección de Mantenimiento', dias: 38, xp: 100, visita: 'Visita de 2 días',
    resumen: 'Cada verano se actúa tarde: la vegetación ya está alta y el calor obliga a reorganizar los trabajos.',
    evidencia: 'El 80 % del desbroce se concentra en seis semanas.',
    resultado: 'Un calendario preventivo adaptado a cada tramo y probado en dos bases.',
    necesita: ['Vegetación', 'Calor y dilatación', 'Coordinación con contratas', 'Prevención'],
    inscritos: ['p14', 'p1', 'p13', 'p8', 'p10', 'p3'] },
  { id: 'r5', titulo: 'Los mismos criterios de atención en todas las estaciones pequeñas', terr: 'teruel', area: 'Estaciones', estado: 'abierto', sponsor: 'Dirección de Estaciones', dias: 8, xp: 100, visita: 'Visita de 2 días',
    resumen: 'Cada estación resuelve a su manera lo mismo: una incidencia, una persona con movilidad reducida, un tren que no llega.',
    evidencia: 'Tres estaciones cercanas responden de tres formas distintas a la misma situación.',
    resultado: 'Un protocolo de una hoja que sirva en cualquier estación con poco personal.',
    necesita: ['Atención en estaciones pequeñas', 'Accesibilidad', 'Información en incidencias', 'Procesos'],
    inscritos: ['p6', 'p7', 'p16', 'p11', 'p9', 'p15', 'p4'] },
  { id: 'r6', titulo: 'Lo que sabe quien se jubila el año que viene', terr: 'alcazar', area: 'Personas y Formación', estado: 'activo', sponsor: 'RRHH / Formación', dias: 45, xp: 120, visita: 'Sin viaje: entrevistas y cápsulas',
    resumen: 'Hay conocimiento que solo está en la cabeza de una persona. Cuando cambia de puesto o se jubila, se va con ella.',
    evidencia: 'Seis personas con más de treinta años de experiencia dejan la base antes de 2028.',
    resultado: 'Un itinerario de legado: entrevista, cápsula de conocimiento y mentoría.',
    necesita: ['Mentoría', 'Diseño formativo', 'Onboarding', 'Datos'],
    inscritos: ['p16', 'p2', 'p5', 'p9', 'p12', 'p15', 'p10'] },
  { id: 'r7', titulo: 'Coordinar trabajos nocturnos con varias contratas en ventanas cortas', terr: 'bilbao', area: 'Mantenimiento', estado: 'activo', sponsor: 'Dirección de Mantenimiento', dias: 52, xp: 100, visita: 'Visita de 2 días a Almería', mision: true,
    resumen: 'Tres contratas, una sola ventana y cuatro horas. Lo que no se coordina antes se pierde durante la noche.',
    evidencia: 'Una de cada cuatro noches se queda trabajo sin hacer por solapes entre equipos.',
    resultado: 'Adaptar a Bilbao el método en cuatro pasos que Almería usa desde hace años.',
    necesita: ['Trabajos nocturnos', 'Ventanas de mantenimiento', 'Coordinación con contratas', 'Prevención'],
    inscritos: ['yo', 'p10', 'p3', 'p13', 'p8', 'p14'] },
  { id: 'r8', titulo: 'Avisos de nieve y hielo que lleguen a tiempo a quien sale a vía', terr: 'leon', area: 'Circulación', estado: 'validacion', sponsor: 'Pendiente de asignar', dias: 3, xp: 100, visita: 'Por decidir',
    resumen: 'La previsión existe, pero no siempre llega a tiempo ni de la misma forma a todos los equipos.',
    evidencia: 'Dos salidas canceladas en destino el último invierno.',
    resultado: 'Un aviso único, claro y con margen para reorganizar la jornada.',
    necesita: ['Vialidad invernal', 'Avisos y protocolos', 'Datos', 'Automatización'],
    inscritos: ['p4', 'p12', 'p13'] },
  { id: 'r9', titulo: 'Una plantilla única para el mismo trámite en todos los territorios', terr: 'madrid', area: 'Servicios centrales', estado: 'escalado', sponsor: 'Servicios centrales', dias: 140, xp: 150, visita: 'Sin viaje: dos tardes por Teams',
    resumen: 'El mismo trámite se pedía con seis formularios distintos según el territorio.',
    evidencia: 'Un tercio de las solicitudes volvía por datos incompletos.',
    resultado: 'Plantilla única adoptada en seis territorios.',
    necesita: ['Plantillas y trámites', 'Procesos', 'Datos', 'Automatización'],
    inscritos: ['p11', 'p12', 'p7', 'p9', 'p8', 'p6'] },
  { id: 'r10', titulo: 'Encontrar el repuesto raro sin llamar a diez almacenes', terr: 'valencia', area: 'Mantenimiento', estado: 'cerrado', sponsor: 'Dirección de Mantenimiento', dias: 96, xp: 100, visita: 'Visita de 2 días',
    resumen: 'Las piezas poco habituales existen, pero nadie sabe en qué almacén ni a quién pedírselas.',
    evidencia: 'Localizar una pieza poco habitual llevaba tres días de llamadas.',
    resultado: 'Catálogo compartido entre almacenes, validado a seis meses.',
    necesita: ['Repuestos', 'Inventario', 'Datos', 'Coordinación con contratas'],
    inscritos: ['p8', 'p12', 'p3', 'p10', 'p1', 'p11'] }
];

/* Experiencias que ya han viajado de un territorio a otro */
CT.ideas = [
  { id: 't1', titulo: 'Llavero digital de accesos', de: 'monforte', a: 'merida', estado: 'validada', autor: 'p1', cuando: 'validada a 6 meses', resumen: 'Una ficha por instalación: llave, permiso, camino y a quién avisar. Cabe en el móvil.' },
  { id: 't2', titulo: 'Mochila de bienvenida en campo', de: 'sevilla', a: 'valencia', estado: 'validada', autor: 'p9', cuando: 'validada a 3 meses', resumen: 'Cinco salidas acompañadas durante el primer mes y una lista de lo que hay que haber visto.' },
  { id: 't3', titulo: 'Una noche de trabajo en cuatro pasos', de: 'almeria', a: 'bilbao', estado: 'prueba', autor: 'p10', cuando: 'en prueba desde hace 3 semanas', resumen: 'Reunión de diez minutos, orden de entrada, parte en vía y cierre conjunto.' },
  { id: 't4', titulo: 'Guardias compartidas entre bases', de: 'venta', a: 'teruel', estado: 'validada', autor: 'p5', cuando: 'validada a 6 meses', resumen: 'Dos bases vecinas se reparten los avisos fuera de horario con un cuadrante común.' },
  { id: 't5', titulo: 'Semáforo de nieve', de: 'leon', a: 'zaragoza', estado: 'prueba', autor: 'p4', cuando: 'en prueba este invierno', resumen: 'Tres colores, un mensaje y una hora fija de envío la tarde anterior.' },
  { id: 't6', titulo: 'Catálogo del repuesto raro', de: 'valencia', a: 'madrid', estado: 'validada', autor: 'p8', cuando: 'escalada a seis territorios', resumen: 'Qué pieza hay, en qué almacén y quién la presta. Se actualiza al usarla.' },
  { id: 't7', titulo: 'Cápsulas de legado', de: 'alcazar', a: 'leon', estado: 'validada', autor: 'p16', cuando: 'validada a 3 meses', resumen: 'Quince minutos grabados con quien se va, guiados por quien acaba de llegar.' }
];

CT.salidas = [
  { id: 's1', fecha: '14 ENE', destino: 'Almería', reto: 'r7', dur: '2 días', plazas: '5/6', estado: 'ultimas', texto: 'Últimas plazas' },
  { id: 's2', fecha: '04 FEB', destino: 'Monforte de Lemos', reto: 'r1', dur: '3 días', plazas: '2/6', estado: 'abierta', texto: 'Abierta' },
  { id: 's3', fecha: '25 FEB', destino: 'Teruel', reto: 'r5', dur: '2 días', plazas: '1/6', estado: 'abierta', texto: 'Abierta' },
  { id: 's4', fecha: '18 MAR', destino: 'León', reto: 'r8', dur: '2 días', plazas: '—', estado: 'espera', texto: 'Falta sponsor' },
  { id: 's5', fecha: '22 ABR', destino: 'Teams', reto: 'r6', dur: '2 tardes', plazas: '8/12', estado: 'online', texto: 'Sin viaje' }
];

CT.mision = {
  reto: 'r7', de: 'bilbao', a: 'almeria', idea: 't3', xp: 100,
  fases: [
    { id: 'conectar', nombre: 'Conectar', lema: 'Encontrar a quien ya lo resolvió', tareas: ['Publicar el reto con sponsor y evidencia', 'Aceptar la invitación de Paco N.', 'Primera llamada con el equipo de Almería'] },
    { id: 'observar', nombre: 'Observar', lema: 'Dos días en Almería', tareas: ['Acompañar una noche de trabajo completa', 'Entrevistar a tres personas del equipo', 'Anotar tres hallazgos y tres prácticas'] },
    { id: 'adaptar', nombre: 'Adaptar', lema: 'Llevarlo a Bilbao', tareas: ['Elegir qué pasos sirven en Bilbao', 'Acordar el orden de entrada con las contratas', 'Probar el método durante una semana'] },
    { id: 'validar', nombre: 'Validar', lema: 'Comprobar que funciona', tareas: ['Subir la evidencia: antes y después', 'Escribir la ficha de una página', 'Validación de la Dirección sponsor'] }
  ],
  hechas: 8,
  agenda: [
    { dia: 'Día 1', titulo: 'Escuchar', texto: 'Reunión con el equipo anfitrión y noche de trabajo acompañada.' },
    { dia: 'Día 2', titulo: 'Entender', texto: 'Entrevistas, repaso del parte en vía y primeras ideas de adaptación.' },
    { dia: 'A la vuelta', titulo: 'Probar', texto: 'Una semana de prueba en Bilbao con seguimiento a 30, 90 y 180 días.' }
  ]
};

CT.insignias = [
  { id: 'explorador', icono: 3, nombre: 'Explorador', como: 'Descubre cinco experiencias de otros territorios' },
  { id: 'conector', icono: 6, nombre: 'Conector', como: 'Une a dos territorios en un mismo reto' },
  { id: 'validador', icono: 8, nombre: 'Validador', como: 'Una mejora tuya sigue aplicada a los seis meses' },
  { id: 'viajero', icono: 2, nombre: 'Viajero', como: 'Completa tu primera misión con visita' },
  { id: 'maleta', icono: 7, nombre: 'Maleta llena', como: 'Guarda diez experiencias que puedas aplicar', meta: 10 },
  { id: 'idea', icono: 4, nombre: 'Idea aplicada', como: 'Otro territorio adopta una práctica tuya' },
  { id: 'equipo', icono: 5, nombre: 'Equipo mixto', como: 'Tu equipo cierra un reto con dos áreas y dos territorios' },
  { id: 'mentor', icono: 1, nombre: 'Mentora', como: 'Acompaña a una persona recién llegada o graba una cápsula' }
];

CT.liga = {
  temporada: 'Temporada 1', quedan: 23, miEquipo: 'Norte',
  equipos: [
    { nombre: 'Norte', xp: 820, validadas: 4, miembros: 14 },
    { nombre: 'Sur', xp: 760, validadas: 4, miembros: 12 },
    { nombre: 'Centro', xp: 710, validadas: 3, miembros: 16 },
    { nombre: 'Noroeste', xp: 640, validadas: 3, miembros: 9 },
    { nombre: 'Este', xp: 590, validadas: 2, miembros: 11 },
    { nombre: 'Noreste', xp: 520, validadas: 2, miembros: 10 }
  ],
  puntua: [['Transferencia validada a 3–6 meses', 100], ['Práctica tuya adoptada en otro territorio', 80], ['Cápsula de legado publicada', 60], ['Mentoría completada', 40], ['Contacto que sigue activo a 90 días', 20]],
  noPuntua: ['Clics, visitas o tiempo en la plataforma', 'Me gusta y popularidad', 'Publicar ideas sin reto ni sponsor', 'El desempeño individual']
};


