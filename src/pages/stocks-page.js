window.DepoSaas = window.DepoSaas || {};

const fallbackStocks = [
  {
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
    id: 'vet-114',
    productName: 'Kedi vitamin damlasi',
    quantity: '48',
    status: 'Depoda',
    statusTone: 'ok',
    lastSeenLocation: 'Ana raf',
    hasRfid: 'Var',
    lastMovementAt: 'Bugun 09:15',
    lastInboundAt: 'Bugun 09:15',
    lastOutboundAt: 'Yok',
    warnings: ['Alan kaydi guncel.'],
  },
  {
    id: 'srf-022',
    productName: 'Eldiven kutusu',
    quantity: '16',
    status: 'Azalmis',
    statusTone: 'warn',
    lastSeenLocation: 'Arka oda',
    hasRfid: 'Yok',
    lastMovementAt: 'Dun 17:20',
    lastInboundAt: 'Dun 17:20',
    lastOutboundAt: 'Yok',
    warnings: ['Stok seviyesi dusuyor.'],
  },
  {
    id: 'srf-104',
    productName: 'Serum seti',
    quantity: '0',
    status: 'Cikis yapmis',
    statusTone: 'soft',
    lastSeenLocation: '-',
    hasRfid: 'Yok',
    lastMovementAt: 'Dun 14:08',
    lastInboundAt: 'Dun 10:05',
    lastOutboundAt: 'Dun 14:08',
    warnings: ['Urun stokta gorunmuyor.'],
  },
];

const stocks = window.DepoSaas.stocks || fallbackStocks;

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
    return `
      <section class="detail-section detail-section--tight detail-section--first">
        <h3>${item.productName}</h3>
        <div class="detail-grid detail-grid--single">
          <article class="detail-metric"><span>Mevcut adet</span><strong>${item.quantity}</strong></article>
          <article class="detail-metric"><span>Son gorulen yer</span><strong>${item.lastSeenLocation}</strong></article>
          <article class="detail-metric"><span>Son giris</span><strong>${item.lastInboundAt}</strong></article>
          <article class="detail-metric"><span>Son cikis</span><strong>${item.lastOutboundAt}</strong></article>
        </div>
      </section>
      <section class="detail-section detail-section--tight"><h3>Uyarilar</h3><ul class="compact-list">${warnings}</ul></section>
      <section class="detail-section detail-section--tight"><h3>Hizli aksiyon</h3><div class="action-stack"><a class="row-action" href="./entry-exit.html">Giris kaydi ac</a><a class="row-action row-action--muted" href="./stock-trace.html">Stok detayini ac</a></div></section>
    `;
  };

let selectedId = stocks[0] ? stocks[0].id : null;

function getSelectedStock() {
  return stocks.find((item) => item.id === selectedId) || stocks[0];
}

function updateStocksRows() {
  const body = document.getElementById('stocks-body');
  if (!body) return;
  body.innerHTML = renderStocksRows(stocks, selectedId);
}

function updateStockSide() {
  const side = document.getElementById('stock-side-card');
  if (!side) return;
  side.innerHTML = renderStockSide(getSelectedStock());
}

function bindEvents() {
  const body = document.getElementById('stocks-body');
  if (!body || body.dataset.bound === 'true') return;

  body.addEventListener('click', function (event) {
    const row = event.target.closest('[data-stock-id]');
    if (!row) return;
    selectedId = row.getAttribute('data-stock-id');
    updateStocksRows();
    updateStockSide();
  });

  body.dataset.bound = 'true';
}

function init() {
  const mount = document.getElementById('stocks-page');
  if (!mount) return;

  mount.innerHTML = renderStocksLayout();
  updateStocksRows();
  updateStockSide();
  bindEvents();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}
