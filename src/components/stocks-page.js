window.DepoSaas = window.DepoSaas || {};

function renderStocksRowsMarkup(items, selectedId) {
  return items
    .map(
      (item) => `
        <tr data-stock-id="${item.id}" class="${item.id === selectedId ? 'is-selected' : ''}">
          <td><strong>${item.productName}</strong></td>
          <td>${item.quantity}</td>
          <td><span class="status-pill ${item.statusTone}">${item.status}</span></td>
          <td>${item.lastSeenLocation}</td>
          <td>${item.rfidDistribution}</td>
          <td>${item.lastMovementAt}</td>
        </tr>
      `,
    )
    .join('');
}

function renderStockWarningsMarkup(items) {
  return items.map((item) => `<li>${item}</li>`).join('');
}

window.DepoSaas.renderStocksLayout = function renderStocksLayout() {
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
        <select><option>Tum durumlar</option><option>Depoda</option><option>Dikkat gereken</option><option>Cikis yapmis</option></select>
        <select><option>Tum alanlar</option><option>Ana raf</option><option>Ilac dolabi</option><option>Arka oda</option></select>
      </div>
      <div class="table-wrap table-wrap--compact">
        <table>
          <thead><tr><th>Urun</th><th>Adet</th><th>Durum</th><th>Son gorulen yer</th><th>RFID'li / RFID'siz</th><th>Son hareket</th></tr></thead>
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

window.DepoSaas.renderStocksRows = function renderStocksRows(items, selectedId) {
  return renderStocksRowsMarkup(items, selectedId);
};

window.DepoSaas.renderStockSide = function renderStockSide(item) {
  return `
    <section class="detail-section detail-section--tight detail-section--first">
      <h3>${item.productName}</h3>
        <div class="detail-grid detail-grid--single">
          <article class="detail-metric"><span>Mevcut adet</span><strong>${item.quantity}</strong></article>
          <article class="detail-metric"><span>Son gorulen yer</span><strong>${item.lastSeenLocation}</strong></article>
          <article class="detail-metric"><span>RFID'li / RFID'siz</span><strong>${item.rfidDistribution}</strong></article>
          <article class="detail-metric"><span>Son giris</span><strong>${item.lastInboundAt}</strong></article>
          <article class="detail-metric"><span>Son cikis</span><strong>${item.lastOutboundAt}</strong></article>
        </div>
    </section>
    <section class="detail-section detail-section--tight"><h3>Uyarilar</h3><ul class="compact-list">${renderStockWarningsMarkup(item.warnings)}</ul></section>
    <section class="detail-section detail-section--tight"><h3>Hizli aksiyon</h3><div class="action-stack"><a class="row-action" href="./entry-exit.html">Giris kaydi ac</a><a class="row-action row-action--muted" href="./unique-stock.html">Tekil stoklari ac</a><a class="row-action row-action--muted" href="./stock-trace.html">Stok detayini ac</a></div></section>
  `;
};
