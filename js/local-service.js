/**
 * Edición local para un sitio estático, sin Firebase ni servidor propio.
 *
 * El acceso solo controla el editor en este navegador. Una cuenta guardada en
 * JavaScript/localStorage NO protege un servidor ni publica cambios para otras
 * personas: cualquier usuario del dispositivo puede alterar estos datos.
 * Para publicar, descarga content.json y reemplaza data/content.json en el sitio.
 * La cuenta y su contraseña nunca forman parte del contenido público exportado.
 */
import { cloneData, validateSiteData } from './data.js';

// localStorage comparte origen entre repositorios de una misma cuenta de GitHub.
// La carpeta base mantiene independientes sus borradores, cuentas y sesiones.
const STORAGE_NAMESPACE = new URL('../', import.meta.url).pathname;
export const CONTENT_STORAGE_KEY = `mg-site-content-v1:${STORAGE_NAMESPACE}`;
const ACCOUNT_STORAGE_KEY = `mg-local-account-v1:${STORAGE_NAMESPACE}`;
const SESSION_STORAGE_KEY = `mg-local-session-v1:${STORAGE_NAMESPACE}`;
const PASSWORD_ITERATIONS = 210000;
const PUBLIC_CONTENT_URL = new URL('../data/content.json', import.meta.url);
const observers = new Set();
let observingStorage = false;
let creatingAccount = false;
let authRevision = 0;

function serviceError(code, message, cause) {
  const error = new Error(message);
  error.code = code;
  if (cause) error.cause = cause;
  return error;
}

function readStorage(storageName, key, purpose = 'auth') {
  try {
    const storage = globalThis[storageName];
    if (!storage) throw new Error('Almacenamiento no disponible.');
    return storage.getItem(key);
  } catch (cause) {
    throw serviceError(`${purpose}/storage-unavailable`, 'El navegador no permite leer el almacenamiento local. Revisa sus permisos o usa una ventana normal con Live Server o HTTPS.', cause);
  }
}

function writeStorage(storageName, key, value, purpose = 'auth') {
  try {
    const storage = globalThis[storageName];
    if (!storage) throw new Error('Almacenamiento no disponible.');
    storage.setItem(key, value);
    if (storage.getItem(key) !== value) throw new Error('No se pudo confirmar el contenido guardado.');
  } catch (cause) {
    const quota = cause?.name === 'QuotaExceededError' || cause?.code === 22 || cause?.code === 1014;
    throw serviceError(`${purpose}/${quota ? 'storage-full' : 'storage-unavailable'}`, quota
      ? 'El almacenamiento del navegador está lleno. Descarga tu contenido antes de liberar espacio y vuelve a guardar.'
      : 'No pudimos confirmar el guardado en este navegador. Tus cambios siguen en el editor; revisa los permisos de almacenamiento e inténtalo de nuevo.', cause);
  }
}

function removeStorage(storageName, key) {
  try {
    const storage = globalThis[storageName];
    if (!storage) throw new Error('Almacenamiento no disponible.');
    storage.removeItem(key);
    if (storage.getItem(key) !== null) throw new Error('No se pudo eliminar la sesión.');
  } catch (cause) {
    throw serviceError('auth/storage-unavailable', 'No pudimos cerrar la sesión local. Revisa los permisos del navegador o cierra esta pestaña.', cause);
  }
}

function normalizeEmail(email) {
  if (typeof email !== 'string' || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    throw serviceError('auth/invalid-email', 'Escribe un correo válido, por ejemplo nombre@correo.cl.');
  }
  return email.trim().toLowerCase();
}

function requirePassword(password, creating = false) {
  if (typeof password !== 'string' || password.length < 8) {
    throw serviceError(creating ? 'auth/weak-password' : 'auth/invalid-credentials', creating
      ? 'Elige una contraseña de al menos 8 caracteres.'
      : 'El correo o la contraseña no coinciden con tu acceso local.');
  }
  if (password.length > 200) throw serviceError('auth/password-too-long', 'La contraseña admite hasta 200 caracteres.');
}

function requireCrypto() {
  if (!globalThis.crypto?.subtle || typeof globalThis.crypto.getRandomValues !== 'function') {
    throw serviceError('auth/crypto-unavailable', 'Este navegador no ofrece el almacenamiento de contraseñas requerido. Abre la página con Live Server en localhost o 127.0.0.1, o desde una dirección HTTPS.');
  }
  return globalThis.crypto;
}

