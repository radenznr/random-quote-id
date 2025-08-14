
const $ = (sel) => document.querySelector(sel);
const listEl = $('#list');
const emptyEl = $('#empty');
const statusEl = $('#status');
const generateBtn = $('#generateBtn');

const favKey = 'kutipin:favorites';
const favorites = new Set(JSON.parse(localStorage.getItem(favKey) || '[]'));

let inflight; // AbortController untuk request berjalan

function renderQuotes(quotes = []) {
  listEl.innerHTML = '';
  if (!quotes.length) {
    emptyEl.style.display = 'block';
    return;
  }
  emptyEl.style.display = 'none';

  quotes.forEach((q, idx) => {
    const id = `${q.text}-${idx}`;
    const isFav = favorites.has(q.text);

    const item = document.createElement('div');
    item.className = 'quote';
    item.innerHTML = `
      <div class="quote-text">“${q.text}”</div>
      <div class="quote-actions">
        <button class="icon-btn" data-copy="${id}" title="Salin">📋</button>
        <button class="icon-btn" data-fav="${id}" title="Favorit">${isFav ? '★' : '☆'}</button>
      </div>
      <div class="badge">${(q.tags || []).slice(0,3).join(' · ')}</div>
    `;

    item.querySelector(`[data-copy="${id}"]`).addEventListener('click', async () => {
      await navigator.clipboard.writeText(q.text);
      toast('Disalin ke clipboard.');
    });

    item.querySelector(`[data-fav="${id}"]`).addEventListener('click', (e) => {
      if (favorites.has(q.text)) {
        favorites.delete(q.text);
        e.currentTarget.textContent = '☆';
        toast('Dihapus dari favorit.');
      } else {
        favorites.add(q.text);
        e.currentTarget.textContent = '★';
        toast('Ditambahkan ke favorit.');
      }
      localStorage.setItem(favKey, JSON.stringify([...favorites]));
    });

    listEl.appendChild(item);
  });
}

function toast(msg) {
  statusEl.textContent = msg;
  setTimeout(() => (statusEl.textContent = ''), 2000);
}

$('#controls').addEventListener('submit', async (e) => {
  e.preventDefault();
  const topic = $('#topic').value.trim();
  const tone = $('#tone').value;
  const length = $('#length').value;
  const count = Number($('#count').value) || 5;

  // Batalkan request sebelumnya jika ada
  if (inflight) inflight.abort();
  inflight = new AbortController();

  renderQuotes([]);
  emptyEl.style.display = 'block';
  emptyEl.textContent = '⏳ Menghasilkan kutipan...';
  statusEl.textContent = '';
  generateBtn.disabled = true;

  try {
    const resp = await fetch('/api/quotes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic, tone, length, count }),
      signal: inflight.signal
    });

    if (!resp.ok) {
      const err = await resp.json().catch(() => ({}));
      throw new Error(err.error || `HTTP ${resp.status}`);
    }

    const data = await resp.json();
    renderQuotes(data.quotes || []);
    if ((data.quotes || []).length) {
      toast(`Berhasil: ${data.quotes.length} kutipan`);
    } else {
      emptyEl.textContent = 'Tidak ada hasil. Coba ubah parameter.';
    }
  } catch (err) {
    if (err.name === 'AbortError') return;
    console.error(err);
    emptyEl.textContent = '❌ Gagal menghasilkan kutipan. Coba lagi.';
  } finally {
    generateBtn.disabled = false;
  }
});

document.getElementById('exportBtn').addEventListener('click', () => {
  const arr = [...favorites];
  if (!arr.length) {
    toast('Belum ada favorit.');
    return;
  }
  const blob = new Blob([arr.map((t) => `• ${t}`).join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'kutipin-favorit.txt';
  a.click();
  URL.revokeObjectURL(url);
});
