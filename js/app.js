// El contenido publicado vive en data/content.json. En el navegador de Martina,
// los cambios guardados en el panel se muestran como una vista previa local.
import { DEFAULT_DATA, DAYS } from './data.js';
import { loadSiteData, CONTENT_STORAGE_KEY } from './local-service.js';
import { setupMotion, animateMenu, animateUpdate } from './motion.js';

let siteData = DEFAULT_DATA;
let activeFilter = 'all';
let showingExample = true;
let toastTimer;
const $ = (selector) => document.querySelector(selector);

// Los textos editables se insertan con textContent, nunca como HTML.
function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.classList.add('icon');
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  use.setAttribute('href', `#i-${name}`);
  svg.append(use);
  return svg;
}
function emptyMessage(container, message) {
  container.append(element('p', 'empty-message', message));
}
function httpUrl(value) {
  if (!value) return '';
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.href : '';
  } catch { return ''; }
}
function whatsappUrl() {
  const number = siteData.profile.whatsapp.replace(/\D/g, '');
  if (number.length < 8 || number.length > 15) return '';
  return `https://wa.me/${number}?text=${encodeURIComponent(siteData.profile.whatsappMessage)}`;
}
function configureWhatsapp() {
  const url = whatsappUrl();
  document.querySelectorAll('[data-whatsapp]').forEach((link) => {
    link.href = url || '#contacto';
    if (url) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    } else {
      link.removeAttribute('target');
      link.removeAttribute('rel');
    }
  });
  $('#contact-status').hidden = Boolean(url);
}
function renderLevels() {
  const grid = $('#levels-grid');
  grid.replaceChildren();
  siteData.levels.forEach((level, index) => {
    const card = element('article', 'level-card');
    const header = element('div', 'level-header');
    const symbol = element('span', 'level-symbol', index % 2 ? 'ƒ(x)' : '½');
    symbol.setAttribute('aria-hidden', 'true');
    const titles = element('div');
    titles.append(element('h3', '', level.title), element('p', 'level-range', level.range));
    header.append(symbol, titles);
    const topics = element('ul', 'topic-list');
    level.topics.forEach((topic) => topics.append(element('li', '', topic)));
    card.append(header, element('p', 'level-description', level.description), topics);
    grid.append(card);
  });
  if (!siteData.levels.length) emptyMessage(grid, 'Pronto encontrarás aquí los niveles y temas de las clases.');
}
function renderSchedule() {
  const grid = $('#schedule-grid');
  grid.replaceChildren();
  const days = DAYS.filter((_, i) => activeFilter === 'all' || (activeFilter === 'weekdays' ? i < 5 : i >= 5));
  days.forEach((day) => {
    const slots = siteData.schedule.filter((slot) => slot.day === day.value).sort((a, b) => a.start.localeCompare(b.start));
    const card = element('article', `day-card ${slots.length ? 'has-slots' : 'no-availability'}`);
    card.append(element('h3', '', day.label));
    slots.forEach((slot) => card.append(element('span', 'time-slot', `${slot.start} – ${slot.end}`)));
    if (!slots.length) card.append(element('span', 'no-slots', 'Sin bloques disponibles'));
    grid.append(card);
  });
}
function renderPrices() {
  const grid = $('#prices-grid');
  const clp = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 });
  grid.replaceChildren();
  siteData.prices.forEach((price) => {
    const card = element('article', `price-card${price.featured ? ' featured' : ''}`);
    if (price.featured) card.append(element('span', 'price-badge', 'Para seguir avanzando'));
    card.append(element('h3', '', price.title), element('p', 'price-amount', clp.format(price.amount)), element('p', 'price-detail', price.detail));
    const features = element('ul', 'price-features');
    price.features.forEach((text) => {
      const item = element('li');
      item.append(icon('check'), element('span', '', text));
      features.append(item);
    });
    const link = element('a', `button${price.featured ? '' : ' button-outline'}`, 'Conversemos de tu clase');
    link.href = '#contacto';
    link.dataset.whatsapp = '';
    card.append(features, link);
    grid.append(card);
  });
  if (!siteData.prices.length) emptyMessage(grid, 'Consulta por WhatsApp los valores de las clases.');
}
function renderTestimonials() {
  const grid = $('#testimonials-grid');
  grid.replaceChildren();
  siteData.testimonials.forEach((testimonial) => {
    const card = element('article', 'testimonial-card');
    const quote = element('span', 'quote-symbol', '“');
    quote.setAttribute('aria-hidden', 'true');
    const person = element('div', 'testimonial-person');
    const cleanName = testimonial.name.replace(/^Ejemplo:\s*/i, '');
    const initial = element('span', 'person-initial', cleanName.charAt(0));
    initial.setAttribute('aria-hidden', 'true');
    const description = element('div');
    description.append(element('strong', '', testimonial.name), element('span', '', testimonial.course));
    person.append(initial, description);
    card.append(quote, element('blockquote', '', testimonial.comment), person);
    grid.append(card);
  });
  $('#sample-testimonials').hidden = !siteData.testimonials.some((item) => /^Ejemplo/i.test(item.name));
  if (!siteData.testimonials.length) emptyMessage(grid, 'Cada proceso comienza con una primera clase. Pronto compartiremos experiencias aquí.');
}
function renderFaqs() {
  const list = $('#faq-list');
  list.replaceChildren();
  siteData.faqs.forEach((faq) => {
    const details = element('details');
    const summary = element('summary');
    summary.append(element('span', '', faq.question), icon('plus'));
    details.append(summary, element('div', 'faq-answer', faq.answer));
    list.append(details);
  });
  if (!siteData.faqs.length) emptyMessage(list, 'Si tienes alguna duda, conversemos por WhatsApp.');
}
function renderSocials() {
  const container = $('#social-links');
  const profile = siteData.profile;
  container.replaceChildren();
  const links = [
    { label: 'Instagram', url: httpUrl(profile.instagram), icon: 'instagram' },
    { label: profile.otherSocialLabel || 'Otra red', url: httpUrl(profile.otherSocialUrl), icon: 'arrow' }
  ];
  // El correo se codifica y se rechazan saltos de línea para evitar parámetros inyectados.
  if (profile.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) {
    links.push({ label: 'Correo', url: `mailto:${encodeURIComponent(profile.email).replace(/%40/g, '@')}`, icon: 'mail' });
  }
  links.filter((link) => link.url).forEach((link) => {
    const anchor = element('a');
    anchor.href = link.url;
    if (!link.url.startsWith('mailto:')) {
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
    }
    anchor.append(icon(link.icon), element('span', '', link.label));
    container.append(anchor);
  });
}
function renderProfile() {
  const profile = siteData.profile;
  document.querySelectorAll('.profile-name').forEach((node) => { node.textContent = profile.name; });
  document.title = `${profile.name} · Matemática con calma`;
  $('#hero-subtitle').textContent = profile.subtitle;
  $('#about-text').textContent = profile.about;
  $('#class-area').textContent = profile.area || 'Consulta la zona por WhatsApp.';
  $('#availability-note').textContent = profile.availabilityNote;
  const photo = $('#martina-photo');
  let photoUrl;
  try { photoUrl = new URL(profile.photoUrl || './img/martina.jpg', document.baseURI); } catch { photoUrl = null; }
  if (photoUrl && ['http:', 'https:'].includes(photoUrl.protocol)) photo.src = photoUrl.href;
  // La etiqueta permanece mientras se utilice el retrato ilustrado incluido.
  const isPlaceholder = showingExample && (!profile.photoUrl || /(?:^|\/)img\/martina\.jpg$/.test(profile.photoUrl));
  $('#portrait-caption').hidden = !isPlaceholder;
  photo.alt = isPlaceholder ? 'Retrato ilustrado de ejemplo para la foto de Martina' : `Foto de ${profile.name}`;
  renderSocials();
}
function render(data) {
  siteData = data;
  renderProfile();
  renderLevels();
  renderSchedule();
  renderPrices();
  renderTestimonials();
  renderFaqs();
  configureWhatsapp();
}
function toast(message) {
  clearTimeout(toastTimer);
  const node = $('#toast');
  node.textContent = message;
  node.hidden = false;
  toastTimer = setTimeout(() => { node.hidden = true; }, 6500);
}