function toHex(bytes) {
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

function fromHex(hex) {
  return Uint8Array.from(hex.match(/.{2}/g), pair => Number.parseInt(pair, 16));
}

function randomHex() {
  return toHex(requireCrypto().getRandomValues(new Uint8Array(16)));
}

/** Usa la API estándar Web Crypto; nunca conserva la contraseña original. */
async function passwordHash(password, salt) {
  const webCrypto = requireCrypto();
  const key = await webCrypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await webCrypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: fromHex(salt), iterations: PASSWORD_ITERATIONS }, key, 256);
  return toHex(new Uint8Array(bits));
}

function readAccount() {
  const raw = readStorage('localStorage', ACCOUNT_STORAGE_KEY);
  if (raw === null) return null;
  try {
    const account = JSON.parse(raw);
    const keys = ['version', 'email', 'salt', 'passwordHash', 'nonce', 'iterations'];
    if (!account || typeof account !== 'object' || Array.isArray(account)
      || Object.keys(account).length !== keys.length || keys.some(key => !(key in account))
      || account.version !== 1 || account.iterations !== PASSWORD_ITERATIONS
      || normalizeEmail(account.email) !== account.email
      || !/^[a-f0-9]{32}$/.test(account.salt) || !/^[a-f0-9]{64}$/.test(account.passwordHash)
      || !/^[a-f0-9]{32}$/.test(account.nonce)) throw new Error('Formato de cuenta inválido.');
    return account;
  } catch (cause) {
    throw serviceError('auth/account-corrupt', 'El acceso guardado en este navegador está dañado. Conserva una copia de tu contenido antes de borrar los datos del sitio y configurar nuevamente el acceso.', cause);
  }
}

