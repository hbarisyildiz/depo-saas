import { ApiError } from '../../lib/api';
import { requireSession } from '../../lib/auth';
import { initCustomerShell } from '../../shell/customer-shell';
import {
  fetchStockTraceDetail,
  mapDetailToTraceModel,
  type TraceModel,
} from './stock-trace-api';
import { renderStockTraceEmptyState, renderStockTraceLayout } from './stock-trace-view';

interface TraceState {
  model: TraceModel | null;
  isLoading: boolean;
  emptyMessage: string;
}

const state: TraceState = { model: null, isLoading: false, emptyMessage: '' };

function getMount(): HTMLElement | null {
  return document.getElementById('stock-trace-page');
}

function getRequestedProductId(): string {
  return new URLSearchParams(window.location.search).get('productId') ?? '';
}

function renderPage(): void {
  const mount = getMount();
  if (!mount) return;

  if (state.isLoading) {
    mount.innerHTML = renderStockTraceEmptyState('Stok detayi yukleniyor...');
    return;
  }
  if (state.model) {
    mount.innerHTML = renderStockTraceLayout(state.model);
    return;
  }
  mount.innerHTML = renderStockTraceEmptyState(state.emptyMessage);
}

async function loadDetail(productId: string): Promise<void> {
  state.isLoading = true;
  state.model = null;
  state.emptyMessage = '';
  renderPage();

  try {
    const detail = await fetchStockTraceDetail(productId);
    state.model = mapDetailToTraceModel(detail);
  } catch (error) {
    state.model = null;
    // Bilinmeyen / baska tenant'in urunu (404) -> durust bos-state; Stoklara don.
    state.emptyMessage =
      error instanceof ApiError && error.status === 404
        ? 'Bu urun icin stok ozeti kaydi bulunamadi.'
        : error instanceof Error
          ? error.message
          : 'Stok detayi alinamadi.';
  } finally {
    state.isLoading = false;
    renderPage();
  }
}

export function initStockTracePage(): void {
  requireSession();
  initCustomerShell();

  const mount = getMount();
  if (!mount) return;

  const productId = getRequestedProductId();
  if (!productId) {
    // Yeni arayuzde statik fallback yok: urun secilmeden ozet gosterilmez.
    state.emptyMessage = 'Once Stoklar ekranindan bir urun secin.';
    renderPage();
    return;
  }

  void loadDetail(productId);
}

initStockTracePage();
