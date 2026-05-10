const API = 'http://127.0.0.1:8000';

// ── Token storage ──
function saveTokens(access, refresh) {
  localStorage.setItem('tlaqi_access', access);
  localStorage.setItem('tlaqi_refresh', refresh);
}

function clearTokens() {
  localStorage.removeItem('tlaqi_access');
  localStorage.removeItem('tlaqi_refresh');
}

function getAccess() { return localStorage.getItem('tlaqi_access'); }
function getRefresh() { return localStorage.getItem('tlaqi_refresh'); }
function isLoggedIn() { return !!getAccess(); }

// ── Auth headers ──
function authHeaders() {
  return { 'Authorization': `Bearer ${getAccess()}`, 'Content-Type': 'application/json' };
}

// ── Token refresh ──
async function refreshToken() {
  const refresh = getRefresh();
  if (!refresh) return false;
  const res = await fetch(`${API}/api/auth/token/refresh/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh }),
  });
  if (!res.ok) { clearTokens(); return false; }
  const data = await res.json();
  saveTokens(data.access, data.refresh || refresh);
  return true;
}

// ── Authenticated fetch with auto-refresh ──
async function authFetch(url, options = {}) {
  options.headers = { ...authHeaders(), ...(options.headers || {}) };
  let res = await fetch(url, options);
  if (res.status === 401) {
    const refreshed = await refreshToken();
    if (!refreshed) { logout(); return null; }
    options.headers = { ...authHeaders(), ...(options.headers || {}) };
    res = await fetch(url, options);
  }
  return res;
}

// ── Logout ──
function logout() {
  clearTokens();
  window.location.href = 'index.html';
}

// ── Register ──
async function register(formData) {
  const res = await fetch(`${API}/api/auth/register/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formData),
  });
  const data = await res.json();
  if (res.ok) {
    saveTokens(data.access, data.refresh);
    return { ok: true, user: data.user };
  }
  return { ok: false, errors: data };
}

// ── Login ──
async function login(email, password) {
  const res = await fetch(`${API}/api/auth/login/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (res.ok) {
    saveTokens(data.access, data.refresh);
    return { ok: true };
  }
  return { ok: false, errors: data };
}

// ── Language toggle ──
const i18n = {
  en: { dir: 'ltr', lang: 'en' },
  ar: { dir: 'rtl', lang: 'ar' },
};

function setLang(lang) {
  localStorage.setItem('tlaqi_lang', lang);
  document.documentElement.setAttribute('dir', i18n[lang].dir);
  document.documentElement.setAttribute('lang', i18n[lang].lang);
  document.querySelectorAll('[data-en]').forEach(el => {
    el.textContent = lang === 'ar' ? el.dataset.ar : el.dataset.en;
  });
  document.querySelectorAll('[data-ph-en]').forEach(el => {
    el.placeholder = lang === 'ar' ? el.dataset.phAr : el.dataset.phEn;
  });
  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lang === lang);
  });
}

function initLang() {
  const saved = localStorage.getItem('tlaqi_lang') || 'en';
  setLang(saved);
}

// ── Helpers ──
function showAlert(id, message, type = 'error') {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = message;
  el.className = `alert alert-${type} show`;
}

function hideAlert(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('show');
}

function formatErrors(errors) {
  if (typeof errors === 'string') return errors;
  if (errors.detail) return errors.detail;
  return Object.entries(errors)
    .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
    .join(' | ');
}

// Tlaqi logo SVG (inline)
const TLAQI_LOGO_SVG = `
<svg width="40" height="40" viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
  <ellipse cx="20" cy="21" rx="18" ry="19" fill="#C04A0A"/>
  <g fill="#1C2B3A">
    <circle cx="20" cy="14" r="2"/>
    <line x1="20" y1="16" x2="20" y2="32" stroke="#1C2B3A" stroke-width="2.5"/>
    <circle cx="20" cy="33" r="2.2"/>
    <circle cx="20" cy="14" r="1.5"/>
    <!-- branches -->
    <line x1="20" y1="20" x2="12" y2="15" stroke="#1C2B3A" stroke-width="2"/>
    <circle cx="11" cy="14.5" r="2"/>
    <line x1="20" y1="20" x2="28" y2="15" stroke="#1C2B3A" stroke-width="2"/>
    <circle cx="29" cy="14.5" r="2"/>
    <line x1="20" y1="23" x2="13" y2="20" stroke="#1C2B3A" stroke-width="2"/>
    <circle cx="12" cy="19.5" r="2"/>
    <line x1="20" y1="23" x2="27" y2="20" stroke="#1C2B3A" stroke-width="2"/>
    <circle cx="28" cy="19.5" r="2"/>
  </g>
</svg>`;
