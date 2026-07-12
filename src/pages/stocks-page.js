window.DepoSaas = window.DepoSaas || {};

const fallbackStocks = [
  {
    productId: 'ilc-001',
    id: 'ilc-001',
    productName: 'Ates dusurucu surup',
    quantity: '124',
    status: 'Depoda',
    statusTone: 'ok',
    lastSeenLocation: 'Ilac dolabi',
    rfidDistribution: '124 / 0',
    lastMovementAt: 'Bugun 10:42',
    lastInboundAt: 'Bugun 10:42',
    lastOutboundAt: 'Yok',
    warnings: ['Stok seviyesi su an normal.', 'RFID bagli urunlerde son gorulme kaydi guncel.'],
  },
  {
    productId: 'vet-114',
    id: 'vet-114',
    productName: 'Kedi vitamin damlasi',
    quantity: '48',
    status: 'Depoda',
    statusTone: 'ok',
    lastSeenLocation: 'Ana raf',
    rfidDistribution: '18 / 30',
    lastMovementAt: 'Bugun 09:15',
    lastInboundAt: 'Bugun 09:15',
    lastOutboundAt: 'Yok',
    warnings: ['Alan kaydi guncel.'],
  },
  {
    productId: 'srf-022',
    id: 'srf-022',
    productName: 'Eldiven kutusu',
    quantity: '16',
    status: 'Azalmis',
    statusTone: 'warn',
    lastSeenLocation: 'Arka oda',
    rfidDistribution: '0 / 16',
    lastMovementAt: 'Dun 17:20',
    lastInboundAt: 'Dun 17:20',
    lastOutboundAt: 'Yok',
    warnings: ['Stok seviyesi dusuyor.'],
  },
  {
    productId: 'srf-104',
    id: 'srf-104',
    productName: 'Serum seti',
    quantity: '0',
    status: 'Cikis yapmis',
    statusTone: 'soft',
    lastSeenLocation: '-',
    rfidDistribution: '0 / 0',
    lastMovementAt: 'Dun 14:08',
    lastInboundAt: 'Dun 10:05',
    lastOutboundAt: 'Dun 14:08',
    warnings: ['Urun stokta gorunmuyor.'],
  },
];

const stockSummaryApi = window.DepoSaas.stockSummaryApi;
const staticStocks = window.DepoSaas.stocks || fallbackStocks;

const renderStocksLayout =
  window.DepoSaas.renderStocksLayout ||
  function renderStocksLayoutFallback() {
    return `
      <section class="panel panel-main-detail panel-stocks-main" aria-labelledby="stocks-title">
        <div class="panel-head panel-head--tight">
          <div><h2 id="stocks-title">Canli stok</h2><p>Urun, adet, son gorulen yer ve dikkat gereken sade durum bilgisi</p></div>
          <div class="panel-head-actions">
            <div class="panel-meta">9.420 adet stok</div>
            <a class="mini-action mini-action--strong" href="./entry-exit.html">Giris / cikis ac</a>
          </div>
        </div>
        <div class="products-toolbar stocks-toolbar">
          <input type="text" value="" placeholder="Urun, kod veya barkod ara" />
          <select><option>Tum durumlar</option></select>
          <select><option>Tum alanlar</option></select>
        </div>
        <div class="table-wrap table-wrap--compact">
          <table>
            <thead><tr><th>Urun</th><th>Adet</th><th>Durum</th><th>Son gorulen yer</th><th>RFID</th><th>Son hareket</th></tr></thead>
            <tbody id="stocks-body"></tbody>
          </table>
        </div>
      </section>
      <aside class="panel panel-side-detail panel-stocks-side" aria-labelledby="stock-side-title">
        <div class="panel-head panel-head--tight panel-head--with-action">
          <div><h2 id="stock-side-title">Secili stok</h2><p>Urun durumu ve hizli aksiyon</p></div>
          <button type="button" class="mini-action" data-detail-toggle>Detayi gizle</button>
        </div>
        <div class="detail-card" id="stock-side-card"></div>
      </aside>
    `;
  };

