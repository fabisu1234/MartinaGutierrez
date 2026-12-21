/**
 * Editor estático: guarda un borrador en este navegador y exporta el contenido
 * para publicarlo en GitHub. El acceso local no es autorización de un servidor.
 */
import { DEFAULT_DATA, DAYS, cloneData, validateSiteData } from './data.js';
import { hasLocalAccount, createLocalAccount, loadSiteData, observeAuth, login, logout, isAuthorizedUser, saveSiteData, downloadSiteData } from './local-service.js';

const $ = (selector) => document.querySelector(selector);
const state = { data: cloneData(DEFAULT_DATA), saved: null, section: 'profile', setup: true, authReady: false, authBusy: false, dirty: false, saving: false, loading: false, transferring: false, user: null };
const limits = { levels: 12, schedule: 60, prices: 12, testimonials: 30, faqs: 30 };
let fieldCounter = 0;
let toastTimeout;
let authLoadRevision = 0;

const sections = [
  { id: 'profile', label: 'Sobre mí', title: 'Un poquito sobre ti', description: 'Cuéntales a tus futuros alumnos quién está detrás de las clases.', icon: 'user' },
  { id: 'levels', label: 'Niveles y temas', title: 'Cada etapa, a su ritmo', description: 'Muestra los cursos y contenidos que puedes acompañar, desde 5° básico hasta 4° medio.', icon: 'book' },
  { id: 'schedule', label: 'Mis horarios', title: 'Hagamos espacio para aprender', description: 'Publica tus bloques libres. Tus alumnos te escribirán para coordinar una clase.', icon: 'calendar' },
  { id: 'prices', label: 'Precios', title: 'Tus clases, con todo claro', description: 'Comparte el valor de tus clases y los packs que quieras ofrecer, en pesos chilenos.', icon: 'tag' },
  { id: 'testimonials', label: 'Testimonios', title: 'Pequeños grandes avances', description: 'Comparte las experiencias de tus alumnos, siempre con su autorización.', icon: 'heart' },
  { id: 'faqs', label: 'Preguntas frecuentes', title: 'Resolvamos las primeras dudas', description: 'Una respuesta cercana puede ser el primer paso para animarse a aprender.', icon: 'help' },
  { id: 'contact', label: 'Zona y contacto', title: 'Una conversación para empezar', description: 'Indica dónde haces clases presenciales y cómo pueden ponerse en contacto contigo.', icon: 'pin' },
];

// Solo los trazos fijos de estos íconos se insertan como SVG. Los datos editables
// se crean como texto o como valores de formulario, nunca como HTML.
const iconPaths = {
  user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/>',
  book: '<path d="M12 5c-3-2-6-2-9-1v15c3-1 6-1 9 1 3-2 6-2 9-1V4c-3-1-6-1-9 1Z"/><path d="M12 5v15"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 2v6m10-6v6M3 11h18m-14 4h2m3 0h2m3 0h1M7 18h2m3 0h2"/>',
  tag: '<path d="m3 3 9 .2 9 9a2 2 0 0 1 0 3l-6 6a2 2 0 0 1-3 0l-9-9Z"/><circle cx="7.5" cy="7.5" r="1"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4 2c-1.5 1-1.5 1.5-1.5 3m0 2.5v.5"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  trash: '<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',
};

