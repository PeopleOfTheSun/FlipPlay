import { apiFetch, getToken, getUserRole, renderNavigation } from './api.js';

renderNavigation();

const listEl = document.querySelector('#media-list');
const statusEl = document.querySelector('#status-message');
const paginationEl = document.querySelector('#pagination');

function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export async function loadMedia(page = 1) {
  statusEl.textContent = 'Memuat konten...';
  listEl.innerHTML = '';

  try {
    const res = await apiFetch(`/media?page=${page}`, {}, { authRequired: false });
    const items = Array.isArray(res?.data) ? res.data : (res || []);
    statusEl.textContent = items.length ? '' : 'Belum ada konten.';

    const isCreator = Boolean(getToken()) && ['creator', 'admin'].includes(getUserRole());

    listEl.innerHTML = items.map((item) => {
      const cover = item.file_url
        ? `<img src="${escapeHtml(item.file_url)}" alt="${escapeHtml(item.title)}" class="cover-img" />`
        : '<div class="cover-placeholder">No Cover</div>';

      const actions = isCreator
        ? `<div class="card-actions">
             <a href="creator-studio.html?edit=${item.id}">Edit</a>
             <button type="button" data-delete-id="${item.id}">Hapus</button>
           </div>`
        : '';

      return `
        <article class="card">
          ${cover}
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.type)} • ${escapeHtml(item.genre)} • ${escapeHtml(item.release_year)}</p>
          ${actions}
        </article>
      `;
    }).join('');

    renderPagination(res?.meta);
  } catch (err) {
    statusEl.textContent = `Gagal memuat konten: ${err.message}`;
  }
}

function renderPagination(meta) {
  paginationEl.innerHTML = '';
  if (!meta || meta.last_page <= 1) return;

  if (meta.current_page > 1) {
    const prev = document.createElement('button');
    prev.textContent = 'Sebelumnya';
    prev.onclick = () => loadMedia(meta.current_page - 1);
    paginationEl.appendChild(prev);
  }

  if (meta.current_page < meta.last_page) {
    const next = document.createElement('button');
    next.textContent = 'Berikutnya';
    next.onclick = () => loadMedia(meta.current_page + 1);
    paginationEl.appendChild(next);
  }
}

listEl.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-delete-id]');
  if (!btn) return;

  const id = btn.dataset.deleteId;
  if (!confirm('Yakin ingin menghapus konten ini?')) return;

  btn.disabled = true;
  try {
    await apiFetch(`/media/${id}`, { method: 'DELETE' }, { authRequired: true });
    await loadMedia();
  } catch (err) {
    if (err.status === 403) {
      alert('Akses ditolak: hanya creator yang dapat menghapus konten.');
    } else if (err.status === 404) {
      alert('Konten tidak ditemukan.');
      await loadMedia();
    } else {
      alert(`Gagal menghapus: ${err.message}`);
    }
  } finally {
    btn.disabled = false;
  }
});

loadMedia();