const renderStocksRows =
  window.DepoSaas.renderStocksRows ||
  function renderStocksRowsFallback(items, selectedId) {
    return items
      .map(
        (item) => `
          <tr data-stock-id="${item.id}" class="${item.id === selectedId ? 'is-selected' : ''}">
            <td><strong>${item.productName}</strong></td>
            <td>${item.quantity}</td>
            <td><span class="status-pill ${item.statusTone}">${item.status}</span></td>
            <td>${item.lastSeenLocation}</td>
            <td>${item.hasRfid}</td>
            <td>${item.lastMovementAt}</td>
          </tr>
        `,
      )
      .join('');
  };

const renderStockSide =
  window.DepoSaas.renderStockSide ||
  function renderStockSideFallback(item) {
    const warnings = (item.warnings || []).map((warning) => `<li>${warning}</li>`).join('');
    const productQuery = item && item.productId ? '?productId=' + encodeURIComponent(item.productId) : '';
    return `
      <section class="detail-section detail-section--tight detail-section--first">
        <h3>${item.productName}</h3>
        <div class="detail-grid detail-grid--single">
          <article class="detail-metric"><span>Mevcut adet</span><strong>${item.quantity}</strong></article>
          <article class="detail-metric"><span>Alan ozeti</span><strong>${item.lastSeenLocation}</strong></article>
          <article class="detail-metric"><span>Son giris</span><strong>${item.lastInboundAt}</strong></article>
          <article class="detail-metric"><span>Son cikis</span><strong>${item.lastOutboundAt}</strong></article>
        </div>
      </section>
      <section class="detail-section detail-section--tight"><h3>Uyarilar</h3><ul class="compact-list">${warnings}</ul></section>
      <section class="detail-section detail-section--tight"><h3>Hizli aksiyon</h3><div class="action-stack"><a class="row-action" href="./entry-exit.html">Giris kaydi ac</a><a class="row-action row-action--muted" href="./unique-stock.html${productQuery}">Tekil stoklari ac</a><a class="row-action row-action--muted" href="./stock-trace.html${productQuery}">Stok detayini ac</a></div></section>
    `;
  };

const initialState = {
  items: staticStocks.slice(),
  page: {
    limit: 20,
    offset: 0,
    hasMore: false,
    total: staticStocks.length,
  },
  selectedId: staticStocks[0] ? staticStocks[0].id : null,
  isLoading: false,
  error: '',
  filters: {
    search: '',
    status: 'all',
    location: 'all',
    rfid: 'all',
    limit: 20,
    offset: 0,
  },
};

let state = initialState;
let activeRequest = null;
let searchDebounceTimer = null;

function normalizeText(value) {
  return (value || '').toString().trim().toLocaleLowerCase('tr-TR');
}

function getCurrentItems() {
  return Array.isArray(state.items) ? state.items : [];
}

function getSelectedStock() {
  const items = getCurrentItems();
  return items.find((item) => item.id === state.selectedId) || items[0] || null;
}

function setSelectedId(nextId) {
  state = {
    ...state,
    selectedId: nextId,
  };
}

function setState(patch) {
  state = {
    ...state,
    ...patch,
  };
}

function updateStocksRows() {
  const body = document.getElementById('stocks-body');
  if (!body) return;
  const items = getCurrentItems();

  if (state.isLoading) {
    body.innerHTML = '<tr><td colspan="6">Stok ozeti yukleniyor...</td></tr>';
    return;
  }

  if (!items.length) {
    body.innerHTML = '<tr><td colspan="6">Filtrelerle eslesen stok bulunmadi.</td></tr>';
    return;
  }

  body.innerHTML = renderStocksRows(items, state.selectedId);
}

function updateStockSide() {
  const side = document.getElementById('stock-side-card');
  if (!side) return;
  const selectedStock = getSelectedStock();

  if (state.isLoading) {
    side.innerHTML = '<section class="detail-section detail-section--tight detail-section--first"><h3>Secili stok</h3><p>Stok ozeti yukleniyor...</p></section>';
    return;
  }

  if (!selectedStock) {
    side.innerHTML = '<section class="detail-section detail-section--tight detail-section--first"><h3>Secili stok</h3><p>Secili satir bulunmuyor.</p></section>';
    return;
  }

  side.innerHTML = renderStockSide(selectedStock);
}

function updateMeta() {
  const meta = document.getElementById('stocks-total-meta');
  if (!meta) return;

  if (state.isLoading) {
    meta.textContent = 'Yukleniyor...';
    return;
  }

  if (state.error) {
    meta.textContent = 'Fallback veri gosteriliyor';
    return;
  }

  meta.textContent = state.page.total + ' urun ozet satiri';
}

