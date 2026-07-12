window.DepoSaas = window.DepoSaas || {};

(function () {
  const renderQuickCountPage = window.DepoSaas.renderQuickCountPage;
  const renderQuickCountMetrics = window.DepoSaas.renderQuickCountMetrics;
  const renderQuickCountRows = window.DepoSaas.renderQuickCountRows;

  const STATUS_LABELS = {
    matched: { status: 'Eslesti', tone: 'ok' },
    missing: { status: 'Eksik', tone: 'warn' },
    unexpected: { status: 'Beklenmeyen', tone: 'soft' },
  };

  const state = {
    session: null,
    products: [],
    detail: null,
    busy: false,
  };

  const emptyModel = {
    sessionLabel: 'Oturum yok',
    metrics: [
      { label: 'Sayilan', value: '0' },
      { label: 'Eslesen', value: '0' },
      { label: 'Eksik', value: '0' },
      { label: 'Beklenmeyen', value: '0' },
    ],
    rows: [],
    side: {
      bullets: [
        'Eldeki stok sistemle uyumlu mu',
        'Eksik gorunen urunler hangileri',
        'Beklenmeyen urun var mi',
      ],
      note: 'Sayim tamamlaninca farklar hareket defterine sayim duzeltmesi olarak yazilir.',
    },
  };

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
      throw new Error(message || 'Istek basarisiz (' + response.status + ').');
    }
    return payload;
  }

  function setStatus(message, isError) {
    const box = document.getElementById('count-status');
    if (!box) return;
    box.textContent = message || '';
    box.style.color = isError ? '#a4433a' : '';
  }

  function refreshView() {
    const label = document.getElementById('count-session-label');
    if (label) {
      label.textContent = state.session
        ? 'Oturum acik' + (state.session.locationLabel ? ' - ' + state.session.locationLabel : '')
        : 'Oturum yok';
    }

    const summary = state.detail ? state.detail.summary : null;
    const metrics = [
      { label: 'Sayilan', value: String(summary ? summary.counted : 0) },
      { label: 'Eslesen', value: String(summary ? summary.matched : 0) },
      { label: 'Eksik', value: String(summary ? summary.missing : 0) },
      { label: 'Beklenmeyen', value: String(summary ? summary.unexpected : 0) },
    ];
    const metricsBox = document.getElementById('count-metrics');
    if (metricsBox) metricsBox.innerHTML = renderQuickCountMetrics(metrics);

    const rows = (state.detail ? state.detail.entries : []).map(function (entry) {
      const labels = STATUS_LABELS[entry.status] || STATUS_LABELS.matched;
      return {
        status: labels.status,
        tone: labels.tone,
        product: entry.productName,
        quantity: String(entry.countedQuantity),
        note:
          'Sistemde ' + entry.currentQuantity +
          (entry.delta === 0 ? ', uyumlu' : ', fark ' + (entry.delta > 0 ? '+' : '') + entry.delta),
      };
    });
    const body = document.getElementById('count-rows-body');
    if (body) {
      body.innerHTML = rows.length
        ? renderQuickCountRows(rows)
        : '<tr><td colspan="4">Henuz sayim girisi yok.</td></tr>';
    }
  }

  async function reloadDetail() {
    if (!state.session) return;
    state.detail = await api('GET', '/count-sessions/' + state.session.id);
    refreshView();
  }

  async function loadProducts() {
    const select = document.getElementById('count-product-select');
    if (!select) return;
    const payload = await api('GET', '/products?limit=100');
    state.products = payload.items || [];
    select.innerHTML = state.products
      .map(function (product) {
        return '<option value="' + product.id + '">' + product.name + ' (' + product.productCode + ')</option>';
      })
      .join('');
  }

  async function startSession() {
    if (state.busy) return;
    state.busy = true;
    try {
      const area = document.getElementById('count-area');
      const body = area && area.value ? { locationLabel: area.value } : {};
      state.session = await api('POST', '/count-sessions', body);
      state.detail = null;
      setStatus('Sayim oturumu acildi. Urun secip sayilan adedi kaydedin.', false);
      await loadProducts();
      refreshView();
    } catch (error) {
      setStatus(error.message, true);
    } finally {
      state.busy = false;
    }
  }

  async function submitEntry() {
    if (state.busy) return;
    if (!state.session) {
      setStatus('Once sayimi baslatin.', true);
      return;
    }
    const select = document.getElementById('count-product-select');
    const quantityInput = document.getElementById('count-quantity');
    const productId = select ? select.value : '';
    const counted = quantityInput ? parseInt(quantityInput.value, 10) : NaN;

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
      await api('PUT', '/count-sessions/' + state.session.id + '/entries', {
        productId: productId,
        countedQuantity: counted,
      });
      setStatus('Sayim kaydedildi.', false);
      await reloadDetail();
    } catch (error) {
      setStatus(error.message, true);
    } finally {
      state.busy = false;
    }
  }

  async function completeSession() {
    if (state.busy || !state.session) {
      if (!state.session) setStatus('Acik oturum yok.', true);
      return;
    }
    state.busy = true;
    try {
      const result = await api('POST', '/count-sessions/' + state.session.id + '/complete');
      const adjusted = result.applied.filter(function (item) {
        return item.delta !== 0;
      }).length;
      setStatus(
        'Sayim tamamlandi: ' + result.applied.length + ' urun sayildi, ' + adjusted + ' stok duzeltmesi uygulandi.',
        false,
      );
      state.session = null;
      refreshView();
      const label = document.getElementById('count-session-label');
      if (label) label.textContent = 'Oturum tamamlandi';
    } catch (error) {
      setStatus(error.message, true);
    } finally {
      state.busy = false;
    }
  }

  async function cancelSession() {
    if (state.busy || !state.session) {
      if (!state.session) setStatus('Acik oturum yok.', true);
      return;
    }
    state.busy = true;
    try {
      await api('POST', '/count-sessions/' + state.session.id + '/cancel');
      state.session = null;
      state.detail = null;
      setStatus('Sayim iptal edildi; hicbir duzeltme uygulanmadi.', false);
      refreshView();
    } catch (error) {
      setStatus(error.message, true);
    } finally {
      state.busy = false;
    }
  }

  function bindEvents() {
    const bindings = [
      ['count-start', startSession],
      ['count-entry-submit', submitEntry],
      ['count-complete', completeSession],
      ['count-cancel', cancelSession],
    ];
    bindings.forEach(function (binding) {
      const element = document.getElementById(binding[0]);
      if (element) {
        element.addEventListener('click', function () {
          void binding[1]();
        });
      }
    });
  }

  function initQuickCountPage() {
    const mount = document.getElementById('quick-count-page');
    if (!mount || !renderQuickCountPage) return;

    mount.innerHTML = renderQuickCountPage(emptyModel);
    bindEvents();
    refreshView();

    if (!getToken()) {
      setStatus('Sayim icin giris yapmalisiniz (login.html).', true);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initQuickCountPage, { once: true });
  } else {
    initQuickCountPage();
  }
})();
