/**
 * Contenido inicial de la página. No contiene datos privados.
 * El panel guarda una copia local y exporta data/content.json para publicar.
 * Los testimonios y valores iniciales son ejemplos: reemplázalos antes de publicar.
 */
export const DAYS = Object.freeze([
  { value: 'lunes', label: 'Lunes' },
  { value: 'martes', label: 'Martes' },
  { value: 'miercoles', label: 'Miércoles' },
  { value: 'jueves', label: 'Jueves' },
  { value: 'viernes', label: 'Viernes' },
  { value: 'sabado', label: 'Sábado' },
  { value: 'domingo', label: 'Domingo' },
]);

export const DEFAULT_DATA = {
  schemaVersion: 1,
  profile: {
    name: 'Martina Gutiérrez',
    subtitle: 'Clases particulares de matemática',
    about: '¡Hola! Soy Martina, estudiante de Pedagogía en Matemática en la Universidad de Santiago de Chile (USACH). Me encanta acompañar a cada estudiante a descubrir que sí puede con la matemática.\n\nEn mis clases avanzamos a tu ritmo, resolvemos dudas sin miedo y conectamos lo que aprendes con ejemplos cercanos. Mi idea es que entiendas el porqué, ganes confianza y te sientas preparado para tus próximos desafíos.',
    photoUrl: './img/martina.jpg',
    area: 'Ñuñoa y Providencia, Santiago',
    availabilityNote: 'Horarios de referencia en hora de Chile. Escríbeme para confirmar disponibilidad y coordinar tu clase.',
    // Vacío para evitar enviar mensajes a un número que no sea de Martina.
    whatsapp: '',
    whatsappMessage: '¡Hola, Martina! Vi tu página y me gustaría consultar por clases particulares de matemática. El curso es: ',
    instagram: '',
    email: '',
    otherSocialLabel: '',
    otherSocialUrl: '',
  },
  levels: [
    {
      id: 'basica', title: 'Enseñanza básica', range: '5° a 8° básico',
      description: 'Una buena base para aprender con confianza, paso a paso.',
      topics: ['Números y operaciones', 'Fracciones y porcentajes', 'Álgebra inicial', 'Geometría y medición', 'Resolución de problemas'],
    },
    {
      id: 'media', title: 'Enseñanza media', range: '1° a 4° medio',
      description: 'Entender la materia, conectar ideas y preparar tus evaluaciones.',
      topics: ['Álgebra y ecuaciones', 'Funciones y gráficos', 'Geometría y trigonometría', 'Probabilidad y estadística', 'Preparación de pruebas'],
    },
  ],
  schedule: [
    { id: 'lun-1', day: 'lunes', start: '16:00', end: '17:00' },
    { id: 'lun-2', day: 'lunes', start: '17:30', end: '18:30' },
    { id: 'mar-1', day: 'martes', start: '16:00', end: '17:00' },
    { id: 'mie-1', day: 'miercoles', start: '17:00', end: '18:00' },
    { id: 'jue-1', day: 'jueves', start: '16:00', end: '17:00' },
    { id: 'jue-2', day: 'jueves', start: '17:30', end: '18:30' },
    { id: 'sab-1', day: 'sabado', start: '10:00', end: '11:00' },
    { id: 'sab-2', day: 'sabado', start: '11:30', end: '12:30' },
  ],
  prices: [
    {
      id: 'clase', title: 'Una clase, un avance', amount: 15000,
      detail: 'por clase de 60 minutos', featured: false,
      features: ['Clase individual y presencial', 'Contenido a tu ritmo', 'Ejercicios y material de apoyo'],
    },
    {
      id: 'pack', title: 'Aprendamos con constancia', amount: 54000,
      detail: 'pack de 4 clases de 60 minutos', featured: true,
      features: ['Todo lo de la clase individual', 'Seguimiento de tus avances', 'Coordinamos los horarios por WhatsApp'],
    },
  ],
  testimonials: [
    { id: 'test-1', name: 'Ejemplo: Sofía M.', course: '8° básico', comment: 'Me daba vergüenza preguntar, pero con Martina puedo resolver todas mis dudas. Ahora entiendo mucho mejor las fracciones.' },
    { id: 'test-2', name: 'Ejemplo: Camila R.', course: 'Apoderada de 1° medio', comment: 'Mi hijo está mucho más seguro con la matemática. Me encanta la paciencia y la forma cercana en que explica.' },
    { id: 'test-3', name: 'Ejemplo: Tomás A.', course: '3° medio', comment: 'Las clases me ayudaron a ordenar las ideas y a preparar las pruebas con más tranquilidad. ¡Los ejercicios por fin tienen sentido!' },
  ],
  faqs: [
    { id: 'faq-1', question: '¿Cómo coordino una clase?', answer: 'Revisa los horarios y escríbeme por WhatsApp con el curso del estudiante, los temas que necesita reforzar y el horario que le acomoda. Confirmamos todos los detalles por ese medio.' },
    { id: 'faq-2', question: '¿Las clases son presenciales u online?', answer: 'Todas las clases son presenciales. Coordinamos por WhatsApp el lugar dentro de mi zona de clases y los detalles del encuentro.' },
    { id: 'faq-3', question: '¿Qué necesito llevar a la clase?', answer: 'Tu cuaderno, lápices y, si tienes, las guías o pruebas de tu colegio. Puedes enviarme antes una foto de la materia para preparar mejor la clase.' },
    { id: 'faq-4', question: '¿Puedo tomar una clase para preparar una prueba?', answer: '¡Sí! Podemos trabajar dudas específicas o preparar una evaluación. Avísame qué temas entran y cuándo es tu prueba para organizar la sesión.' },
    { id: 'faq-5', question: '¿Qué pasa si necesito cambiar el horario?', answer: 'Escríbeme con la mayor anticipación posible para revisar otro horario disponible. Acordamos directamente las condiciones y la nueva fecha.' },
  ],
};