function renderLocationFilterOptions() {
  const list = document.getElementById('stocks-location-options');
  if (!list) return;

  const options = [];
  const seen = {};
  staticStocks.forEach(function (item) {
    const label = item.lastSeenLocation || '-';
    if (label === '-' || seen[label]) return;
    seen[label] = true;
    options.push('<option value="' + label + '"></option>');
  });

  list.innerHTML = options.join('');
}

function getStatusFilterInputValue() {
  const input = document.getElementById('stocks-status-filter');
  return input ? input.value : '';
}

function getLocationFilterInputValue() {
  const input = document.getElementById('stocks-location-filter');
  return input ? input.value : '';
}

function getRfidFilterInputValue() {
  const input = document.getElementById('stocks-rfid-filter');
  return input ? input.value : '';
}

function syncToolbarState() {
  const searchInput = document.getElementById('stocks-search-input');
  const statusFilter = document.getElementById('stocks-status-filter');
  const locationFilter = document.getElementById('stocks-location-filter');
  const rfidFilter = document.getElementById('stocks-rfid-filter');

  if (searchInput) searchInput.value = state.filters.search;
  if (statusFilter) statusFilter.value = state.filters.statusInput || '';
  renderLocationFilterOptions();
  if (locationFilter) locationFilter.value = state.filters.locationInput || '';
  if (rfidFilter) rfidFilter.value = state.filters.rfidInput || '';
}

function ensureSelectedItem() {
  const items = getCurrentItems();
  const hasSelected = items.some((item) => item.id === state.selectedId);
  const fallbackId = items[0] ? items[0].id : null;

  if (!hasSelected && fallbackId !== state.selectedId) {
    setSelectedId(fallbackId);
  }
}

function renderPage() {
  ensureSelectedItem();
  syncToolbarState();
  updateMeta();
  updateStocksRows();
  updateStockSide();
}

function applyStaticFilters(items, filters) {
  return items.filter(function (item) {
    const searchValue = normalizeText(filters.search);
    const statusValue = normalizeText(filters.statusInput);
    const locationValue = normalizeText(filters.locationInput);
    const rfidValue = normalizeText(filters.rfidInput);
    const itemSearchTarget = [item.productName, item.productCode, item.barcode].join(' ').toLocaleLowerCase('tr-TR');
    const statusMatches =
      filters.status === 'all' ||
      (filters.status === 'attention' && item.statusTone === 'warn') ||
      (filters.status === 'active' && item.quantity !== '0');
    const statusTextMatches =
      !statusValue ||
      item.status.toLocaleLowerCase('tr-TR').indexOf(statusValue) >= 0 ||
      (statusValue === 'aktif' && item.quantity !== '0') ||
      (statusValue === 'guncel' && item.statusTone === 'ok') ||
      (statusValue === 'dikkat gereken' && item.statusTone === 'warn') ||
      (statusValue === 'attention' && item.statusTone === 'warn');
    const locationMatches =
      filters.location === 'all' ||
      item.lastSeenLocation === filters.location ||
      (!locationValue || item.lastSeenLocation.toLocaleLowerCase('tr-TR').indexOf(locationValue) >= 0);
    const taggedQuantity = Number((item.rfidDistribution || '0 / 0').split('/')[0].trim()) || 0;
    const manualQuantity = Number((item.rfidDistribution || '0 / 0').split('/')[1].trim()) || 0;
    const rfidMode =
      taggedQuantity > 0 && manualQuantity > 0
        ? 'mixed'
        : taggedQuantity > 0
          ? 'tagged'
          : 'manual';
    const rfidMatches =
      !rfidValue ||
      item.rfidDistribution.toLocaleLowerCase('tr-TR').indexOf(rfidValue) >= 0 ||
      item.lastSeenLocation.toLocaleLowerCase('tr-TR').indexOf(rfidValue) >= 0 ||
      (rfidValue === "rfid'li" && (rfidMode === 'tagged' || rfidMode === 'mixed')) ||
      (rfidValue === 'rfidli' && (rfidMode === 'tagged' || rfidMode === 'mixed')) ||
      (rfidValue === "rfid'siz" && (rfidMode === 'manual' || rfidMode === 'mixed')) ||
      (rfidValue === 'rfidsiz' && (rfidMode === 'manual' || rfidMode === 'mixed')) ||
      (rfidValue === 'tagged' && rfidMode === 'tagged') ||
      (rfidValue === 'manual' && rfidMode === 'manual') ||
      (rfidValue === 'mixed' && rfidMode === 'mixed') ||
      (rfidValue === 'karisik' && rfidMode === 'mixed');
    const searchMatches = !searchValue || itemSearchTarget.indexOf(searchValue) >= 0;

    return statusMatches && statusTextMatches && locationMatches && rfidMatches && searchMatches;
  });
}