$('#year').textContent = new Date().getFullYear();
$('#menu-toggle').addEventListener('click', () => {
  const open = $('#menu-toggle').getAttribute('aria-expanded') !== 'true';
  $('#menu-toggle').setAttribute('aria-expanded', String(open));
  $('#menu-toggle').setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  $('#main-nav').classList.toggle('is-open', open);
  if (open) animateMenu($('#main-nav'));
});
function closeMenu() {
  $('#menu-toggle').setAttribute('aria-expanded', 'false');
  $('#menu-toggle').setAttribute('aria-label', 'Abrir menú');
  $('#main-nav').classList.remove('is-open');
}
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && $('#main-nav').classList.contains('is-open')) {
    closeMenu();
    $('#menu-toggle').focus();
  }
});
document.addEventListener('click', (event) => {
  const anchor = event.target.closest('a');
  if (anchor?.closest('#main-nav')) closeMenu();
  if (anchor?.hasAttribute('data-whatsapp') && !whatsappUrl()) {
    event.preventDefault();
    toast('El WhatsApp de Martina estará disponible pronto. Aún no se ha publicado un número de contacto.');
    $('#contacto').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }
  const filter = event.target.closest('[data-filter]');
  if (filter) {
    activeFilter = filter.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach((button) => {
      const active = button === filter;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    renderSchedule();
    animateUpdate($('#schedule-grid'));
  }
});
$('#martina-photo').addEventListener('error', (event) => {
  const fallback = new URL('./img/martina.jpg', document.baseURI).href;
  if (event.target.src !== fallback) {
    event.target.src = fallback;
    event.target.alt = 'Retrato ilustrado de reemplazo';
    $('#portrait-caption').hidden = false;
  }
});

async function refreshContent() {
  const notice = $('#data-notice');
  try {
    const result = await loadSiteData();
    showingExample = result.source === 'example' || JSON.stringify(result.data) === JSON.stringify(DEFAULT_DATA);
    render(result.data);
    if (result.source === 'local') {
      notice.textContent = 'Vista previa de este navegador: estás viendo la copia guardada en el panel. Para compartir cambios con todos, descarga el contenido y publícalo en GitHub Pages.';
      notice.hidden = false;
    } else if (showingExample) {
      notice.textContent = result.source === 'example'
        ? 'No fue posible cargar el contenido publicado. Se muestran horarios, valores y zona de ejemplo; confirma los datos antes de coordinar una clase.'
        : result.error
          ? 'No se pudo cargar la copia guardada en este navegador. El archivo publicado contiene horarios, valores y zona de ejemplo.'
          : 'Sitio de muestra: los horarios, valores y zona son ejemplos. Martina publicará aquí la información de sus clases.';
      notice.hidden = false;
    } else {
      notice.textContent = result.error ? 'No se pudo cargar la copia guardada en este navegador. Se muestra la información publicada.' : '';
      notice.hidden = !result.error;
    }
  } catch {
    notice.textContent = 'Se muestra información de ejemplo. La disponibilidad y los valores aún no están confirmados.';
    notice.hidden = false;
  }
}

render(DEFAULT_DATA);
await refreshContent();
setupMotion();
// Una segunda pestaña pública refleja los guardados del panel en este equipo.
window.addEventListener('storage', (event) => {
  if (event.key === CONTENT_STORAGE_KEY || event.key === null) refreshContent();
});
