import { requireSession } from '../../lib/auth';
import { initCustomerShell } from '../../shell/customer-shell';
import {
  buildCountMetrics,
  cancelCountSession,
  completeCountSession,
  fetchCountDetail,
  fetchCountProducts,
  mapCountEntryRow,
  mapProductOption,
  startCountSession,
  upsertCountEntry,
  type CountDetailResponse,
  type CountSessionResponse,
  type ProductOption,
} from './quick-count-api';
import {
  renderProductOptions,
  renderQuickCountLayout,
  renderQuickCountMetrics,
  renderQuickCountRows,
} from './quick-count-view';

interface QuickCountState {
  session: CountSessionResponse | null;
  products: ProductOption[];
  detail: CountDetailResponse | null;
  busy: boolean;
}

const state: QuickCountState = {
  session: null,
  products: [],
  detail: null,
  busy: false,
};

function byId<T extends HTMLElement>(id: string): T | null {
  return document.getElementById(id) as T | null;
}

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

function setStatus(message: string, isError = false): void {
  const box = byId('count-status');
  if (!box) return;
  box.textContent = message || '';
  box.style.color = isError ? '#a4433a' : '';
}

function refreshView(): void {
  const label = byId('count-session-label');
  if (label) {
    label.textContent = state.session
      ? 'Oturum acik' +
        (state.session.locationLabel ? ' - ' + state.session.locationLabel : '')
      : 'Oturum yok';
  }

  const summary = state.detail ? state.detail.summary : null;
  const metricsBox = byId('count-metrics');
  if (metricsBox) {
    metricsBox.innerHTML = renderQuickCountMetrics(buildCountMetrics(summary));
  }

  const rows = (state.detail ? state.detail.entries : []).map(mapCountEntryRow);
  const body = byId('count-rows-body');
  if (body) {
    body.innerHTML = rows.length
      ? renderQuickCountRows(rows)
      : '<tr><td colspan="4">Henuz sayim girisi yok.</td></tr>';
  }
}

async function reloadDetail(): Promise<void> {
  const session = state.session;
  if (!session) return;
  state.detail = await fetchCountDetail(session.id);
  refreshView();
}

async function loadProducts(): Promise<void> {
  const select = byId<HTMLSelectElement>('count-product-select');
  if (!select) return;
  const payload = await fetchCountProducts();
  state.products = payload.items.map(mapProductOption);
  select.innerHTML = renderProductOptions(state.products);
}

async function startSession(): Promise<void> {
  if (state.busy) return;
  state.busy = true;
  try {
    const area = byId<HTMLSelectElement>('count-area');
    const body = area && area.value ? { locationLabel: area.value } : {};
    state.session = await startCountSession(body);
    state.detail = null;
    setStatus('Sayim oturumu acildi. Urun secip sayilan adedi kaydedin.', false);
    await loadProducts();
    refreshView();
  } catch (error) {
    setStatus(errorMessage(error, 'Sayim oturumu acilamadi.'), true);
  } finally {
    state.busy = false;
  }
}

async function submitEntry(): Promise<void> {
  if (state.busy) return;
  const session = state.session;
  if (!session) {
    setStatus('Once sayimi baslatin.', true);
    return;
  }

  const select = byId<HTMLSelectElement>('count-product-select');
  const quantityInput = byId<HTMLInputElement>('count-quantity');
  const productId = select ? select.value : '';
  const counted = quantityInput ? Number.parseInt(quantityInput.value, 10) : NaN;

  if (!productId) {
    setStatus('Urun secmelisiniz.', true);
    return;
  }
  if (!Number.isInteger(counted) || counted < 0) {
    setStatus('Sayilan adet 0 veya pozitif tam sayi olmali.', true);
    return;
  }

  state.busy = true;
  try {
    await upsertCountEntry(session.id, {
      productId,
      countedQuantity: counted,
    });
    setStatus('Sayim kaydedildi.', false);
    await reloadDetail();
  } catch (error) {
    setStatus(errorMessage(error, 'Sayim kaydedilemedi.'), true);
  } finally {
    state.busy = false;
  }
}

async function completeSession(): Promise<void> {
  const session = state.session;
  if (state.busy || !session) {
    if (!session) setStatus('Acik oturum yok.', true);
    return;
  }
  state.busy = true;
  try {
    const result = await completeCountSession(session.id);
    const adjusted = result.applied.filter((item) => item.delta !== 0).length;
    setStatus(
      'Sayim tamamlandi: ' +
        result.applied.length +
        ' urun sayildi, ' +
        adjusted +
        ' stok duzeltmesi uygulandi.',
      false,
    );
    state.session = null;
    refreshView();
    const label = byId('count-session-label');
    if (label) label.textContent = 'Oturum tamamlandi';
  } catch (error) {
    setStatus(errorMessage(error, 'Sayim tamamlanamadi.'), true);
  } finally {
    state.busy = false;
  }
}

async function cancelSession(): Promise<void> {
  const session = state.session;
  if (state.busy || !session) {
    if (!session) setStatus('Acik oturum yok.', true);
    return;
  }
  state.busy = true;
  try {
    await cancelCountSession(session.id);
    state.session = null;
    state.detail = null;
    setStatus('Sayim iptal edildi; hicbir duzeltme uygulanmadi.', false);
    refreshView();
  } catch (error) {
    setStatus(errorMessage(error, 'Sayim iptal edilemedi.'), true);
  } finally {
    state.busy = false;
  }
}

function bindEvents(): void {
  byId('count-start')?.addEventListener('click', () => void startSession());
  byId('count-entry-submit')?.addEventListener('click', () => void submitEntry());
  byId('count-complete')?.addEventListener('click', () => void completeSession());
  byId('count-cancel')?.addEventListener('click', () => void cancelSession());
}

export function initQuickCountPage(): void {
  requireSession();
  initCustomerShell();

  const mount = document.getElementById('quick-count-page');
  if (!mount) return;
  mount.innerHTML = renderQuickCountLayout(buildCountMetrics(null));
  bindEvents();
  refreshView();
}

initQuickCountPage();
