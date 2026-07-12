window.DepoSaas = window.DepoSaas || {};

(function () {
  const renderEntryExitLayout = window.DepoSaas.renderEntryExitLayout;
  const renderEntryRows = window.DepoSaas.renderEntryRows;
  const renderEntrySide = window.DepoSaas.renderEntrySide;

  const state = {
    opType: 'in',
    products: [],
    rows: [],
    submitting: false,
  };

  function getToken() {
    const auth = window.DepoSaas.auth;
    return auth && auth.getToken ? auth.getToken() : null;
  }

  function apiBase() {
    return window.DepoSaas.apiConfig ? window.DepoSaas.apiConfig.baseUrl : '';
  }

  function setStatus(message, isError) {
    const box = document.getElementById('entry-status');
    if (!box) return;
    box.textContent = message || '';
    box.style.color = isError ? '#a4433a' : '';
  }

  function currentModel() {
    const totalQuantity = state.rows.reduce(function (sum, row) {
      return sum + row.rawQuantity;
    }, 0);
    return {
      summaryCount: 'Bu oturumda ' + state.rows.length + ' islem',
      rows: state.rows,
      side: {
        lineCount: String(state.rows.length),
        totalQuantity: String(totalQuantity),
        operationType: state.opType === 'in' ? 'Giris' : 'Cikis',
        note: getToken()
          ? 'Islemler dogrudan canli stok defterine yazilir.'
          : 'Oturum yok: kayit icin once giris yapin (login.html).',
      },
    };
  }

  function refreshView() {
    const body = document.getElementById('entry-rows-body');
    if (body) {
      body.innerHTML = state.rows.length
        ? renderEntryRows(state.rows)
        : '<tr><td colspan="4">Bu oturumda henuz islem yok.</td></tr>';
    }
    const side = document.getElementById('entry-side-card');
    if (side) side.innerHTML = renderEntrySide(currentModel());
    const meta = document.getElementById('entry-summary-meta');
    if (meta) meta.textContent = currentModel().summaryCount;
  }

  async function loadProducts() {
    const select = document.getElementById('entry-product-select');
    if (!select) return;
    const token = getToken();

    if (!token) {
      select.innerHTML = '<option value="">Giris yapilmadi</option>';
      setStatus('Kayit icin giris yapmalisiniz.', true);
      return;
    }

    try {
      const response = await fetch(apiBase() + '/products?limit=100', {
        headers: { Authorization: 'Bearer ' + token },
      });
      if (!response.ok) throw new Error(String(response.status));
      const payload = await response.json();
      state.products = payload.items || [];
      select.innerHTML = state.products
        .map(function (product) {
          return (
            '<option value="' + product.id + '">' +
            product.name + ' (' + product.productCode + ')' +
            '</option>'
          );
        })
        .join('');
      syncProductCode();
    } catch {
      select.innerHTML = '<option value="">Urunler yuklenemedi</option>';
      setStatus('Urun listesi alinamadi. API calisiyor mu?', true);
    }
  }

  function syncProductCode() {
    const select = document.getElementById('entry-product-select');
    const codeInput = document.getElementById('entry-product-code');
    if (!select || !codeInput) return;
    const product = state.products.find(function (item) {
      return item.id === select.value;
    });
    codeInput.value = product ? product.productCode + (product.barcode ? ' / ' + product.barcode : '') : '';
  }

  async function submitMovement() {
    if (state.submitting) return;
    const token = getToken();
    if (!token) {
      setStatus('Kayit icin giris yapmalisiniz.', true);
      return;
    }

    const select = document.getElementById('entry-product-select');
    const quantityInput = document.getElementById('entry-quantity');
    const areaSelect = document.getElementById('entry-area');
    const noteInput = document.getElementById('entry-note');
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

    const body = { productId: productId, type: state.opType, quantity: quantity };
    if (areaSelect && areaSelect.value) body.locationLabel = areaSelect.value;
    if (noteInput && noteInput.value.trim()) body.note = noteInput.value.trim();

    state.submitting = true;
    setStatus('Kaydediliyor...', false);

    try {
      const response = await fetch(apiBase() + '/movements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
        body: JSON.stringify(body),
      });
      const payload = await response.json();

      if (!response.ok) {
        const message = Array.isArray(payload.message) ? payload.message.join(' ') : payload.message;
        setStatus(message || 'Islem kaydedilemedi.', true);
        return;
      }

      const product = state.products.find(function (item) {
        return item.id === productId;
      });
      state.rows.unshift({
        id: payload.movement.id,
        product: product ? product.name : productId,
        quantity: (state.opType === 'in' ? '+' : '-') + quantity,
        rawQuantity: quantity,
        area: body.locationLabel || '-',
        type: state.opType === 'in' ? 'Giris' : 'Cikis',
      });
      setStatus(
        'Kaydedildi. ' + (product ? product.name : 'Urun') + ' guncel stok: ' + payload.inventory.quantity,
        false,
      );
      refreshView();
    } catch {
      setStatus('Sunucuya ulasilamadi.', true);
    } finally {
      state.submitting = false;
    }
  }

  function bindEvents() {
    const opRow = document.getElementById('entry-op-row');
    if (opRow) {
      opRow.addEventListener('click', function (event) {
        const button = event.target.closest('[data-op]');
        if (!button) return;
        state.opType = button.getAttribute('data-op');
        opRow.querySelectorAll('.segment').forEach(function (segment) {
          segment.classList.toggle('is-active', segment === button);
        });
        refreshView();
      });
    }

    const select = document.getElementById('entry-product-select');
    if (select) select.addEventListener('change', syncProductCode);

    const submit = document.getElementById('entry-submit');
    if (submit) {
      submit.addEventListener('click', function () {
        void submitMovement();
      });
    }
  }

  function initEntryExitPage() {
    const mount = document.getElementById('entry-page');
    if (!mount || !renderEntryExitLayout || !renderEntryRows || !renderEntrySide) return;

    mount.innerHTML = renderEntryExitLayout(currentModel());
    bindEvents();
    refreshView();
    void loadProducts();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initEntryExitPage, { once: true });
  } else {
    initEntryExitPage();
  }
})();
