import { API_BASE_URL } from './config.js';

export function getToken() {
  return localStorage.getItem('token');
}

export function getUserRole() {
  return localStorage.getItem('userRole');
}

export function saveSession(token, user) {
  localStorage.setItem('token', token);
  localStorage.setItem('userRole', user.role);
  localStorage.setItem('userName', user.name ?? '');
}

export function clearSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('userRole');
  localStorage.removeItem('userName');
}

export function handleExpiredSession(message = 'Sesi kamu telah berakhir, silakan login kembali.') {
  clearSession();
  alert(message);
  window.location.href = 'login.html';
}

export async function apiFetch(endpoint, options = {}, { authRequired = false } = {}) {
  const token = getToken();
  const headers = {
    Accept: 'application/json',
    ...(options.headers || {}),
  };

  const isFormData = options.body instanceof FormData;
  if (!isFormData && options.body && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401 && authRequired) {
    handleExpiredSession();
    throw new Error('Sesi berakhir, silakan login ulang.');
  }

  const payload = response.status === 204
    ? null
    : await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(payload?.message || 'Terjadi kesalahan pada server.');
    error.status = response.status;
    error.body = payload;
    throw error;
  }

  return payload;
}

export async function loginRequest(email, password) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(result.message || 'Login gagal.');
  }

  saveSession(result.token, result.user);
  return result;
}

export async function registerRequest(name, email, password) {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ name, email, password }),
  });

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(result.message || 'Registrasi gagal.');
    error.status = response.status;
    error.body = result;
    throw error;
  }

  return result;
}

export async function logoutRequest() {
  try {
    await apiFetch('/auth/logout', { method: 'POST' }, { authRequired: false });
  } finally {
    clearSession();
    window.location.href = 'login.html';
  }
}

export function renderNavigation() {
  const role = getUserRole();
  const token = getToken();
  const creatorLink = document.querySelector('#creator-studio-menu');
  const authBtn = document.querySelector('#auth-action-btn');
  const userBadge = document.querySelector('#user-badge');

  if (creatorLink) {
    const canAccessStudio = Boolean(token) && (role === 'creator' || role === 'admin');
    creatorLink.classList.toggle('hidden', !canAccessStudio);
  }

  if (userBadge) {
    const name = localStorage.getItem('userName');
    userBadge.textContent = token ? `${name || 'User'} (${role})` : 'Guest';
  }

  if (authBtn) {
    if (token) {
      authBtn.textContent = 'Logout';
      authBtn.onclick = () => logoutRequest();
    } else {
      authBtn.textContent = 'Login';
      authBtn.onclick = () => {
        window.location.href = 'login.html';
      };
    }
  }
}