/** Devuelve una copia independiente para que editar no cambie los ejemplos. */
export function cloneData(data = DEFAULT_DATA) {
  return JSON.parse(JSON.stringify(data));
}

const PROFILE_KEYS = ['name', 'subtitle', 'about', 'photoUrl', 'area', 'availabilityNote', 'whatsapp', 'whatsappMessage', 'instagram', 'email', 'otherSocialLabel', 'otherSocialUrl'];

function requireObject(value, label, keys) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(`${label}: formato inválido.`);
  if (keys && (Object.keys(value).some(key => !keys.includes(key)) || keys.some(key => !(key in value)))) {
    throw new Error(`${label}: faltan campos o hay campos no reconocidos.`);
  }
}

function requireText(value, label, maximum, required = true) {
  if (typeof value !== 'string') throw new Error(`${label}: debe ser texto.`);
  if (required && !value.trim()) throw new Error(`${label}: completa este campo.`);
  if (value.length > maximum) throw new Error(`${label}: usa un máximo de ${maximum} caracteres.`);
}

function requireList(value, label, maximum) {
  if (!Array.isArray(value) || value.length > maximum) throw new Error(`${label}: admite hasta ${maximum} elementos.`);
}

function validateItems(items, label, maximum, keys, check) {
  requireList(items, label, maximum);
  const ids = new Set();
  items.forEach((item, index) => {
    const itemLabel = `${label}, elemento ${index + 1}`;
    requireObject(item, itemLabel, keys);
    requireText(item.id, `${itemLabel}: identificador`, 80);
    if (ids.has(item.id)) throw new Error(`${label}: hay identificadores repetidos.`);
    ids.add(item.id);
    check(item, itemLabel);
  });
}

function requireWebUrl(value, label) {
  requireText(value, label, 1500, false);
  if (!value) return;
  try {
    const url = new URL(value);
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) throw new Error();
  } catch {
    throw new Error(`${label}: usa una URL completa que comience con https:// o http://.`);
  }
}

function validatePhotoUrl(value) {
  requireText(value, 'Foto', 1500);
  // Solo archivos dentro de img/ o una URL web; nunca javascript:, data: ni rutas externas locales.
  if (/^(?:\.\/)?img\/[a-zA-Z0-9_./-]+$/.test(value) && !value.split('/').includes('..')) return;
  requireWebUrl(value, 'URL de la foto');
}

/**
 * Se valida al guardar, importar y leer el archivo publicado. No se interpreta HTML.
 * El editor local no proporciona autorización sobre el repositorio de GitHub.
 */
