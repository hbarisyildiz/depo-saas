window.DepoSaas = window.DepoSaas || {};

const uniqueStockFallbackModel = {
  productId: '',
  summaryLabel: 'Toplam 1 tekil kayit',
  filters: { product: 'Tum urunler', rfidMode: 'Tumu', area: 'Tum alanlar' },
  rows: [
    {
      id: 'unit-001',
      productId: 'srf-104',
      productName: 'Serum seti',
      unitCode: 'SRF-104-001',
      epc: 'E280-1170-0000-2048-5931-4001',
      trackingType: 'RFID',
      area: 'Ilac dolabi',
      seenAt: 'Bugun 10:42',
      statusLabel: 'Guncel',
      statusTone: 'ok',
      barcode: '8690001000916',
      movementNote: 'Son RFID okumasiyla kayit guncel.',
      inboundAt: 'Bugun 08:20',
      outboundAt: 'Kayit yok',
    },
  ],
};

// Oturum varken demo EPC verisi gosterilmez: canli ekranlarin (Stoklar vb.) yaninda
// sahte tekil kayitlar yaniltici olur. RFID dilimi (Faz 3) gelene kadar durust bos-state.
const uniqueStockLiveMode = Boolean(
  window.DepoSaas.auth &&
    window.DepoSaas.auth.getToken &&
    window.DepoSaas.auth.getToken(),
);

const staticUniqueStockModel = window.DepoSaas.uniqueStockModel || uniqueStockFallbackModel;
const sourceUniqueStockModel = uniqueStockLiveMode
  ? { ...staticUniqueStockModel, rows: [] }
  : staticUniqueStockModel;
const renderUniqueStockLayout = window.DepoSaas.renderUniqueStockLayout;
const renderUniqueStockRows = window.DepoSaas.renderUniqueStockRows;
const renderUniqueStockSide = window.DepoSaas.renderUniqueStockSide;

function getRequestedProductId() {
  const params = new URLSearchParams(window.location.search);
  return params.get('productId') || '';
}

function getProductFilterLabel(productId, rows) {
  if (!productId) return 'Tum urunler';
  const match = rows.find((item) => item.productId === productId);
  return match ? match.productName : 'Secili urun';
}

function buildUniqueStockModel(baseModel) {
  const requestedProductId = getRequestedProductId();
  // Secili urunun tekil kaydi yoksa bos liste gosterilir; tum urunlere dusmek
  // "Stoklar / Tekil stok" katman ayrimini bozar.
  const rows = requestedProductId
    ? baseModel.rows.filter((item) => item.productId === requestedProductId)
    : baseModel.rows.slice();
  const summaryLabel = 'Toplam ' + rows.length + ' tekil kayit';

  return {
    ...baseModel,
    productId: requestedProductId,
    summaryLabel: summaryLabel,
    filters: {
      ...baseModel.filters,
      product: getProductFilterLabel(requestedProductId, baseModel.rows),
    },
    rows: rows,
  };
}

const uniqueStockModel = buildUniqueStockModel(sourceUniqueStockModel);

let selectedId = uniqueStockModel.rows[0] ? uniqueStockModel.rows[0].id : null;
let filteredRows = uniqueStockModel.rows.slice();

function normalizeText(value) {
  return (value || '').toString().trim().toLocaleLowerCase('tr-TR');
}

function getProductSearchValue() {
  const input = document.getElementById('unique-stock-product-search');
  return input ? input.value : '';
}

function getRfidFilterValue() {
  const input = document.getElementById('unique-stock-rfid-filter');
  return input ? input.value : '';
}

function getAreaFilterValue() {
  const input = document.getElementById('unique-stock-area-filter');
  return input ? input.value : '';
}

