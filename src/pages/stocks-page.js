window.DepoSaas = window.DepoSaas || {};

const stockSummaryApi = window.DepoSaas.stockSummaryApi;
const staticStocks = window.DepoSaas.stocks || [];

const renderStocksLayout = window.DepoSaas.renderStocksLayout;
const renderStocksRows = window.DepoSaas.renderStocksRows;
const renderStockSide = window.DepoSaas.renderStockSide;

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
let filterDebounceTimer = null;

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

function syncToolbarState() {
  const searchInput = document.getElementById('stocks-search-input');
  const statusFilter = document.getElementById('stocks-status-filter');
  const locationFilter = document.getElementById('stocks-location-filter');
  const rfidFilter = document.getElementById('stocks-rfid-filter');

  if (searchInput) searchInput.value = state.filters.search;
  if (statusFilter) statusFilter.value = state.filters.statusInput || '';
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

function getItemRfidMode(item) {
  const parts = (item.rfidDistribution || '0 / 0').split('/');
  const taggedQuantity = Number((parts[0] || '').trim()) || 0;
  const manualQuantity = Number((parts[1] || '').trim()) || 0;

  if (taggedQuantity > 0 && manualQuantity > 0) return 'mixed';
  if (taggedQuantity > 0) return 'tagged';
  return 'manual';
}

function applyStaticFilters(items, filters) {
  const searchValue = normalizeText(filters.search);
  const locationValue = filters.location === 'all' ? '' : normalizeText(filters.location);

  return items.filter(function (item) {
    const searchTarget = [item.productName, item.productCode, item.barcode]
      .filter(Boolean)
      .join(' ')
      .toLocaleLowerCase('tr-TR');
    const statusMatches =
      filters.status === 'all' ||
      (filters.status === 'attention' && item.statusTone === 'warn') ||
      (filters.status === 'active' && item.quantity !== '0');
    const locationMatches = !locationValue || normalizeText(item.lastSeenLocation).indexOf(locationValue) >= 0;
    const rfidMatches = filters.rfid === 'all' || getItemRfidMode(item) === filters.rfid;
    const searchMatches = !searchValue || searchTarget.indexOf(searchValue) >= 0;

    return statusMatches && locationMatches && rfidMatches && searchMatches;
  });
}

function applyStaticFallbackState(errorMessage) {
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
    error: errorMessage || '',
  });
}

async function loadStockSummary() {
  if (activeRequest) {
    activeRequest.abort();
    activeRequest = null;
  }

  if (!stockSummaryApi || typeof stockSummaryApi.fetchStockSummary !== 'function') {
    applyStaticFallbackState('');
    renderPage();
    return;
  }

  const request = new AbortController();
  activeRequest = request;
  setState({ isLoading: true, error: '' });
  renderPage();

  try {
    const payload = await stockSummaryApi.fetchStockSummary(state.filters, { signal: request.signal });
    if (activeRequest !== request) return;
    const mapped = stockSummaryApi.mapStockSummaryResponse(payload);
    setState({
      items: mapped.items,
      page: mapped.page,
      isLoading: false,
      error: '',
    });
  } catch (error) {
    if (activeRequest !== request || (error && error.name === 'AbortError')) {
      return;
    }
    applyStaticFallbackState('Stock summary endpoint kullanilamadi.');
  } finally {
    if (activeRequest === request) {
      activeRequest = null;
      renderPage();
    }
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

  function applyFilterPatch(patch) {
    setState({
      filters: {
        ...state.filters,
        ...patch,
        offset: 0,
      },
    });

    window.clearTimeout(filterDebounceTimer);
    filterDebounceTimer = window.setTimeout(loadStockSummary, 250);
  }

  if (searchInput) {
    searchInput.addEventListener('input', function (event) {
      applyFilterPatch({ search: event.target.value });
    });
  }

  if (statusFilter) {
    statusFilter.addEventListener('input', function (event) {
      const normalizedStatus =
        stockSummaryApi && typeof stockSummaryApi.normalizeStatusFilter === 'function'
          ? stockSummaryApi.normalizeStatusFilter(event.target.value)
          : 'all';
      applyFilterPatch({ status: normalizedStatus, statusInput: event.target.value });
    });
  }

  if (locationFilter) {
    locationFilter.addEventListener('input', function (event) {
      applyFilterPatch({ location: event.target.value || 'all', locationInput: event.target.value });
    });
  }

  if (rfidFilter) {
    rfidFilter.addEventListener('input', function (event) {
      const normalizedRfid =
        stockSummaryApi && typeof stockSummaryApi.normalizeRfidFilter === 'function'
          ? stockSummaryApi.normalizeRfidFilter(event.target.value)
          : 'all';
      applyFilterPatch({ rfid: normalizedRfid, rfidInput: event.target.value });
    });
  }

  body.dataset.bound = 'true';
}

function init() {
  const mount = document.getElementById('stocks-page');
  if (!mount || !renderStocksLayout || !renderStocksRows || !renderStockSide) return;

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
