import { loginRequest, registerRequest, renderNavigation } from './api.js';

renderNavigation();

const loginForm = document.querySelector('#login-form');
const registerForm = document.querySelector('#register-form');

function clearRegisterErrors() {
  ['name', 'email', 'password'].forEach((field) => {
    const el = document.querySelector(`#error-${field}`);
    if (el) el.textContent = '';
  });
  document.querySelector('#register-status').textContent = '';
}

loginForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = loginForm.querySelector('button[type="submit"]');
  const errorEl = document.querySelector('#login-error');
  errorEl.textContent = '';
  btn.disabled = true;
  btn.textContent = 'Memproses...';

  const data = new FormData(loginForm);
  try {
    await loginRequest(data.get('email'), data.get('password'));
    window.location.href = 'index.html';
  } catch (err) {
    errorEl.textContent = err.message;
  } finally {
    btn.disabled = false;
    btn.textContent = 'Masuk';
  }
});

registerForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearRegisterErrors();
  const btn = registerForm.querySelector('button[type="submit"]');
  const statusEl = document.querySelector('#register-status');
  btn.disabled = true;
  btn.textContent = 'Mendaftar...';

  const data = new FormData(registerForm);
  try {
    await registerRequest(data.get('name'), data.get('email'), data.get('password'));
    statusEl.textContent = 'Registrasi berhasil. Silakan login.';
    registerForm.reset();
  } catch (err) {
    if (err.status === 422 && err.body?.errors) {
      Object.entries(err.body.errors).forEach(([field, msgs]) => {
        const el = document.querySelector(`#error-${field}`);
        if (el) el.textContent = msgs[0];
      });
    } else {
      statusEl.textContent = err.message;
    }
  } finally {
    btn.disabled = false;
    btn.textContent = 'Daftar';
  }
});