async function loadStockSummary() {
  if (activeRequest) {
    activeRequest.abort();
  }

  if (!stockSummaryApi || typeof stockSummaryApi.fetchStockSummary !== 'function') {
    const filteredItems = applyStaticFilters(staticStocks, state.filters);
    setState({
      items: filteredItems,
      page: {
        limit: state.filters.limit,
        offset: state.filters.offset,
        hasMore: false,
        total: filteredItems.length,
      },
      isLoading: false,
      error: '',
    });
    renderPage();
    return;
  }

  activeRequest = new AbortController();
  setState({ isLoading: true, error: '' });
  renderPage();

  try {
    const payload = await stockSummaryApi.fetchStockSummary(state.filters, { signal: activeRequest.signal });
    const mapped = stockSummaryApi.mapStockSummaryResponse(payload);
    setState({
      items: mapped.items,
      page: mapped.page,
      isLoading: false,
      error: '',
    });
  } catch (error) {
    if (error && error.name === 'AbortError') {
      return;
    }

    const filteredItems = applyStaticFilters(staticStocks, state.filters);
    setState({
      items: filteredItems,
      page: {
        limit: state.filters.limit,
        offset: state.filters.offset,
        hasMore: false,
        total: filteredItems.length,
      },
      isLoading: false,
      error: 'Stock summary endpoint kullanilamadi.',
    });
  } finally {
    activeRequest = null;
    renderPage();
  }
}

function bindEvents() {
  const body = document.getElementById('stocks-body');
  const searchInput = document.getElementById('stocks-search-input');
  const statusFilter = document.getElementById('stocks-status-filter');
  const locationFilter = document.getElementById('stocks-location-filter');
  const rfidFilter = document.getElementById('stocks-rfid-filter');
  if (!body || body.dataset.bound === 'true') return;

  body.addEventListener('click', function (event) {
    const row = event.target.closest('[data-stock-id]');
    if (!row) return;
    setSelectedId(row.getAttribute('data-stock-id'));
    renderPage();
  });

  if (searchInput) {
    searchInput.addEventListener('input', function (event) {
      const nextSearch = event.target.value;
      setState({
        filters: {
          ...state.filters,
          search: nextSearch,
          offset: 0,
        },
      });

      window.clearTimeout(searchDebounceTimer);
      searchDebounceTimer = window.setTimeout(loadStockSummary, 250);
    });
  }

  if (statusFilter) {
    statusFilter.addEventListener('input', function (event) {
      const normalizedStatus =
        stockSummaryApi && typeof stockSummaryApi.normalizeStatusFilter === 'function'
          ? stockSummaryApi.normalizeStatusFilter(event.target.value)
          : event.target.value;
      setState({
        filters: {
          ...state.filters,
          status: normalizedStatus,
          statusInput: event.target.value,
          offset: 0,
        },
      });
      loadStockSummary();
    });
  }

  if (locationFilter) {
    locationFilter.addEventListener('input', function (event) {
      setState({
        filters: {
          ...state.filters,
          location: event.target.value || 'all',
          locationInput: event.target.value,
          offset: 0,
        },
      });
      loadStockSummary();
    });
  }

  if (rfidFilter) {
    rfidFilter.addEventListener('input', function (event) {
      const normalizedRfid =
        stockSummaryApi && typeof stockSummaryApi.normalizeRfidFilter === 'function'
          ? stockSummaryApi.normalizeRfidFilter(event.target.value)
          : event.target.value;
      setState({
        filters: {
          ...state.filters,
          rfid: normalizedRfid,
          rfidInput: event.target.value,
          offset: 0,
        },
      });
      loadStockSummary();
    });
  }

  body.dataset.bound = 'true';
}

function init() {
  const mount = document.getElementById('stocks-page');
  if (!mount) return;

  mount.innerHTML = renderStocksLayout();
  bindEvents();
  renderPage();
  loadStockSummary();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}
