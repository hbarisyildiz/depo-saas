import { ApiError } from '../../lib/api';
import { requireSession } from '../../lib/auth';
import { initCustomerShell } from '../../shell/customer-shell';
import {
  buildEntryRow,
  buildEntrySide,
  createMovement,
  fetchProducts,
  mapProduct,
  type CreateMovementRequest,
  type EntryRow,
  type MovementType,
  type ProductOption,
} from './entry-exit-api';
import {
  renderEntryExitLayout,
  renderEntryRows,
  renderEntrySide,
  renderProductOptions,
} from './entry-exit-view';

interface EntryState {
  opType: MovementType;
  products: ProductOption[];
  rows: EntryRow[];
  submitting: boolean;
}

const state: EntryState = {
  opType: 'in',
  products: [],
  rows: [],
  submitting: false,
};

function byId<T extends HTMLElement>(id: string): T | null {
  return document.getElementById(id) as T | null;
}

function setStatus(message: string, isError: boolean): void {
  const box = byId('entry-status');
  if (!box) return;
  box.textContent = message;
  box.style.color = isError ? '#a4433a' : '';
}

function summaryCount(): string {
  return 'Bu oturumda ' + state.rows.length + ' islem';
}

function refreshView(): void {
  const body = byId('entry-rows-body');
  if (body) {
    body.innerHTML = state.rows.length
      ? renderEntryRows(state.rows)
      : '<tr><td colspan="4">Bu oturumda henuz islem yok.</td></tr>';
  }

  const side = byId('entry-side-card');
  if (side) side.innerHTML = renderEntrySide(buildEntrySide(state.rows, state.opType));

  const meta = byId('entry-summary-meta');
  if (meta) meta.textContent = summaryCount();
}

function syncProductCode(): void {
  const select = byId<HTMLSelectElement>('entry-product-select');
  const codeInput = byId<HTMLInputElement>('entry-product-code');
  if (!select || !codeInput) return;
  const product = state.products.find((item) => item.id === select.value);
  codeInput.value = product
    ? product.productCode + (product.barcode ? ' / ' + product.barcode : '')
    : '';
}

async function loadProducts(): Promise<void> {
  const select = byId<HTMLSelectElement>('entry-product-select');
  if (!select) return;

  try {
    const payload = await fetchProducts();
    state.products = payload.items.map(mapProduct);
    select.innerHTML = renderProductOptions(state.products);
    syncProductCode();
  } catch {
    select.innerHTML = '<option value="">Urunler yuklenemedi</option>';
    setStatus('Urun listesi alinamadi. API calisiyor mu?', true);
  }
}

async function submitMovement(): Promise<void> {
  if (state.submitting) return;

  const select = byId<HTMLSelectElement>('entry-product-select');
  const quantityInput = byId<HTMLInputElement>('entry-quantity');
  const areaSelect = byId<HTMLSelectElement>('entry-area');
  const noteInput = byId<HTMLInputElement>('entry-note');

  const productId = select ? select.value : '';
  const quantity = quantityInput ? parseInt(quantityInput.value, 10) : 0;

  if (!productId) {
    setStatus('Urun secmelisiniz.', true);
    return;
  }
  if (!Number.isInteger(quantity) || quantity < 1) {
    setStatus('Adet 1 veya daha buyuk bir tam sayi olmali.', true);
    return;
  }

  const body: CreateMovementRequest = {
    productId,
    type: state.opType,
    quantity,
  };
  const area = areaSelect ? areaSelect.value : '';
  if (area) body.locationLabel = area;
  const note = noteInput ? noteInput.value.trim() : '';
  if (note) body.note = note;

  state.submitting = true;
  setStatus('Kaydediliyor...', false);

  try {
    const response = await createMovement(body);
    const product = state.products.find((item) => item.id === productId);
    const productName = product ? product.name : productId;
    state.rows.unshift(buildEntryRow(response, state.opType, productName));
    setStatus(
      'Kaydedildi. ' + productName + ' guncel stok: ' + response.inventory.quantity,
      false,
    );
    refreshView();
  } catch (error) {
    if (error instanceof ApiError) {
      setStatus(error.message, true);
    } else {
      setStatus('Sunucuya ulasilamadi.', true);
    }
  } finally {
    state.submitting = false;
  }
}

function bindEvents(): void {
  const opRow = byId('entry-op-row');
  if (opRow) {
    opRow.addEventListener('click', (event) => {
      const button = (event.target as Element).closest<HTMLElement>('[data-op]');
      if (!button) return;
      state.opType = button.getAttribute('data-op') === 'out' ? 'out' : 'in';
      opRow.querySelectorAll('.segment').forEach((segment) => {
        segment.classList.toggle('is-active', segment === button);
      });
      refreshView();
    });
  }

  byId<HTMLSelectElement>('entry-product-select')?.addEventListener('change', syncProductCode);

  byId('entry-submit')?.addEventListener('click', () => {
    void submitMovement();
  });
}

export function initEntryExitPage(): void {
  requireSession();
  initCustomerShell();

  const mount = document.getElementById('entry-page');
  if (!mount) return;
  mount.innerHTML = renderEntryExitLayout();
  bindEvents();
  refreshView();
  void loadProducts();
}

initEntryExitPage();
