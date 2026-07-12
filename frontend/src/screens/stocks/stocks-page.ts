import { requireSession } from '../../lib/auth';
import { initCustomerShell } from '../../shell/customer-shell';
import {
  fetchStockSummary,
  mapStockSummaryRow,
  type PageInfo,
  type StockRow,
  type StockSummaryFilters,
} from './stock-summary-api';
import { renderStocksLayout, renderStockSide, renderStocksRows } from './stocks-view';

interface StocksState {
  items: StockRow[];
  page: PageInfo;
  selectedId: string | null;
  isLoading: boolean;
  error: string;
  filters: StockSummaryFilters;
}

const state: StocksState = {
  items: [],
  page: { limit: 20, offset: 0, hasMore: false, total: 0 },
  selectedId: null,
  isLoading: false,
  error: '',
  filters: { search: '', status: 'all', location: 'all', rfid: 'all', limit: 20, offset: 0 },
};

let activeRequest: AbortController | null = null;
let filterDebounceTimer: number | undefined;

function byId<T extends HTMLElement>(id: string): T | null {
  return document.getElementById(id) as T | null;
}

function getSelectedStock(): StockRow | null {
  return state.items.find((item) => item.productId === state.selectedId) ?? state.items[0] ?? null;
}

function ensureSelected(): void {
  if (!state.items.some((item) => item.productId === state.selectedId)) {
    state.selectedId = state.items[0]?.productId ?? null;
  }
}

function refreshLocationOptions(): void {
  const select = byId<HTMLSelectElement>('stocks-location-filter');
  if (!select) return;
  const current = state.filters.location;
  const labels = new Set<string>();
  for (const item of state.items) {
    if (item.areaLabel && item.areaLabel !== '-') labels.add(item.areaLabel);
  }
  // Secili deger listede kalmali; alan listesi canli veriden turetilir.
  if (current !== 'all') labels.add(current);
  select.innerHTML =
    '<option value="all">Tum alanlar</option>' +
    [...labels]
      .map((label) => `<option value="${label.replace(/"/g, '&quot;')}">${label}</option>`)
      .join('');
  select.value = current;
}

function renderPage(): void {
  ensureSelected();

  const meta = byId('stocks-total-meta');
  if (meta) {
    meta.textContent = state.isLoading
      ? 'Yukleniyor...'
      : state.error
        ? state.error
        : `${state.page.total} urun ozet satiri`;
  }

  const body = byId('stocks-body');
  if (body) {
    if (state.isLoading) {
      body.innerHTML = '<tr><td colspan="6">Stok ozeti yukleniyor...</td></tr>';
    } else if (!state.items.length) {
      body.innerHTML = '<tr><td colspan="6">Filtrelerle eslesen stok bulunmadi.</td></tr>';
    } else {
      body.innerHTML = renderStocksRows(state.items, state.selectedId);
    }
  }

  const side = byId('stock-side-card');
  if (side) {
    const selected = getSelectedStock();
    side.innerHTML = selected
      ? renderStockSide(selected)
      : '<section class="detail-section detail-section--tight detail-section--first"><h3>Secili stok</h3><p>Secili satir bulunmuyor.</p></section>';
  }

  refreshLocationOptions();
}

async function loadStockSummary(): Promise<void> {
  activeRequest?.abort();
  const request = new AbortController();
  activeRequest = request;

  state.isLoading = true;
  state.error = '';
  renderPage();

  try {
    const payload = await fetchStockSummary(state.filters, request.signal);
    if (activeRequest !== request) return;
    state.items = payload.items.map(mapStockSummaryRow);
    state.page = payload.page;
    state.isLoading = false;
  } catch (error) {
    if (activeRequest !== request || (error instanceof DOMException && error.name === 'AbortError')) {
      return;
    }
    state.items = [];
    state.isLoading = false;
    state.error = error instanceof Error ? error.message : 'Stok ozeti alinamadi.';
  } finally {
    if (activeRequest === request) {
      activeRequest = null;
      renderPage();
    }
  }
}

function scheduleLoad(immediate = false): void {
  window.clearTimeout(filterDebounceTimer);
  if (immediate) {
    void loadStockSummary();
  } else {
    filterDebounceTimer = window.setTimeout(() => void loadStockSummary(), 250);
  }
}

function bindEvents(): void {
  byId('stocks-body')?.addEventListener('click', (event) => {
    const row = (event.target as Element).closest('[data-stock-id]');
    if (!row) return;
    state.selectedId = row.getAttribute('data-stock-id');
    renderPage();
  });

  byId<HTMLInputElement>('stocks-search-input')?.addEventListener('input', (event) => {
    state.filters.search = (event.target as HTMLInputElement).value;
    state.filters.offset = 0;
    scheduleLoad();
  });

  byId<HTMLSelectElement>('stocks-status-filter')?.addEventListener('change', (event) => {
    state.filters.status = (event.target as HTMLSelectElement).value as StocksState['filters']['status'];
    state.filters.offset = 0;
    scheduleLoad(true);
  });

  byId<HTMLSelectElement>('stocks-location-filter')?.addEventListener('change', (event) => {
    state.filters.location = (event.target as HTMLSelectElement).value || 'all';
    state.filters.offset = 0;
    scheduleLoad(true);
  });

  byId<HTMLSelectElement>('stocks-rfid-filter')?.addEventListener('change', (event) => {
    state.filters.rfid = (event.target as HTMLSelectElement).value as StocksState['filters']['rfid'];
    state.filters.offset = 0;
    scheduleLoad(true);
  });
}

export function initStocksPage(): void {
  requireSession();
  initCustomerShell();

  const mount = document.getElementById('stocks-page');
  if (!mount) return;
  mount.innerHTML = renderStocksLayout();
  bindEvents();
  renderPage();
  void loadStockSummary();
}

initStocksPage();
