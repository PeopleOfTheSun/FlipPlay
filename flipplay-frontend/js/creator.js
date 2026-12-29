import { apiFetch, getToken, getUserRole, renderNavigation } from './api.js';

const token = getToken();
const role = getUserRole();
if (!token) {
  alert('Silakan login terlebih dahulu.');
  window.location.href = 'login.html';
} else if (!['creator', 'admin'].includes(role)) {
  alert('Halaman Creator Studio hanya untuk role creator.');
  window.location.href = 'index.html';
}

renderNavigation();

const form = document.querySelector('#media-form');
const statusEl = document.querySelector('#form-status');
const titleHeading = document.querySelector('#studio-title');
const editId = new URLSearchParams(window.location.search).get('edit');

const fields = ['title', 'type', 'genre', 'release_year', 'duration_or_episodes', 'file_path'];

function clearErrors() {
  fields.forEach((field) => {
    const el = document.querySelector(`#error-${field}`);
    if (el) el.textContent = '';
  });
  statusEl.textContent = '';
}

async function hydrateEditForm() {
  if (!editId) return;
  titleHeading.textContent = `Edit Konten #${editId}`;
  try {
    const res = await apiFetch(`/media/${editId}`, {}, { authRequired: true });
    const item = res?.data ?? res;
    ['title', 'type', 'genre', 'release_year', 'duration_or_episodes'].forEach((key) => {
      if (form.elements[key] && item?.[key] !== undefined) {
        form.elements[key].value = item[key];
      }
    });
  } catch (err) {
    statusEl.textContent = `Gagal memuat data edit: ${err.message}`;
  }
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearErrors();

  const submitBtn = form.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Menyimpan...';

  const formData = new FormData(form);
  if (!formData.get('file_path')?.name) {
    formData.delete('file_path');
  }

  try {
    if (editId) {
      formData.append('_method', 'PATCH');
      await apiFetch(`/media/${editId}`, {
        method: 'POST',
        body: formData,
      }, { authRequired: true });
    } else {
      await apiFetch('/media', {
        method: 'POST',
        body: formData,
      }, { authRequired: true });
    }

    window.location.href = 'index.html';
  } catch (err) {
    if (err.status === 422 && err.body?.errors) {
      Object.entries(err.body.errors).forEach(([field, msgs]) => {
        const el = document.querySelector(`#error-${field}`);
        if (el) el.textContent = msgs[0];
      });
    } else if (err.status === 403) {
      statusEl.textContent = 'Akses ditolak (403): hanya creator yang berhak.';
    } else {
      statusEl.textContent = `Gagal menyimpan: ${err.message}`;
    }
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Simpan';
  }
});

hydrateEditForm();
