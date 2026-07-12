window.DepoSaas = window.DepoSaas || {};

(function () {
  const renderProductsLayout = window.DepoSaas.renderProductsLayout;
  const renderProductsRows = window.DepoSaas.renderProductsRows;
  const renderProductSide = window.DepoSaas.renderProductSide;
  const staticProducts = window.DepoSaas.products || [];

  const RFID_LABELS = { none: 'Yok', optional: 'Opsiyonel', required: 'Zorunlu' };

  const state = {
    items: [],
    selectedId: null,
    mode: 'edit', // 'edit' | 'create'
    filters: { search: '', status: 'active' },
    busy: false,
    live: false,
  };
  let debounceTimer = null;

  function getToken() {
    const auth = window.DepoSaas.auth;
    return auth && auth.getToken ? auth.getToken() : null;
  }

  function apiBase() {
    return window.DepoSaas.apiConfig ? window.DepoSaas.apiConfig.baseUrl : '';
  }

  async function api(method, path, body) {
    const response = await fetch(apiBase() + path, {
      method: method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + getToken(),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const payload = await response.json().catch(function () {
      return {};
    });
    if (!response.ok) {
      const message = Array.isArray(payload.message) ? payload.message.join(' ') : payload.message;
      const error = new Error(message || 'Istek basarisiz (' + response.status + ').');
      error.status = response.status;
      throw error;
    }
    return payload;
  }

  function mapProduct(row) {
    return {
      id: row.id,
      name: row.name,
      code: row.productCode,
      barcode: row.barcode,
      category: row.category,
      unit: row.unit,
      rfidPolicy: RFID_LABELS[row.rfidPolicy] || row.rfidPolicy,
      rfidPolicyValue: row.rfidPolicy,
      status: row.status === 'active' ? 'Aktif' : 'Arsiv',
      statusValue: row.status,
      statusTone: row.status === 'active' ? 'ok' : 'soft',
    };
  }

  function getSelectedProduct() {
    return state.items.find(function (item) {
      return item.id === state.selectedId;
    }) || state.items[0] || null;
  }

  function setStatusMessage(message, isError) {
    const box = document.getElementById('products-status-msg');
    if (!box) return;
    box.textContent = message || '';
    box.style.color = isError ? '#a4433a' : '';
  }

  function refreshView() {
    const meta = document.getElementById('products-total-meta');
    if (meta) {
      meta.textContent = state.live
        ? state.items.length + ' urun'
        : state.items.length + ' urun (demo veri)';
    }

    const body = document.getElementById('products-body');
    if (body) {
      body.innerHTML = state.items.length
        ? renderProductsRows(state.items, state.selectedId)
        : '<tr><td colspan="4">Filtrelerle eslesen urun bulunmadi.</td></tr>';
    }

    const side = document.getElementById('products-side-card');
    if (!side) return;
    if (state.mode === 'create') {
      side.innerHTML = renderProductSide(null, { mode: 'create' });
    } else {
      const product = getSelectedProduct();
      side.innerHTML = product
        ? renderProductSide(product)
        : '<section class="detail-section detail-section--tight detail-section--first"><h3>Secili urun</h3><p>Urun bulunmuyor.</p></section>';
    }
    bindSideEvents();
  }

  async function loadProducts() {
    if (!getToken()) {
      state.items = staticProducts.slice();
      state.live = false;
      if (!state.selectedId && state.items[0]) state.selectedId = state.items[0].id;
      refreshView();
      setStatusMessage('Duzenleme icin giris yapmalisiniz (login.html).', true);
      return;
    }

    try {
      const params = new URLSearchParams();
      if (state.filters.search) params.set('search', state.filters.search);
      params.set('status', state.filters.status);
      params.set('limit', '100');
      const payload = await api('GET', '/products?' + params.toString());
      state.items = (payload.items || []).map(mapProduct);
      state.live = true;
      if (!state.items.some(function (item) { return item.id === state.selectedId; })) {
        state.selectedId = state.items[0] ? state.items[0].id : null;
      }
      refreshView();
    } catch (error) {
      state.items = staticProducts.slice();
      state.live = false;
      refreshView();
      setStatusMessage('Urunler yuklenemedi: ' + error.message, true);
    }
  }

  function readForm() {
    function value(id) {
      const element = document.getElementById(id);
      return element ? element.value.trim() : '';
    }
    return {
      name: value('product-form-name'),
      productCode: value('product-form-code'),
      barcode: value('product-form-barcode'),
      category: value('product-form-category'),
      unit: value('product-form-unit'),
      rfidPolicy: value('product-form-rfid') || 'optional',
    };
  }

  async function saveProduct() {
    if (state.busy) return;
    const form = readForm();

    if (!form.name || !form.productCode || !form.unit) {
      setStatusMessage('Urun adi, kodu ve birim zorunludur.', true);
      return;
    }

    const body = {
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
        const created = await api('POST', '/products', body);
        state.mode = 'edit';
        state.selectedId = created.id;
        setStatusMessage('Urun karti olusturuldu.', false);
      } else {
        const product = getSelectedProduct();
        if (!product) return;
        await api('PATCH', '/products/' + product.id, body);
        setStatusMessage('Degisiklikler kaydedildi.', false);
      }
      await loadProducts();
    } catch (error) {
      setStatusMessage(
        error.status === 403 ? 'Bu islem icin owner yetkisi gerekir.' : error.message,
        true,
      );
    } finally {
      state.busy = false;
    }
  }

  async function toggleArchive() {
    if (state.busy) return;
    const product = getSelectedProduct();
    if (!product) return;

    state.busy = true;
    try {
      const nextStatus = product.statusValue === 'archived' ? 'active' : 'archived';
      await api('PATCH', '/products/' + product.id, { status: nextStatus });
      setStatusMessage(nextStatus === 'archived' ? 'Urun arsive alindi.' : 'Urun aktife alindi.', false);
      await loadProducts();
    } catch (error) {
      setStatusMessage(
        error.status === 403 ? 'Bu islem icin owner yetkisi gerekir.' : error.message,
        true,
      );
    } finally {
      state.busy = false;
    }
  }

  function bindSideEvents() {
    const save = document.getElementById('product-save');
    if (save && save.dataset.bound !== 'true') {
      save.addEventListener('click', function () {
        void saveProduct();
      });
      save.dataset.bound = 'true';
    }

    const archive = document.getElementById('product-archive');
    if (archive && archive.dataset.bound !== 'true') {
      archive.addEventListener('click', function () {
        void toggleArchive();
      });
      archive.dataset.bound = 'true';
    }
  }

  function bindEvents() {
    const body = document.getElementById('products-body');
    if (body) {
      body.addEventListener('click', function (event) {
        const row = event.target.closest('[data-product-id]');
        if (!row) return;
        state.selectedId = row.getAttribute('data-product-id');
        state.mode = 'edit';
        refreshView();
      });
    }

    const search = document.getElementById('products-search-input');
    if (search) {
      search.addEventListener('input', function (event) {
        state.filters.search = event.target.value;
        window.clearTimeout(debounceTimer);
        debounceTimer = window.setTimeout(loadProducts, 250);
      });
    }

    const statusFilter = document.getElementById('products-status-filter');
    if (statusFilter) {
      statusFilter.addEventListener('change', function (event) {
        state.filters.status = event.target.value || 'active';
        void loadProducts();
      });
    }

    const newButton = document.getElementById('products-new');
    if (newButton) {
      newButton.addEventListener('click', function () {
        state.mode = 'create';
        refreshView();
        setStatusMessage('Yeni kart bilgilerini doldurup olusturun.', false);
      });
    }
  }

  function initProductsPage() {
    const mount = document.getElementById('products-page');
    if (!mount || !renderProductsLayout || !renderProductsRows || !renderProductSide) return;

    mount.innerHTML = renderProductsLayout();
    bindEvents();
    void loadProducts();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initProductsPage, { once: true });
  } else {
    initProductsPage();
  }
})();
