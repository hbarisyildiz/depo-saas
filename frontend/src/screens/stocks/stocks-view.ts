import { escapeHtml } from '../../lib/html';
import type { StockRow } from './stock-summary-api';

export function renderStocksLayout(): string {
  return `
    <section class="panel panel-main-detail panel-stocks-main" aria-labelledby="stocks-title">
      <div class="panel-head panel-head--tight">
        <div><h2 id="stocks-title">Canli stok</h2><p>Urun, adet, alan ozeti ve dikkat gereken sade durum bilgisi</p></div>
        <div class="panel-head-actions">
          <div class="panel-meta" id="stocks-total-meta">-</div>
          <a class="mini-action mini-action--strong" href="./entry-exit.html">Giris / cikis ac</a>
        </div>
      </div>
      <div class="products-toolbar stocks-toolbar">
        <input type="text" value="" placeholder="Urun / kod / barkod" id="stocks-search-input" />
        <select id="stocks-status-filter" aria-label="Durum filtresi">
          <option value="all">Tum durumlar</option>
          <option value="active">Aktif</option>
          <option value="attention">Dikkat gereken</option>
        </select>
        <select id="stocks-location-filter" aria-label="Alan filtresi">
          <option value="all">Tum alanlar</option>
        </select>
        <select id="stocks-rfid-filter" aria-label="RFID filtresi">
          <option value="all">Tum RFID durumlari</option>
          <option value="tagged">RFID'li</option>
          <option value="manual">RFID'siz</option>
          <option value="mixed">Karisik</option>
        </select>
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
}

export function renderStocksRows(items: StockRow[], selectedId: string | null): string {
  return items
    .map(
      (item) => `
        <tr data-stock-id="${escapeHtml(item.productId)}" class="${item.productId === selectedId ? 'is-selected' : ''}">
          <td><strong>${escapeHtml(item.productName)}</strong></td>
          <td>${escapeHtml(item.quantity)}</td>
          <td><span class="status-pill ${escapeHtml(item.statusTone)}">${escapeHtml(item.status)}</span></td>
          <td>${escapeHtml(item.areaLabel)}</td>
          <td>${escapeHtml(item.rfidDistribution)}</td>
          <td>${escapeHtml(item.lastMovementAt)}</td>
        </tr>
      `,
    )
    .join('');
}

export function renderStockSide(item: StockRow): string {
  const warnings = item.warnings.map((warning) => `<li>${escapeHtml(warning)}</li>`).join('');
  const productQuery = '?productId=' + encodeURIComponent(item.productId);
  return `
    <section class="detail-section detail-section--tight detail-section--first">
      <h3>${escapeHtml(item.productName)}</h3>
      <div class="detail-grid detail-grid--single">
        <article class="detail-metric"><span>Mevcut adet</span><strong>${escapeHtml(item.quantity)}</strong></article>
        <article class="detail-metric"><span>Alan ozeti</span><strong>${escapeHtml(item.areaLabel)}</strong></article>
        <article class="detail-metric"><span>RFID'li / RFID'siz</span><strong>${escapeHtml(item.rfidDistribution)}</strong></article>
        <article class="detail-metric"><span>Son giris</span><strong>${escapeHtml(item.lastInboundAt)}</strong></article>
        <article class="detail-metric"><span>Son cikis</span><strong>${escapeHtml(item.lastOutboundAt)}</strong></article>
      </div>
    </section>
    <section class="detail-section detail-section--tight"><h3>Uyarilar</h3><ul class="compact-list">${warnings}</ul></section>
    <section class="detail-section detail-section--tight"><h3>Hizli aksiyon</h3><div class="action-stack"><a class="row-action" href="./entry-exit.html">Giris kaydi ac</a><a class="row-action row-action--muted" href="./unique-stock.html${productQuery}">Tekil stoklari ac</a><a class="row-action row-action--muted" href="./stock-trace.html${productQuery}">Stok detayini ac</a></div></section>
  `;
}
