/**
 * Movimiento progresivo: el contenido permanece visible sin JavaScript, WAAPI
 * o IntersectionObserver. No modifica el diseño ni el comportamiento nativo.
 */
const byNode = new WeakMap();
const running = new Set();
const seenSections = new WeakSet();
const pendingSections = new Set();
let preference;
let sectionObserver;
let initialized = false;

function motionPreference() {
  if (preference === undefined) {
    try {
      preference = typeof globalThis.matchMedia === 'function'
        ? globalThis.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    } catch { preference = null; }
  }
  return preference;
}

function reducedMotion() {
  // Ante una API ausente, conserva la presentación estática.
  return !motionPreference() || Boolean(preference.matches);
}

function protectedContent(node) {
  try {
    const focused = document.activeElement;
    return Boolean((focused && focused !== document.body && node.contains(focused))
      || node.matches?.(':target') || node.querySelector?.(':target'));
  } catch { return true; }
}

function forget(record) {
  running.delete(record);
  if (byNode.get(record.node) === record) byNode.delete(record.node);
}

function cancelNode(node) {
  const record = byNode.get(node);
  if (!record) return;
  try { record.animation.cancel(); } catch { /* El contenido base ya es visible. */ }
  forget(record);
}

function play(node, frames, duration) {
  if (!node) return;
  cancelNode(node);
  if (node.isConnected === false || reducedMotion() || protectedContent(node) || typeof node.animate !== 'function') return;
  try {
    const animation = node.animate(frames, { duration, easing: 'ease-out', fill: 'none' });
    if (!animation || typeof animation.cancel !== 'function') return;
    const record = { node, animation };
    byNode.set(node, record);
    running.add(record);
    // Cancelar WAAPI rechaza finished: ambas ramas deben quedar atendidas.
    if (animation.finished && typeof animation.finished.then === 'function') {
      animation.finished.then(() => forget(record), () => forget(record));
    } else if (typeof animation.addEventListener === 'function') {
      animation.addEventListener('finish', () => forget(record), { once: true });
      animation.addEventListener('cancel', () => forget(record), { once: true });
    }
  } catch {
    // Una implementación parcial de WAAPI no debe interrumpir la página.
    cancelNode(node);
  }
}

function viewportHeight() {
  return globalThis.innerHeight || document.documentElement?.clientHeight || 0;
}

function belowViewport(section) {
  try {
    const rect = section.getBoundingClientRect();
    return rect.height > 0 && viewportHeight() > 0 && rect.top >= viewportHeight();
  } catch { return false; }
}

function stopObserving(section) {
  pendingSections.delete(section);
  seenSections.add(section);
  try { sectionObserver?.unobserve(section); } catch { /* Mejora opcional. */ }
}

function observeSections() {
  if (typeof globalThis.IntersectionObserver !== 'function') return;
  // Solo secciones externas: evita animar simultáneamente padres e hijos.
  document.querySelectorAll('main > section').forEach(section => {
    if (seenSections.has(section)) return;
    if (section.isConnected === false || !belowViewport(section) || protectedContent(section) || typeof section.animate !== 'function') {
      stopObserving(section);
    } else {
      pendingSections.add(section);
    }
  });
  if (reducedMotion()) return;
  try {
    if (!sectionObserver) {
      sectionObserver = new globalThis.IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting || !pendingSections.has(entry.target)) return;
          stopObserving(entry.target);
          play(entry.target, [
            { opacity: 0.5, transform: 'translateY(8px)' },
            { opacity: 1, transform: 'translateY(0)' },
          ], 380);
        });
      }, { threshold: 0.05 });
    }
    pendingSections.forEach(section => sectionObserver.observe(section));
  } catch {
    try { sectionObserver?.disconnect(); } catch { /* Sin observer, todo sigue visible. */ }
    sectionObserver = undefined;
  }
}

function protectDestinations() {
  for (const section of pendingSections) {
    if (protectedContent(section)) stopObserving(section);
  }
  for (const record of running) {
    if (protectedContent(record.node)) cancelNode(record.node);
  }
}

function preferenceChanged() {
  if (reducedMotion()) {
    for (const record of running) cancelNode(record.node);
    try { sectionObserver?.disconnect(); } catch { /* Mejora opcional. */ }
    sectionObserver = undefined;
  } else {
    // Excluye lo que ya está a la vista después de cambiar la preferencia.
    observeSections();
  }
}

function faqToggled(event) {
  const details = event.target;
  if (details?.tagName !== 'DETAILS' || !details.closest?.('.faq-list')) return;
  const answer = details.querySelector('.faq-answer');
  if (!answer) return;
  cancelNode(answer);
  // El navegador abre y cierra details. Solo se suaviza la apertura.
  if (!details.open || reducedMotion() || protectedContent(answer) || typeof globalThis.getComputedStyle !== 'function') return;
  try {
    const style = globalThis.getComputedStyle(answer);
    const number = value => Number.parseFloat(value) || 0;
    const paddingTop = style.paddingTop || '0px';
    const paddingBottom = style.paddingBottom || '0px';
    const rectangle = answer.getBoundingClientRect();
    const height = style.boxSizing === 'border-box' ? rectangle.height
      : rectangle.height - number(paddingTop) - number(paddingBottom) - number(style.borderTopWidth) - number(style.borderBottomWidth);
    if (!Number.isFinite(height) || height <= 0) return;
    play(answer, [
      { height: '0px', paddingTop: '0px', paddingBottom: '0px', opacity: 0.5, overflow: 'hidden' },
      { height: `${height}px`, paddingTop, paddingBottom, opacity: 1, overflow: 'hidden' },
    ], 220);
  } catch { /* Sin medidas disponibles, conserva la apertura nativa. */ }
}

/** Se puede llamar nuevamente después de renderizar, sin duplicar listeners. */
export function setupMotion() {
  if (typeof document === 'undefined') return;
  if (!initialized) {
    initialized = true;
    const media = motionPreference();
    try {
      if (typeof media?.addEventListener === 'function') media.addEventListener('change', preferenceChanged);
      else media?.addListener?.(preferenceChanged);
    } catch { /* La preferencia también se comprueba antes de cada animación. */ }
    document.addEventListener('toggle', faqToggled, true);
    document.addEventListener('focusin', protectDestinations, true);
    globalThis.addEventListener?.('hashchange', protectDestinations);
  }
  observeSections();
}

export function animateMenu(node) {
  play(node, [
    { opacity: 0.6, transform: 'translateY(-4px)' },
    { opacity: 1, transform: 'translateY(0)' },
  ], 180);
}

export function animateUpdate(node) {
  play(node, [{ opacity: 0.65 }, { opacity: 1 }], 180);
}
