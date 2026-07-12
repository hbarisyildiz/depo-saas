import { requireSession } from '../../lib/auth';
import { initCustomerShell } from '../../shell/customer-shell';
import {
  renderFinderLayout,
  renderFinderRows,
  renderFinderSide,
  type FinderRecord,
} from './finder-view';

interface FinderState {
  records: FinderRecord[];
  selectedId: string | null;
}

// Son gorulme izleri Faz 3 RFID dilimiyle gelecek; su an canli veri yok.
// Canli ekranlarin yaninda sahte iz gostermek yerine durust bos durum gosterilir.
const state: FinderState = {
  records: [],
  selectedId: null,
};

function byId<T extends HTMLElement>(id: string): T | null {
  return document.getElementById(id) as T | null;
}

function getSelectedRecord(): FinderRecord | null {
  return state.records.find((item) => item.id === state.selectedId) ?? state.records[0] ?? null;
}

function updateFinderRows(): void {
  const body = byId('finder-body-rows');
  if (!body) return;
  if (!state.records.length) {
    body.innerHTML =
      '<tr><td colspan="4">Son gorulme izleri RFID katmaniyla birlikte gelecek. ' +
      'Cihazlar devreye alininca urunlerin son iz kayitlari burada listelenecek.</td></tr>';
    return;
  }
  body.innerHTML = renderFinderRows(state.records, state.selectedId);
}

function updateFinderSide(): void {
  const side = byId('finder-side-card');
  if (!side) return;
  const record = getSelectedRecord();
  side.innerHTML = record
    ? renderFinderSide(record)
    : '<section class="detail-section detail-section--tight detail-section--first"><h3>Secili kayit</h3><p>Son gorulme takibi RFID katmaniyla aktiflesecek.</p></section>';
}

function bindEvents(): void {
  byId('finder-body-rows')?.addEventListener('click', (event) => {
    const row = (event.target as Element).closest('[data-finder-id]');
    if (!row) return;
    state.selectedId = row.getAttribute('data-finder-id');
    updateFinderRows();
    updateFinderSide();
  });
}

export function initFinderPage(): void {
  requireSession();
  initCustomerShell();

  const mount = document.getElementById('finder-page');
  if (!mount) return;
  mount.innerHTML = renderFinderLayout();
  bindEvents();
  updateFinderRows();
  updateFinderSide();
}

initFinderPage();