export function validateSiteData(data) {
  requireObject(data, 'Contenido', ['schemaVersion', 'profile', 'levels', 'schedule', 'prices', 'testimonials', 'faqs']);
  if (data.schemaVersion !== 1) throw new Error('La versión del contenido no es compatible.');
  const p = data.profile;
  requireObject(p, 'Perfil', PROFILE_KEYS);
  requireText(p.name, 'Nombre', 80);
  requireText(p.subtitle, 'Subtítulo', 160);
  requireText(p.about, 'Sobre mí', 4000);
  requireText(p.area, 'Zona de clases', 300);
  requireText(p.availabilityNote, 'Nota de horarios', 500, false);
  requireText(p.whatsappMessage, 'Mensaje de WhatsApp', 600, false);
  requireText(p.whatsapp, 'WhatsApp', 40, false);
  if (p.whatsapp && (!/^[+\d\s().-]+$/.test(p.whatsapp) || !/^[1-9]\d{7,14}$/.test(p.whatsapp.replace(/\D/g, '')))) {
    throw new Error('WhatsApp: escribe el número con código de país, por ejemplo +56 9 1234 5678.');
  }
  requireWebUrl(p.instagram, 'Instagram');
  requireWebUrl(p.otherSocialUrl, 'Otra red social');
  requireText(p.otherSocialLabel, 'Nombre de otra red social', 60, false);
  if (Boolean(p.otherSocialUrl) !== Boolean(p.otherSocialLabel.trim())) throw new Error('Otra red social: completa tanto su nombre como su enlace, o deja ambos vacíos.');
  requireText(p.email, 'Correo de contacto', 160, false);
  if (p.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email)) throw new Error('Correo de contacto: revisa el formato.');
  validatePhotoUrl(p.photoUrl);

  validateItems(data.levels, 'Niveles', 12, ['id', 'title', 'range', 'description', 'topics'], (level, label) => {
    requireText(level.title, `${label}: título`, 120);
    requireText(level.range, `${label}: cursos`, 120);
    requireText(level.description, `${label}: descripción`, 600, false);
    requireList(level.topics, `${label}: temas`, 24);
    level.topics.forEach(topic => requireText(topic, `${label}: tema`, 160));
  });

  validateItems(data.schedule, 'Horarios', 60, ['id', 'day', 'start', 'end'], (block, label) => {
    if (!DAYS.some(day => day.value === block.day)) throw new Error(`${label}: selecciona un día válido.`);
    if (![block.start, block.end].every(time => typeof time === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time))) {
      throw new Error(`${label}: usa horas válidas en formato HH:MM.`);
    }
    if (block.start >= block.end) throw new Error(`${label}: la hora de término debe ser posterior al inicio.`);
  });
  for (const day of DAYS) {
    const blocks = data.schedule.filter(block => block.day === day.value).sort((a, b) => a.start.localeCompare(b.start));
    for (let index = 1; index < blocks.length; index += 1) {
      if (blocks[index].start < blocks[index - 1].end) throw new Error(`${day.label}: hay bloques horarios que se superponen.`);
    }
  }

  validateItems(data.prices, 'Precios', 12, ['id', 'title', 'amount', 'detail', 'features', 'featured'], (price, label) => {
    requireText(price.title, `${label}: título`, 120);
    if (!Number.isInteger(price.amount) || price.amount < 0 || price.amount > 10000000) throw new Error(`${label}: el precio debe ser un entero entre $0 y $10.000.000 CLP.`);
    requireText(price.detail, `${label}: detalle`, 300);
    requireList(price.features, `${label}: características`, 24);
    price.features.forEach(feature => requireText(feature, `${label}: característica`, 200));
    if (typeof price.featured !== 'boolean') throw new Error(`${label}: revisa la opción de precio destacado.`);
  });

  validateItems(data.testimonials, 'Testimonios', 30, ['id', 'name', 'course', 'comment'], (item, label) => {
    requireText(item.name, `${label}: nombre o iniciales`, 100);
    requireText(item.course, `${label}: curso`, 120);
    requireText(item.comment, `${label}: comentario`, 1500);
  });
  validateItems(data.faqs, 'Preguntas frecuentes', 30, ['id', 'question', 'answer'], (item, label) => {
    requireText(item.question, `${label}: pregunta`, 250);
    requireText(item.answer, `${label}: respuesta`, 2000);
  });

  // Limita el tamaño del archivo y del borrador guardado en el navegador.
  if (new TextEncoder().encode(JSON.stringify(data)).length > 500000) throw new Error('El contenido es demasiado extenso. Reduce los textos antes de guardar.');
  return data;
}