function el(tag, attributes = {}, children = []) {
  const node = document.createElement(tag);
  Object.entries(attributes).forEach(([key, value]) => {
    if (value === undefined || value === null || value === false) return;
    if (key === 'className') node.className = value;
    else if (key === 'textContent') node.textContent = value;
    else if (key === 'value') node.value = value;
    else if (key === 'checked') node.checked = Boolean(value);
    else node.setAttribute(key, value === true ? '' : String(value));
  });
  for (const child of [children].flat()) {
    if (child !== null && child !== undefined) node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = iconPaths[name] || '';
  return svg;
}

function field(label, path, value, options = {}) {
  const id = `field-${++fieldCounter}`;
  const wrapper = el('div', { className: `form-field${options.full ? ' full-width' : ''}` });
  const inputAttributes = { id, 'data-path': path, 'data-kind': options.kind || 'text', required: options.required || null, maxlength: options.max || 1000, placeholder: options.placeholder, autocomplete: options.autocomplete || 'off' };
  let input;
  if (options.options) {
    input = el('select', inputAttributes);
    for (const item of options.options) input.append(el('option', { value: item.value }, item.label));
  } else if (options.multiline) {
    input = el('textarea', { ...inputAttributes, rows: options.rows || 4 });
  } else {
    input = el('input', { ...inputAttributes, type: options.type || 'text', min: options.min, max: options.maximum, step: options.step, inputmode: options.inputmode });
  }
  input.value = Array.isArray(value) ? value.join('\n') : (value ?? '');
  wrapper.append(el('label', { for: id }, label), input);
  if (options.hint) {
    const hint = el('small', { id: `${id}-hint`, className: 'field-hint' }, options.hint);
    wrapper.append(hint);
    input.setAttribute('aria-describedby', hint.id);
  }
  return wrapper;
}

function card(title, description, children) {
  const node = el('section', { className: 'content-card' });
  node.append(el('h2', {}, title));
  if (description) node.append(el('p', { className: 'card-description' }, description));
  node.append(...children);
  return node;
}

function collectionCard(collection, index, title, children, className = '') {
  const remove = el('button', { type: 'button', className: 'delete-button', 'data-action': 'delete', 'data-collection': collection, 'data-index': index, 'aria-label': `Eliminar ${title.toLowerCase()} ${index + 1}` }, [icon('trash'), 'Eliminar']);
  const header = el('div', { className: 'card-header' }, [el('div', {}, [el('span', { className: 'item-number' }, `${title.toUpperCase()} ${String(index + 1).padStart(2, '0')}`), el('h2', {}, getCollectionTitle(collection, index))]), remove]);
  return el('section', { className: `content-card ${className}` }, [header, ...children]);
}

function getCollectionTitle(collection, index) {
  const item = state.data[collection][index];
  return item.title || item.name || item.question || (collection === 'schedule' ? `${DAYS.find((day) => day.value === item.day)?.label || 'Día'} · ${item.start || '--:--'} a ${item.end || '--:--'}` : 'Nuevo contenido');
}

function note(text) { return el('div', { className: 'section-note' }, [el('span', { 'aria-hidden': 'true' }, '✦'), el('p', {}, text)]); }

function addButton(collection, text) {
  const button = el('button', { type: 'button', className: 'add-button', 'data-action': 'add', 'data-collection': collection }, [el('span', { 'aria-hidden': 'true' }, '+'), text]);
  button.disabled = state.data[collection].length >= limits[collection];
  if (button.disabled) button.title = `Puedes publicar hasta ${limits[collection]} elementos.`;
  return button;
}

function empty(title, description) { return el('div', { className: 'empty-state' }, [el('span', { 'aria-hidden': 'true' }, '✧'), el('h2', {}, title), el('p', {}, description)]); }

function renderNav() {
  $('#editor-nav').replaceChildren(...sections.map((section) => {
    const button = el('button', { type: 'button', className: `nav-button${state.section === section.id ? ' active' : ''}`, 'data-section': section.id, 'aria-current': state.section === section.id ? 'page' : null }, [icon(section.icon), section.label]);
    return button;
  }));
}

function renderSection(focusHeading = false) {
  fieldCounter = 0;
  const section = sections.find((item) => item.id === state.section);
  $('#section-title').textContent = section.title;
  $('#section-description').textContent = section.description;
  $('#breadcrumb-current').textContent = section.label;
  document.title = `${section.label} · Mi espacio de Martina`;
  const target = $('#section-content');
  target.replaceChildren();
  const p = state.data.profile;
  if (state.section === 'profile') {
    target.append(card('Tu presentación', 'Una bienvenida cercana para que te conozcan antes de la primera clase.', [
      el('div', { className: 'form-grid' }, [
        field('Tu nombre', 'profile.name', p.name, { max: 80, required: true }),
        field('Subtítulo de la página', 'profile.subtitle', p.subtitle, { max: 160, required: true }),
        field('Sobre mí', 'profile.about', p.about, { multiline: true, full: true, rows: 7, max: 4000, required: true, hint: 'Puedes usar saltos de línea. Cuenta qué estudias, cómo enseñas y qué te motiva.' }),
      ]),
    ]));
    target.append(card('Una foto que te represente', 'La foto aparece en la portada de tu página.', [
      field('Archivo local o URL de la foto', 'profile.photoUrl', p.photoUrl, { max: 1500, required: true, placeholder: './img/martina.jpg', hint: 'Reemplaza img/martina.jpg por tu foto y deja esta ruta, o pega una URL completa que comience con https://.' }),
    ]));
  }
  if (state.section === 'levels') {
    target.append(note('Escribe un tema por línea. Puedes agregar tarjetas por ciclo, curso o área de aprendizaje.'));
    if (!state.data.levels.length) target.append(empty('Un nuevo camino para aprender', 'Agrega el primer nivel que quieras acompañar.'));
    state.data.levels.forEach((item, i) => target.append(collectionCard('levels', i, 'Nivel', [el('div', { className: 'form-grid' }, [
      field('Nombre del nivel', `levels.${i}.title`, item.title, { required: true, max: 120, placeholder: 'Enseñanza básica' }),
      field('Cursos', `levels.${i}.range`, item.range, { required: true, max: 120, placeholder: '5° a 8° básico' }),
      field('Descripción breve', `levels.${i}.description`, item.description, { full: true, multiline: true, max: 600, rows: 3 }),
      field('Temas que trabajas', `levels.${i}.topics`, item.topics, { full: true, multiline: true, kind: 'list', max: 6000, hint: 'Un tema por línea, hasta 24 temas.' }),
    ])])));
    target.append(addButton('levels', 'Agregar nivel'));
  }
  if (state.section === 'schedule') {
    target.append(card('La información de tus horarios', 'Estos bloques son solo informativos: no se reservan ni se descuentan automáticamente.', [field('Nota para tus alumnos', 'profile.availabilityNote', p.availabilityNote, { multiline: true, rows: 3, max: 500, hint: 'Por ejemplo: horarios referenciales; escríbeme para confirmar disponibilidad.' })]));
    target.append(el('p', { className: 'schedule-summary' }, [el('strong', {}, state.data.schedule.length), ` ${state.data.schedule.length === 1 ? 'bloque disponible' : 'bloques disponibles'} en tu semana` ]));
    if (!state.data.schedule.length) target.append(empty('Tu semana está por escribirse', 'Agrega un bloque con el día y el horario en que estás disponible.'));
    state.data.schedule.forEach((item, i) => target.append(collectionCard('schedule', i, 'Bloque', [el('div', { className: 'form-grid' }, [
      field('Día de la semana', `schedule.${i}.day`, item.day, { options: DAYS, required: true }),
      field('Desde', `schedule.${i}.start`, item.start, { type: 'time', required: true }),
      field('Hasta', `schedule.${i}.end`, item.end, { type: 'time', required: true }),
    ])], 'schedule-card')));
    target.append(addButton('schedule', 'Agregar bloque horario'));
  }
  if (state.section === 'prices') {
    target.append(note('Ingresa los valores sin puntos ni signo $. Por ejemplo, escribe 15000 para mostrar $15.000. Los precios son en pesos chilenos.'));
    if (!state.data.prices.length) target.append(empty('El valor de aprender contigo', 'Agrega tu primera clase o pack.'));
    state.data.prices.forEach((item, i) => {
      const checkboxId = `featured-${i}`;
      target.append(collectionCard('prices', i, 'Opción', [el('div', { className: 'form-grid' }, [
        field('Nombre de la opción', `prices.${i}.title`, item.title, { required: true, max: 120, placeholder: 'Clase individual' }),
        field('Precio en pesos chilenos', `prices.${i}.amount`, item.amount, { type: 'number', kind: 'number', min: 0, maximum: 10000000, step: 1, inputmode: 'numeric', required: true }),
        field('Detalle del precio', `prices.${i}.detail`, item.detail, { full: true, required: true, max: 300, placeholder: 'por clase de 60 minutos' }),
        field('Qué incluye', `prices.${i}.features`, item.features, { full: true, multiline: true, kind: 'list', max: 6000, hint: 'Un beneficio por línea, hasta 24 beneficios.' }),
      ]), el('div', { className: 'checkbox-field' }, [el('input', { id: checkboxId, type: 'checkbox', 'data-path': `prices.${i}.featured`, 'data-kind': 'boolean', checked: item.featured }), el('label', { for: checkboxId }, 'Destacar esta opción')]) ]));
    });
    target.append(addButton('prices', 'Agregar precio o pack'));
  }
  if (state.section === 'testimonials') {
    target.append(note('Los testimonios iniciales son ejemplos. Reemplázalos por opiniones reales o elimínalos antes de difundir tu página. Usa iniciales si tus alumnos prefieren mantener su privacidad.'));
    if (!state.data.testimonials.length) target.append(empty('Cada avance tiene una historia', 'Agrega un testimonio cuando tengas la autorización de tu alumno o apoderado.'));
    state.data.testimonials.forEach((item, i) => target.append(collectionCard('testimonials', i, 'Testimonio', [el('div', { className: 'form-grid' }, [
      field('Nombre o iniciales', `testimonials.${i}.name`, item.name, { required: true, max: 100, placeholder: 'C. M.' }),
      field('Curso o relación', `testimonials.${i}.course`, item.course, { required: true, max: 120, placeholder: '2° medio · Apoderada' }),
      field('Comentario', `testimonials.${i}.comment`, item.comment, { required: true, full: true, multiline: true, max: 1500, rows: 5 }),
    ])])));
    target.append(addButton('testimonials', 'Agregar testimonio'));
  }
  if (state.section === 'faqs') {
    if (!state.data.faqs.length) target.append(empty('Todas las preguntas son bienvenidas', 'Agrega la primera respuesta para tus futuros alumnos.'));
    state.data.faqs.forEach((item, i) => target.append(collectionCard('faqs', i, 'Pregunta', [
      field('Pregunta', `faqs.${i}.question`, item.question, { required: true, max: 250, placeholder: '¿Qué debo llevar a la clase?' }),
      field('Respuesta', `faqs.${i}.answer`, item.answer, { required: true, multiline: true, max: 2000, rows: 5 }),
    ])));
    target.append(addButton('faqs', 'Agregar pregunta'));
  }
  if (state.section === 'contact') {
    target.append(card('Nos vemos en persona', 'La página siempre muestra que tus clases son exclusivamente presenciales.', [field('Comuna o zona de las clases', 'profile.area', p.area, { required: true, max: 300, placeholder: 'Estación Central y comunas cercanas, Santiago', hint: 'Publica la zona general. Puedes coordinar la dirección exacta por WhatsApp.' })]));
    target.append(card('Que te escriban por WhatsApp', 'Este es el contacto principal de la página.', [
      field('Número de WhatsApp', 'profile.whatsapp', p.whatsapp, { type: 'tel', inputmode: 'tel', max: 40, placeholder: '56912345678', hint: 'Usa 56 + 9 + los 8 dígitos. También puedes pegarlo con + o espacios. Déjalo vacío para desactivar WhatsApp.' }),
      field('Mensaje que aparecerá al abrir WhatsApp', 'profile.whatsappMessage', p.whatsappMessage, { multiline: true, max: 600, rows: 3 }),
    ]));
    target.append(card('Tus otras formas de contacto', 'Estos enlaces son opcionales. Deja vacío lo que no quieras mostrar.', [el('div', { className: 'form-grid' }, [
      field('Enlace de Instagram', 'profile.instagram', p.instagram, { type: 'url', max: 1500, placeholder: 'https://www.instagram.com/tu.usuario/', full: true }),
      field('Correo de contacto público', 'profile.email', p.email, { type: 'email', max: 160, placeholder: 'tu.correo@ejemplo.cl', full: true, hint: 'Es independiente de tu correo privado de acceso al panel.' }),
      field('Nombre de otra red', 'profile.otherSocialLabel', p.otherSocialLabel, { max: 60, placeholder: 'TikTok' }),
      field('Enlace de esa red', 'profile.otherSocialUrl', p.otherSocialUrl, { type: 'url', max: 1500, placeholder: 'https://...' }),
    ])]));
  }
  renderNav();
  updateSaveState();
  if (focusHeading) {
    $('#section-title').setAttribute('tabindex', '-1');
    $('#section-title').focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
}

function markDirty() { state.dirty = true; updateSaveState(); }

function updateSaveState() {
  $('#dirty-dot').classList.toggle('is-dirty', state.dirty);
  $('#save-state').textContent = state.saving ? 'Guardando en este navegador…' : state.dirty ? 'Tienes cambios sin guardar' : 'Borrador al día';
  $('#save-help').textContent = 'Para publicar, descarga y sube el archivo a GitHub.';
  $('#save-button').disabled = state.saving || state.loading || state.transferring;
  $('#reset-button').disabled = !state.dirty || state.saving || state.transferring;
  $('#logout-button').disabled = state.saving || state.transferring;
  $('#export-button').disabled = state.saving || state.loading || state.transferring;
  $('#import-button').disabled = state.saving || state.loading || state.transferring;
  $('#save-button').textContent = state.saving ? 'Guardando…' : 'Guardar en este navegador ✓';
  // Evita modificar datos durante una operación de guardado o de archivo.
  $('#section-content').querySelectorAll('input, textarea, select, button').forEach((element) => {
    if (state.saving || state.transferring) {
      if (element.dataset.previouslyDisabled === undefined) element.dataset.previouslyDisabled = String(element.disabled);
      element.disabled = true;
    }
    else if (element.dataset.previouslyDisabled !== undefined) {
      element.disabled = element.dataset.previouslyDisabled === 'true';
      delete element.dataset.previouslyDisabled;
    }
  });
}

function notice(message, type = '') {
  const node = $('#editor-notice');
  node.className = `notice ${type ? `is-${type}` : ''}`;
  node.textContent = message;
  node.hidden = !message;
}

function toast(message, error = false) {
  clearTimeout(toastTimeout);
  $('#toast').textContent = message;
  $('#toast').classList.toggle('is-error', error);
  $('#toast').hidden = false;
  toastTimeout = setTimeout(() => { $('#toast').hidden = true; }, error ? 7000 : 4500);
}

function updateLoginMode() {
  $('#login-title').textContent = state.setup ? 'Crea tu acceso' : 'Bienvenida de vuelta';
  $('#login-description').textContent = state.setup ? 'Elige un correo como nombre de usuario y una contraseña para este navegador.' : 'Usa el correo y la contraseña que elegiste en este navegador.';
  $('#confirm-password-field').hidden = !state.setup;
  $('#confirm-password').required = state.setup;
  $('#confirm-password').disabled = !state.setup || state.authBusy || state.loading;
  $('#password').autocomplete = state.setup ? 'new-password' : 'current-password';
  $('#password-hint').hidden = !state.setup;
  $('#login-button').textContent = state.authBusy ? (state.setup ? 'Creando tu acceso…' : 'Entrando…') : state.setup ? 'Crear mi acceso →' : 'Entrar a mi espacio →';
  $('#login-button').disabled = !state.authReady || state.authBusy || state.loading;
  $('#email').disabled = state.authBusy || state.loading;
  $('#password').disabled = state.authBusy || state.loading;
  $('#toggle-password').disabled = state.authBusy || state.loading;
  $('#toggle-password').setAttribute('aria-label', state.setup ? 'Mostrar u ocultar contraseñas' : 'Mostrar u ocultar contraseña');
}

function showLogin(message = '', error = false) {
  $('#editor-view').hidden = true;
  $('#login-view').hidden = false;
  $('#login-message').textContent = message;
  $('#login-message').classList.toggle('is-error', error);
  updateLoginMode();
  state.user = null;
  state.dirty = false;
  document.title = 'Mi espacio · Martina Gutiérrez';
}

function showEditor() {
  $('#login-view').hidden = true;
  $('#editor-view').hidden = false;
  $('#connection-badge').textContent = 'Acceso de este navegador';
  $('#logout-button').firstChild.textContent = 'Cerrar sesión ';
  renderSection();
}

async function handleAuth(user) {
  // Una lectura lenta no debe volver a abrir el editor después de salir o de
  // cambiar/eliminar el acceso desde otra pestaña del mismo sitio.
  const revision = ++authLoadRevision;
  if (!user) {
    state.loading = false;
    state.setup = !hasLocalAccount();
    showLogin(state.setup ? 'Crea tu acceso para empezar a editar en este navegador.' : 'Entra con el acceso que guardaste en este navegador.');
    return;
  }
  if (!isAuthorizedUser(user)) {
    await logout();
    showLogin('Este acceso ya no está activo. Vuelve a entrar en este navegador.', true);
    return;
  }
  state.user = user;
  state.setup = false;
  state.loading = true;
  $('#login-message').textContent = 'Cargando el contenido de tu página…';
  $('#login-button').disabled = true;
  try {
    const result = await loadSiteData();
    if (revision !== authLoadRevision) return;
    if (!isAuthorizedUser(user) || state.user?.uid !== user.uid) {
      state.loading = false;
      state.setup = !hasLocalAccount();
      showLogin('El acceso local se cerró. Vuelve a entrar para continuar.');
      return;
    }
    validateSiteData(result.data);
    state.data = cloneData(result.data);
    state.saved = cloneData(state.data);
    state.dirty = false;
    state.loading = false;
    showEditor();
    if (result.error) {
      notice(`No se pudo recuperar todo el contenido guardado. Cargamos ${result.source === 'file' ? 'el archivo de la página' : 'los ejemplos'} para que puedas continuar. Si tienes un respaldo más reciente, impórtalo antes de guardar. ${result.error.message || ''}`, 'error');
    } else if (result.source === 'local') {
      notice('Cargamos tu borrador de este navegador. Guardarlo aquí no publica cambios: descarga el archivo y reemplaza data/content.json en GitHub.');
    } else {
      notice('Cargamos el contenido del archivo de la página. Puedes editarlo y guardar un borrador en este navegador. Para publicarlo, descarga el archivo y reemplázalo en GitHub.');
    }
  } catch (error) {
    if (revision !== authLoadRevision) return;
    state.loading = false;
    await logout().catch(() => {});
    showLogin(error.message || 'No pudimos cargar el contenido de tu página. Recarga e inténtalo de nuevo.', true);
  }
}

$('#toggle-password').addEventListener('click', () => {
  const show = $('#password').type === 'password';
  $('#password').type = show ? 'text' : 'password';
  $('#confirm-password').type = show ? 'text' : 'password';
  $('#toggle-password').textContent = show ? 'Ocultar' : 'Ver';
  $('#toggle-password').setAttribute('aria-label', show ? 'Ocultar contraseña' : 'Mostrar contraseña');
  $('#toggle-password').setAttribute('aria-pressed', String(show));
});

$('#login-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!state.authReady || state.authBusy || state.loading || !event.currentTarget.reportValidity()) return;
  if (state.setup && $('#password').value !== $('#confirm-password').value) {
    $('#login-message').textContent = 'Las contraseñas no coinciden. Escríbelas nuevamente.';
    $('#login-message').classList.add('is-error');
    $('#confirm-password').focus();
    return;
  }
  state.authBusy = true;
  updateLoginMode();
  $('#login-message').classList.remove('is-error');
  $('#login-message').textContent = state.setup ? 'Creando tu acceso en este navegador…' : 'Entrando a tu espacio…';
  try {
    if (state.setup) await createLocalAccount($('#email').value.trim(), $('#password').value);
    else await login($('#email').value.trim(), $('#password').value);
    state.setup = false;
    $('#password').value = '';
    $('#confirm-password').value = '';
  } catch (error) {
    const code = error.code || '';
    if (code === 'auth/account-exists') state.setup = false;
    if (code === 'auth/account-not-found') state.setup = true;
    const message = error.message || 'No pudimos abrir tu acceso local. Revisa tu correo y contraseña e inténtalo de nuevo.';
    showLogin(message, true);
  } finally {
    state.authBusy = false;
    updateLoginMode();
  }
});

$('#editor-nav').addEventListener('click', (event) => {
  const button = event.target.closest('[data-section]');
  if (!button || state.saving || state.transferring) return;
  state.section = button.dataset.section;
  renderSection(true);
});

function handleFieldChange(event) {
  const input = event.target.closest('[data-path]');
  if (!input || state.saving || state.transferring) return;
  const path = input.dataset.path.split('.');
  let target = state.data;
  for (const part of path.slice(0, -1)) target = target[part];
  const raw = input.value;
  target[path.at(-1)] = input.dataset.kind === 'list' ? raw.split('\n').map((line) => line.trim()).filter(Boolean) : input.dataset.kind === 'number' ? (raw === '' ? NaN : Number(raw)) : input.dataset.kind === 'boolean' ? input.checked : raw;
  markDirty();
}
$('#section-content').addEventListener('input', handleFieldChange);
$('#section-content').addEventListener('change', handleFieldChange);

function newItem(collection) {
  const id = `item-${globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`}`;
  const templates = {
    levels: { id, title: 'Nuevo nivel', range: '', description: '', topics: [] },
    schedule: { id, day: 'lunes', start: '16:00', end: '17:00' },
    prices: { id, title: 'Nueva opción', amount: 15000, detail: 'por clase de 60 minutos', features: [], featured: false },
    testimonials: { id, name: '', course: '', comment: '' },
    faqs: { id, question: '', answer: '' },
  };
  return templates[collection];
}

$('#section-content').addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button || state.saving || state.transferring) return;
  const collection = button.dataset.collection;
  if (!Object.hasOwn(limits, collection)) return;
  if (button.dataset.action === 'add') {
    if (state.data[collection].length >= limits[collection]) return;
    state.data[collection].push(newItem(collection));
    markDirty();
    renderSection();
    const cards = $('#section-content').querySelectorAll('.content-card');
    const added = cards[cards.length - 1];
    added?.scrollIntoView({ block: 'center', behavior: 'auto' });
    added?.querySelector('input,select,textarea')?.focus({ preventScroll: true });
  } else if (button.dataset.action === 'delete') {
    const removedIndex = Number(button.dataset.index);
    state.data[collection].splice(removedIndex, 1);
    markDirty();
    renderSection();
    const remaining = $('#section-content').querySelectorAll('[data-action="delete"]');
    (remaining[Math.min(removedIndex, remaining.length - 1)] || $('#section-content').querySelector('[data-action="add"]'))?.focus({ preventScroll: true });
    toast('Elemento eliminado del borrador. Guarda aquí para conservar el cambio.');
  }
});

$('#reset-button').addEventListener('click', () => {
  if (!state.dirty || state.saving || state.transferring) return;
  if (!window.confirm('¿Descartar todos los cambios que aún no has guardado?')) return;
  state.data = cloneData(state.saved || DEFAULT_DATA);
  state.dirty = false;
  renderSection();
  toast('Volviste a la última versión cargada.');
});

$('#editor-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  if (state.saving || state.loading || state.transferring || !isAuthorizedUser(state.user)) return;
  try {
    if (!event.currentTarget.reportValidity()) return;
    validateSiteData(state.data);
    state.saving = true;
    updateSaveState();
    await saveSiteData(cloneData(state.data));
    state.saved = cloneData(state.data);
    state.dirty = false;
    notice('');
    toast('Cambios guardados en este navegador. Para publicarlos, descarga el archivo y súbelo a GitHub.');
  } catch (error) {
    const message = error.message || 'No pudimos guardar en este navegador. Tus cambios siguen en este panel; puedes descargarlos como respaldo.';
    notice(message, 'error');
    toast(message, true);
    $('#editor-notice').scrollIntoView({ block: 'center', behavior: 'auto' });
  } finally {
    state.saving = false;
    updateSaveState();
  }
});

// El archivo solo contiene el esquema público. Nunca incluye el acceso local.
// Descargar no guarda el borrador ni publica nada automáticamente.
$('#export-button').addEventListener('click', async () => {
  if (state.saving || state.loading || state.transferring || !isAuthorizedUser(state.user)) return;
  try {
    if (!$('#editor-form').reportValidity()) return;
    validateSiteData(state.data);
    state.transferring = true;
    updateSaveState();
    await downloadSiteData(cloneData(state.data));
    toast('Archivo descargado. Aún falta reemplazar data/content.json en GitHub para publicar los cambios.');
  } catch (error) {
    const message = error.message || 'No pudimos descargar el contenido. Revisa los campos e inténtalo de nuevo.';
    notice(message, 'error');
    toast(message, true);
    $('#editor-notice').scrollIntoView({ block: 'center', behavior: 'auto' });
  } finally {
    state.transferring = false;
    updateSaveState();
  }
});

$('#import-button').addEventListener('click', () => {
  if (state.saving || state.loading || state.transferring || !isAuthorizedUser(state.user)) return;
  $('#import-file').value = '';
  $('#import-file').click();
});

$('#import-file').addEventListener('change', async (event) => {
  const file = event.target.files?.[0];
  if (!file || state.saving || state.loading || state.transferring || !isAuthorizedUser(state.user)) return;
  try {
    state.transferring = true;
    updateSaveState();
    // El JSON descargado lleva sangría: su archivo puede ser mayor que el
    // contenido canónico, que validateSiteData limita por separado a 500 KB.
    if (file.size > 1000000) throw new Error('Este archivo es demasiado grande. Importa un content.json de hasta 1 MB.');
    let imported;
    try { imported = JSON.parse(await file.text()); }
    catch { throw new Error('No pudimos leer el archivo. Elige un content.json válido descargado desde este panel.'); }
    // Rechaza campos desconocidos (incluidos correo/contraseña de acceso) y
    // valida horarios, precios, enlaces y límites antes de modificar el borrador.
    validateSiteData(imported);
    if (!isAuthorizedUser(state.user)) throw new Error('El acceso local se cerró. Vuelve a entrar antes de importar.');
    if (state.dirty && !window.confirm('Tienes cambios sin guardar. ¿Reemplazar ese borrador por el contenido del archivo?')) return;
    state.data = cloneData(imported);
    state.dirty = true;
    renderSection();
    notice('Contenido importado al borrador. Revisa los datos y guarda en este navegador para conservarlos. Tu acceso y contraseña no han cambiado.');
    toast('Contenido importado. Guarda aquí para conservarlo en este navegador.');
  } catch (error) {
    const message = error.message || 'No pudimos importar el archivo. Tu borrador no se ha modificado.';
    notice(message, 'error');
    toast(message, true);
    $('#editor-notice').scrollIntoView({ block: 'center', behavior: 'auto' });
  } finally {
    state.transferring = false;
    $('#import-file').value = '';
    updateSaveState();
  }
});

$('#logout-button').addEventListener('click', async () => {
  if (state.saving || state.transferring) return;
  if (state.dirty && !window.confirm('Tienes cambios sin guardar. ¿Quieres salir y descartarlos?')) return;
  try { await logout(); } catch (error) { toast(error.message || 'No pudimos cerrar el acceso de este navegador. Inténtalo de nuevo.', true); }
});

window.addEventListener('beforeunload', (event) => {
  if (!state.dirty && !state.saving && !state.transferring) return;
  event.preventDefault();
  event.returnValue = '';
});

async function initialize() {
  try {
    state.setup = !hasLocalAccount();
    state.authReady = true;
    updateLoginMode();
    await observeAuth((user) => { handleAuth(user).catch((error) => showLogin(error.message || 'No pudimos comprobar el acceso local. Inténtalo de nuevo.', true)); });
  } catch (error) {
    state.authReady = false;
    showLogin(error.message || 'No se puede usar el almacenamiento de este navegador. Abre la página con Live Server o GitHub Pages y permite guardar datos del sitio.', true);
  }
}
initialize();
