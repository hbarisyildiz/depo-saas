window.DepoSaas = window.DepoSaas || {};

const escapeStocksHtml =
  window.DepoSaas.escapeHtml ||
  function escapeStocksHtmlFallback(value) {
    return value === null || value === undefined ? '' : String(value);
  };

function renderStocksRowsMarkup(items, selectedId) {
  const esc = escapeStocksHtml;
  return items
    .map(
      (item) => `
        <tr data-stock-id="${esc(item.id)}" class="${item.id === selectedId ? 'is-selected' : ''}">
          <td><strong>${esc(item.productName)}</strong></td>
          <td>${esc(item.quantity)}</td>
          <td><span class="status-pill ${esc(item.statusTone)}">${esc(item.status)}</span></td>
          <td>${esc(item.lastSeenLocation)}</td>
          <td>${esc(item.rfidDistribution)}</td>
          <td>${esc(item.lastMovementAt)}</td>
        </tr>
      `,
    )
    .join('');
}

function renderStockWarningsMarkup(items) {
  return items.map((item) => `<li>${escapeStocksHtml(item)}</li>`).join('');
}

function renderStocksOptionList(items, key) {
  const seen = {};

  return items
    .map(function (item) {
      const label = item && item[key] ? item[key] : '';
      if (!label || label === '-' || seen[label]) return '';
      seen[label] = true;
      return `<option value="${escapeStocksHtml(label)}"></option>`;
    })
    .join('');
}

window.DepoSaas.renderStocksLayout = function renderStocksLayout() {
  const sourceItems = (window.DepoSaas && window.DepoSaas.stocks) || [];
  return `
    <section class="panel panel-main-detail panel-stocks-main" aria-labelledby="stocks-title">
      <div class="panel-head panel-head--tight">
        <div><h2 id="stocks-title">Canli stok</h2><p>Urun, adet, son gorulen yer ve dikkat gereken sade durum bilgisi</p></div>
        <div class="panel-head-actions">
          <div class="panel-meta" id="stocks-total-meta">-</div>
          <a class="mini-action mini-action--strong" href="./entry-exit.html">Giris / cikis ac</a>
        </div>
      </div>
      <div class="products-toolbar stocks-toolbar">
        <input type="text" value="" placeholder="Urun / kod / barkod" id="stocks-search-input" />
        <input
          type="text"
          id="stocks-status-filter"
          list="stocks-status-options"
          placeholder="Durum"
        />
        <datalist id="stocks-status-options">
          <option value="Aktif"></option>
          <option value="Dikkat gereken"></option>
          <option value="Guncel"></option>
          <option value="Review"></option>
          <option value="Attention"></option>
        </datalist>
        <input
          type="text"
          id="stocks-location-filter"
          list="stocks-location-options"
          placeholder="Alan"
        />
        <datalist id="stocks-location-options">${renderStocksOptionList(sourceItems, 'lastSeenLocation')}</datalist>
        <input
          type="text"
          id="stocks-rfid-filter"
          list="stocks-rfid-options"
          placeholder="RFID"
        />
        <datalist id="stocks-rfid-options">
          <option value="RFID'li"></option>
          <option value="RFID'siz"></option>
          <option value="Karisik"></option>
          <option value="Tagged"></option>
          <option value="Manual"></option>
          <option value="Mixed"></option>
        </datalist>
      </div>
      <div class="table-wrap table-wrap--compact">
        <table>
          <thead><tr><th>Urun</th><th>Adet</th><th>Durum</th><th>Alan ozeti</th><th>RFID'li / RFID'siz</th><th>Son hareket</th></tr></thead>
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
  const esc = escapeStocksHtml;
  const productQuery = item && item.productId ? '?productId=' + encodeURIComponent(item.productId) : '';
  return `
    <section class="detail-section detail-section--tight detail-section--first">
      <h3>${esc(item.productName)}</h3>
        <div class="detail-grid detail-grid--single">
          <article class="detail-metric"><span>Mevcut adet</span><strong>${esc(item.quantity)}</strong></article>
          <article class="detail-metric"><span>Alan ozeti</span><strong>${esc(item.lastSeenLocation)}</strong></article>
          <article class="detail-metric"><span>RFID'li / RFID'siz</span><strong>${esc(item.rfidDistribution)}</strong></article>
          <article class="detail-metric"><span>Son giris</span><strong>${esc(item.lastInboundAt)}</strong></article>
          <article class="detail-metric"><span>Son cikis</span><strong>${esc(item.lastOutboundAt)}</strong></article>
        </div>
    </section>
    <section class="detail-section detail-section--tight"><h3>Uyarilar</h3><ul class="compact-list">${renderStockWarningsMarkup(item.warnings)}</ul></section>
    <section class="detail-section detail-section--tight"><h3>Hizli aksiyon</h3><div class="action-stack"><a class="row-action" href="./entry-exit.html">Giris kaydi ac</a><a class="row-action row-action--muted" href="./unique-stock.html${productQuery}">Tekil stoklari ac</a><a class="row-action row-action--muted" href="./stock-trace.html${productQuery}">Stok detayini ac</a></div></section>
  `;
};
