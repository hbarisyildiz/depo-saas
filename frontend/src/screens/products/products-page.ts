import { ApiError } from '../../lib/api';
import { requireSession } from '../../lib/auth';
import { escapeHtml } from '../../lib/html';
import { initCustomerShell } from '../../shell/customer-shell';
import {
  createProduct,
  fetchProducts,
  mapProduct,
  updateProduct,
  type CreateProductBody,
  type PageInfo,
  type ProductRfidPolicy,
  type ProductRow,
  type ProductsFilters,
  type ProductStatus,
  type UpdateProductBody,
} from './products-api';
import { renderProductSide, renderProductsLayout, renderProductsRows } from './products-view';

interface ProductsState {
  items: ProductRow[];
  page: PageInfo;
  selectedId: string | null;
  mode: 'edit' | 'create';
  filters: ProductsFilters;
  isLoading: boolean;
  error: string;
  busy: boolean;
}

const state: ProductsState = {
  items: [],
  page: { limit: 100, offset: 0, hasMore: false, total: 0 },
  selectedId: null,
  mode: 'edit',
  filters: { search: '', status: 'active', limit: 100 },
  isLoading: false,
  error: '',
  busy: false,
};

let activeRequest: AbortController | null = null;
let searchDebounceTimer: number | undefined;

function byId<T extends HTMLElement>(id: string): T | null {
  return document.getElementById(id) as T | null;
}

function getSelectedProduct(): ProductRow | null {
  return state.items.find((item) => item.id === state.selectedId) ?? state.items[0] ?? null;
}

function ensureSelected(): void {
  if (!state.items.some((item) => item.id === state.selectedId)) {
    state.selectedId = state.items[0]?.id ?? null;
  }
}

function setStatusMessage(message: string, isError: boolean): void {
  const box = byId('products-status-msg');
  if (!box) return;
  box.textContent = message;
  box.style.color = isError ? '#a4433a' : '';
}

function refreshView(): void {
  ensureSelected();

  const meta = byId('products-total-meta');
  if (meta) {
    meta.textContent = state.isLoading
      ? 'Yukleniyor...'
      : state.error
        ? state.error
        : `${state.page.total} urun`;
  }

  const body = byId('products-body');
  if (body) {
    if (state.isLoading && !state.items.length) {
      body.innerHTML = '<tr><td colspan="4">Urunler yukleniyor...</td></tr>';
    } else if (state.error && !state.items.length) {
      body.innerHTML = `<tr><td colspan="4">${escapeHtml(state.error)}</td></tr>`;
    } else if (!state.items.length) {
      body.innerHTML = '<tr><td colspan="4">Filtrelerle eslesen urun bulunmadi.</td></tr>';
    } else {
      body.innerHTML = renderProductsRows(state.items, state.selectedId);
    }
  }

  const side = byId('products-side-card');
  if (side) {
    if (state.mode === 'create') {
      side.innerHTML = renderProductSide(null, 'create');
    } else {
      const product = getSelectedProduct();
      side.innerHTML = product
        ? renderProductSide(product, 'edit')
        : '<section class="detail-section detail-section--tight detail-section--first"><h3>Secili urun</h3><p>Urun bulunmuyor.</p></section>';
    }
  }
}

async function loadProducts(): Promise<void> {
  activeRequest?.abort();
  const request = new AbortController();
  activeRequest = request;

  state.isLoading = true;
  state.error = '';
  refreshView();

  try {
    const payload = await fetchProducts(state.filters, request.signal);
    if (activeRequest !== request) return;
    state.items = payload.items.map(mapProduct);
    state.page = payload.page;
    state.isLoading = false;
  } catch (error) {
    if (activeRequest !== request || (error instanceof DOMException && error.name === 'AbortError')) {
      return;
    }
    state.items = [];
    state.isLoading = false;
    state.error = error instanceof Error ? error.message : 'Urunler yuklenemedi.';
  } finally {
    if (activeRequest === request) {
      activeRequest = null;
      refreshView();
    }
  }
}