function applyUniqueStockFilters() {
  const productSearch = normalizeText(getProductSearchValue());
  const rfidFilter = normalizeText(getRfidFilterValue());
  const areaFilter = normalizeText(getAreaFilterValue());

  filteredRows = uniqueStockModel.rows.filter(function (item) {
    const matchesProduct =
      !productSearch ||
      normalizeText(item.productName).indexOf(productSearch) >= 0 ||
      normalizeText(item.unitCode).indexOf(productSearch) >= 0 ||
      normalizeText(item.barcode).indexOf(productSearch) >= 0;
    const matchesRfid =
      !rfidFilter || normalizeText(item.trackingType).indexOf(rfidFilter) >= 0;
    const matchesArea = !areaFilter || normalizeText(item.area).indexOf(areaFilter) >= 0;

    return matchesProduct && matchesRfid && matchesArea;
  });

  if (!filteredRows.some((item) => item.id === selectedId)) {
    selectedId = filteredRows[0] ? filteredRows[0].id : null;
  }
}

function updateSummaryMeta() {
  const meta = document.querySelector('.panel-units-main .panel-meta');
  if (!meta) return;
  meta.textContent = 'Toplam ' + filteredRows.length + ' tekil kayit';
}

function getSelectedUnit() {
  return filteredRows.find((item) => item.id === selectedId) || filteredRows[0] || null;
}

function updateUniqueStockRows() {
  const body = document.getElementById('unique-stock-body');
  if (!body) return;

  if (!filteredRows.length) {
    let message = 'Filtrelerle eslesen tekil stok bulunmadi.';
    if (uniqueStockLiveMode) {
      message =
        'Tekil (EPC) kayitlar RFID katmaniyla birlikte gelecek. ' +
        'RFID cihazlari devreye alininca fiziksel birimler burada listelenecek.';
    } else if (uniqueStockModel.productId && !uniqueStockModel.rows.length) {
      message = 'Bu urun icin tekil stok kaydi bulunmuyor.';
    }
    body.innerHTML = '<tr><td colspan="6">' + message + '</td></tr>';
    return;
  }

  body.innerHTML = renderUniqueStockRows(filteredRows, selectedId);
}

function updateUniqueStockSide() {
  const side = document.getElementById('unique-stock-side-card');
  if (!side) return;
  const selectedUnit = getSelectedUnit();

  if (!selectedUnit) {
    const message = uniqueStockLiveMode
      ? 'Tekil birim takibi RFID katmaniyla aktiflesecek.'
      : 'Filtrelerle eslesen tekil stok bulunmuyor.';
    side.innerHTML =
      '<section class="detail-section detail-section--tight detail-section--first"><h3>Secili birim</h3><p>' +
      message +
      '</p></section>';
    return;
  }

  side.innerHTML = renderUniqueStockSide(selectedUnit);
}

function refreshUniqueStockPage() {
  applyUniqueStockFilters();
  updateSummaryMeta();
  updateUniqueStockRows();
  updateUniqueStockSide();
}

function bindUniqueStockEvents() {
  const body = document.getElementById('unique-stock-body');
  const productSearch = document.getElementById('unique-stock-product-search');
  const rfidFilter = document.getElementById('unique-stock-rfid-filter');
  const areaFilter = document.getElementById('unique-stock-area-filter');
  if (!body || body.dataset.bound === 'true') return;

  body.addEventListener('click', function (event) {
    const row = event.target.closest('[data-unit-id]');
    if (!row) return;
    selectedId = row.getAttribute('data-unit-id');
    refreshUniqueStockPage();
  });

  if (productSearch) {
    productSearch.addEventListener('input', refreshUniqueStockPage);
  }

  if (rfidFilter) {
    rfidFilter.addEventListener('input', refreshUniqueStockPage);
  }

  if (areaFilter) {
    areaFilter.addEventListener('input', refreshUniqueStockPage);
  }

  body.dataset.bound = 'true';
}

function initUniqueStockPage() {
  const mount = document.getElementById('unique-stock-page');
  if (!mount || !renderUniqueStockLayout || !renderUniqueStockRows || !renderUniqueStockSide) return;

  mount.innerHTML = renderUniqueStockLayout(uniqueStockModel);
  bindUniqueStockEvents();
  refreshUniqueStockPage();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initUniqueStockPage, { once: true });
} else {
  initUniqueStockPage();
}
