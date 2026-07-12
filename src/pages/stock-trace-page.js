window.DepoSaas = window.DepoSaas || {};

const stockTraceFallbackModel = {
  productId: 'ilc-001',
  productName: 'Ates dusurucu surup',
  productCode: 'ILC-001',
  subtitle: 'Stok karti, son gorulme izi ve kritik tarih ozeti',
  summary: [{ label: 'Mevcut adet', value: '124' }],
  criticalDates: [{ label: 'Son giris', value: 'Bugun 08:20' }],
  notes: ['Urun depoda ve son gorulme kaydi guncel.'],
  timeline: [{ time: 'Bugun 10:42', note: 'Ilac dolabi alaninda son gorulme kaydi alindi.' }],
  side: { bullets: ['Son gorulen yer'], note: 'Canli sinyal ile urun arama bu ekranda degil.' },
};

const renderStockTracePage = window.DepoSaas.renderStockTracePage;
const stockTraceModels = window.DepoSaas.stockTraceModels || {};

function getRequestedProductId() {
  const params = new URLSearchParams(window.location.search);
  return params.get('productId') || '';
}

function getStockTraceModel() {
  const requestedProductId = getRequestedProductId();
  if (requestedProductId && stockTraceModels[requestedProductId]) {
    return stockTraceModels[requestedProductId];
  }

  return window.DepoSaas.stockTraceModel || stockTraceFallbackModel;
}

function initStockTracePage() {
  const mount = document.getElementById('stock-trace-page');
  if (!mount || !renderStockTracePage) return;
  mount.innerHTML = renderStockTracePage(getStockTraceModel());
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initStockTracePage, { once: true });
} else {
  initStockTracePage();
}