function readForm(): CreateProductBody {
  function value(id: string): string {
    const element = document.getElementById(id) as HTMLInputElement | HTMLSelectElement | null;
    return element ? element.value.trim() : '';
  }
  const rfidPolicy = (value('product-form-rfid') || 'optional') as ProductRfidPolicy;
  return {
    name: value('product-form-name'),
    productCode: value('product-form-code'),
    unit: value('product-form-unit'),
    rfidPolicy,
    barcode: value('product-form-barcode'),
    category: value('product-form-category'),
  };
}

function describeError(error: unknown): string {
  if (error instanceof ApiError && error.status === 403) {
    return 'Bu islem icin owner yetkisi gerekir.';
  }
  return error instanceof Error ? error.message : 'Islem basarisiz.';
}

async function saveProduct(): Promise<void> {
  if (state.busy) return;
  const form = readForm();

  if (!form.name || !form.productCode || !form.unit) {
    setStatusMessage('Urun adi, kodu ve birim zorunludur.', true);
    return;
  }

  const body: CreateProductBody = {
    name: form.name,
    productCode: form.productCode,
    unit: form.unit,
    rfidPolicy: form.rfidPolicy,
  };
  if (form.barcode) body.barcode = form.barcode;
  if (form.category) body.category = form.category;

  state.busy = true;
  try {
    if (state.mode === 'create') {
      const created = await createProduct(body);
      state.mode = 'edit';
      state.selectedId = created.id;
      await loadProducts();
      setStatusMessage('Urun karti olusturuldu.', false);
    } else {
      const product = getSelectedProduct();
      if (!product) return;
      await updateProduct(product.id, body);
      await loadProducts();
      setStatusMessage('Degisiklikler kaydedildi.', false);
    }
  } catch (error) {
    setStatusMessage(describeError(error), true);
  } finally {
    state.busy = false;
  }
}

async function toggleArchive(): Promise<void> {
  if (state.busy) return;
  const product = getSelectedProduct();
  if (!product) return;

  const nextStatus: ProductStatus = product.statusValue === 'archived' ? 'active' : 'archived';
  const body: UpdateProductBody = { status: nextStatus };

  state.busy = true;
  try {
    await updateProduct(product.id, body);
    await loadProducts();
    setStatusMessage(nextStatus === 'archived' ? 'Urun arsive alindi.' : 'Urun aktife alindi.', false);
  } catch (error) {
    setStatusMessage(describeError(error), true);
  } finally {
    state.busy = false;
  }
}

function bindEvents(): void {
  byId('products-body')?.addEventListener('click', (event) => {
    const row = (event.target as Element).closest('[data-product-id]');
    if (!row) return;
    state.selectedId = row.getAttribute('data-product-id');
    state.mode = 'edit';
    refreshView();
  });

  byId<HTMLInputElement>('products-search-input')?.addEventListener('input', (event) => {
    state.filters.search = (event.target as HTMLInputElement).value;
    window.clearTimeout(searchDebounceTimer);
    searchDebounceTimer = window.setTimeout(() => void loadProducts(), 250);
  });

  byId<HTMLSelectElement>('products-status-filter')?.addEventListener('change', (event) => {
    state.filters.status = (event.target as HTMLSelectElement)
      .value as ProductsState['filters']['status'];
    void loadProducts();
  });

  byId('products-new')?.addEventListener('click', () => {
    state.mode = 'create';
    refreshView();
    setStatusMessage('Yeni kart bilgilerini doldurup olusturun.', false);
  });

  byId('products-side-card')?.addEventListener('click', (event) => {
    const target = event.target as Element;
    if (target.closest('#product-save')) {
      void saveProduct();
    } else if (target.closest('#product-archive')) {
      void toggleArchive();
    }
  });
}

export function initProductsPage(): void {
  requireSession();
  initCustomerShell();

  const mount = document.getElementById('products-page');
  if (!mount) return;
  mount.innerHTML = renderProductsLayout();
  bindEvents();
  refreshView();
  void loadProducts();
}

initProductsPage();