/** Un registro dañado cuenta como existente: no se reemplaza silenciosamente. */
export function hasLocalAccount() {
  try {
    return readStorage('localStorage', ACCOUNT_STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

function currentUser() {
  try {
    const account = readAccount();
    const rawSession = readStorage('sessionStorage', SESSION_STORAGE_KEY);
    if (!account || rawSession === null) return null;
    const session = JSON.parse(rawSession);
    if (session?.version !== 1 || session.email !== account.email || session.nonce !== account.nonce) return null;
    return { uid: account.nonce, email: account.email, providerId: 'local' };
  } catch {
    return null;
  }
}

export function isAuthorizedUser(user) {
  const sessionUser = currentUser();
  return Boolean(user && sessionUser && user.uid === sessionUser.uid && user.email === sessionUser.email && user.providerId === 'local');
}

function sessionValue(account) {
  return JSON.stringify({ version: 1, email: account.email, nonce: account.nonce });
}

function notifyAuth() {
  for (const callback of observers) {
    queueMicrotask(() => { if (observers.has(callback)) callback(currentUser()); });
  }
}

function onStorage(event) {
  if (event.key === ACCOUNT_STORAGE_KEY || event.key === null) notifyAuth();
}

export async function observeAuth(callback) {
  if (typeof callback !== 'function') throw new TypeError('El observador de acceso debe ser una función.');
  observers.add(callback);
  if (!observingStorage && typeof globalThis.addEventListener === 'function') {
    globalThis.addEventListener('storage', onStorage);
    observingStorage = true;
  }
  queueMicrotask(() => { if (observers.has(callback)) callback(currentUser()); });
  return () => {
    observers.delete(callback);
    if (observers.size === 0 && observingStorage) {
      globalThis.removeEventListener('storage', onStorage);
      observingStorage = false;
    }
  };
}

/** Crea solo el primer acceso de este navegador e inicia la sesión por pestaña. */
export async function createLocalAccount(email, password) {
  const normalizedEmail = normalizeEmail(email);
  requirePassword(password, true);
  if (creatingAccount) throw serviceError('auth/setup-in-progress', 'Ya se está configurando el acceso. Espera un momento.');
  if (readStorage('localStorage', ACCOUNT_STORAGE_KEY) !== null) throw serviceError('auth/account-exists', 'Este navegador ya tiene un acceso configurado. Inicia sesión con ese correo y contraseña.');
  creatingAccount = true;
  const revision = authRevision;
  let accountRaw;
  try {
    const salt = randomHex();
    const account = { version: 1, email: normalizedEmail, salt, passwordHash: await passwordHash(password, salt), nonce: randomHex(), iterations: PASSWORD_ITERATIONS };
    if (authRevision !== revision) throw serviceError('auth/cancelled', 'Se canceló la configuración del acceso. Vuelve a intentarlo.');
    // Revisar otra vez después de la operación asíncrona evita reemplazar una cuenta recién creada.
    if (readStorage('localStorage', ACCOUNT_STORAGE_KEY) !== null) throw serviceError('auth/account-exists', 'Ya existe un acceso local. Inicia sesión con sus datos.');
    accountRaw = JSON.stringify(account);
    writeStorage('localStorage', ACCOUNT_STORAGE_KEY, accountRaw);
    try {
      writeStorage('sessionStorage', SESSION_STORAGE_KEY, sessionValue(account));
    } catch (error) {
      // Si la sesión no se puede guardar, revierte únicamente la cuenta de este intento.
      try {
        if (readStorage('localStorage', ACCOUNT_STORAGE_KEY) === accountRaw) removeStorage('localStorage', ACCOUNT_STORAGE_KEY);
      } catch { /* Conserva el error original; nunca se confirma una sesión fallida. */ }
      throw error;
    }
    authRevision += 1;
    notifyAuth();
    return currentUser();
  } finally {
    creatingAccount = false;
  }
}

export async function login(email, password) {
  const normalizedEmail = normalizeEmail(email);
  requirePassword(password);
  const account = readAccount();
  if (!account) throw serviceError('auth/account-not-found', 'Todavía no hay un acceso configurado en este navegador. Crea tu acceso primero.');
  const revision = authRevision;
  if (account.email !== normalizedEmail || await passwordHash(password, account.salt) !== account.passwordHash) {
    throw serviceError('auth/invalid-credentials', 'El correo o la contraseña no coinciden con tu acceso local.');
  }
  const latestAccount = readAccount();
  if (revision !== authRevision || !latestAccount || latestAccount.nonce !== account.nonce || latestAccount.passwordHash !== account.passwordHash) {
    throw serviceError('auth/cancelled', 'El acceso local cambió durante el inicio de sesión. Vuelve a intentarlo.');
  }
  writeStorage('sessionStorage', SESSION_STORAGE_KEY, sessionValue(account));
  authRevision += 1;
  notifyAuth();
  return currentUser();
}

export async function logout() {
  authRevision += 1;
  removeStorage('sessionStorage', SESSION_STORAGE_KEY);
  notifyAuth();
}

/** Borrador del navegador primero; el archivo JSON publicado es la base compartida. */
export async function loadSiteData({ preferLocal = true } = {}) {
  let localError;
  if (preferLocal) {
    try {
      const raw = readStorage('localStorage', CONTENT_STORAGE_KEY, 'content');
      if (raw !== null) {
        const data = JSON.parse(raw);
        validateSiteData(data);
        return { data, source: 'local' };
      }
    } catch (cause) {
      localError = serviceError('content/local-invalid', 'No pudimos cargar el borrador de este navegador. Se muestra el archivo público, sin reemplazar el borrador guardado.', cause);
    }
  }
  try {
    const response = await fetch(PUBLIC_CONTENT_URL, { cache: 'no-store' });
    if (!response.ok) throw new Error(`No se pudo leer content.json (HTTP ${response.status}).`);
    const data = await response.json();
    validateSiteData(data);
    return { data, source: 'file', ...(localError ? { error: localError } : {}) };
  } catch (cause) {
    return { data: cloneData(), source: 'example', error: serviceError('content/file-unavailable', 'No pudimos leer data/content.json. Se muestran los ejemplos iniciales. Abre la página con Live Server y revisa el archivo antes de publicar.', cause) };
  }
}

/** Guarda solo en este navegador y origen. No modifica archivos de GitHub Pages. */
export async function saveSiteData(data) {
  if (!isAuthorizedUser(currentUser())) throw serviceError('auth/unauthorized-user', 'Inicia sesión en este navegador antes de guardar tus cambios.');
  validateSiteData(data);
  writeStorage('localStorage', CONTENT_STORAGE_KEY, JSON.stringify(cloneData(data)), 'content');
}

/** Exporta exclusivamente el esquema público; la cuenta local queda fuera. */
export function downloadSiteData(data) {
  validateSiteData(data);
  if (typeof document === 'undefined' || !document.body || typeof URL.createObjectURL !== 'function') {
    throw serviceError('content/download-unavailable', 'El navegador no pudo iniciar la descarga. Abre el panel en una pestaña normal e inténtalo de nuevo.');
  }
  const blob = new Blob([`${JSON.stringify(cloneData(data), null, 2)}\n`], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'content.json';
  anchor.hidden = true;
  try {
    document.body.append(anchor);
    anchor.click();
  } finally {
    anchor.remove();
    // Un breve margen permite que el navegador tome la URL para la descarga.
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
