window.DepoSaas = window.DepoSaas || {};

const uniqueStockFallbackModel = {
  summaryLabel: 'Toplam 1 tekil kayit',
  filters: { product: 'Tum urunler', rfidMode: 'Tumu', area: 'Tum alanlar' },
  rows: [
    {
      id: 'unit-001',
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

const uniqueStockModel = window.DepoSaas.uniqueStockModel || uniqueStockFallbackModel;
const renderUniqueStockLayout = window.DepoSaas.renderUniqueStockLayout;
const renderUniqueStockRows = window.DepoSaas.renderUniqueStockRows;
const renderUniqueStockSide = window.DepoSaas.renderUniqueStockSide;

let selectedId = uniqueStockModel.rows[0] ? uniqueStockModel.rows[0].id : null;

function getSelectedUnit() {
  return uniqueStockModel.rows.find((item) => item.id === selectedId) || uniqueStockModel.rows[0];
}

function updateUniqueStockRows() {
  const body = document.getElementById('unique-stock-body');
  if (!body) return;
  body.innerHTML = renderUniqueStockRows(uniqueStockModel.rows, selectedId);
}

function updateUniqueStockSide() {
  const side = document.getElementById('unique-stock-side-card');
  if (!side) return;
  side.innerHTML = renderUniqueStockSide(getSelectedUnit());
}

function bindUniqueStockEvents() {
  const body = document.getElementById('unique-stock-body');
  if (!body || body.dataset.bound === 'true') return;

  body.addEventListener('click', function (event) {
    const row = event.target.closest('[data-unit-id]');
    if (!row) return;
    selectedId = row.getAttribute('data-unit-id');
    updateUniqueStockRows();
    updateUniqueStockSide();
  });

  body.dataset.bound = 'true';
}

function initUniqueStockPage() {
  const mount = document.getElementById('unique-stock-page');
  if (!mount || !renderUniqueStockLayout || !renderUniqueStockRows || !renderUniqueStockSide) return;

  mount.innerHTML = renderUniqueStockLayout(uniqueStockModel);
  updateUniqueStockRows();
  updateUniqueStockSide();
  bindUniqueStockEvents();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initUniqueStockPage, { once: true });
} else {
  initUniqueStockPage();
}
