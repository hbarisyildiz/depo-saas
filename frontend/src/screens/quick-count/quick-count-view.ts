import { escapeHtml } from '../../lib/html';
import type { CountEntryRow, CountMetric, ProductOption } from './quick-count-api';

export function renderQuickCountMetrics(items: CountMetric[]): string {
  return items
    .map(
      (item) =>
        `<article class="detail-metric"><span>${escapeHtml(item.label)}</span><strong>${escapeHtml(item.value)}</strong></article>`,
    )
    .join('');
}

export function renderQuickCountRows(items: CountEntryRow[]): string {
  return items
    .map(
      (item) => `
        <tr>
          <td><span class="status-pill ${escapeHtml(item.tone)}">${escapeHtml(item.status)}</span></td>
          <td>${escapeHtml(item.product)}</td>
          <td>${escapeHtml(item.quantity)}</td>
          <td>${escapeHtml(item.note)}</td>
        </tr>
      `,
    )
    .join('');
}

export function renderProductOptions(products: ProductOption[]): string {
  if (!products.length) {
    return '<option value="">Sayilacak urun bulunamadi</option>';
  }
  return products
    .map(
      (product) =>
        `<option value="${escapeHtml(product.id)}">${escapeHtml(product.label)}</option>`,
    )
    .join('');
}

export function renderQuickCountLayout(metrics: CountMetric[]): string {
  return `
    <section class="panel panel-main-detail panel-count-main" aria-labelledby="count-title">
      <div class="panel-head panel-head--tight">
        <div>
          <h2 id="count-title">Sayim oturumu</h2>
          <p>Detayli denetim degil, sahadaki mevcut stok resmini hizlica dogrulama akisi</p>
        </div>
        <div class="panel-head-actions">
          <div class="panel-meta" id="count-session-label">Oturum yok</div>
          <button type="button" class="mini-action mini-action--strong" id="count-complete">Sayimi tamamla</button>
          <button type="button" class="mini-action" id="count-cancel">Iptal et</button>
          <button type="button" class="mini-action" data-open-detail>Detayi goster</button>
        </div>
      </div>

      <div class="detail-page-body count-body">
        <section class="detail-strip detail-strip--count" id="count-metrics">${renderQuickCountMetrics(metrics)}</section>

        <section class="detail-columns detail-columns--count">
          <article class="detail-block">
            <div class="block-head">
              <h3>Sayim ayari</h3>
            </div>
            <div class="field-grid field-grid--dense">
              <label>
                Alan
                <select id="count-area">
                  <option value="">Alan secilmedi</option>
                  <option>Ilac dolabi</option>
                  <option>Ana raf</option>
                  <option>Arka oda</option>
                </select>
              </label>
              <label>
                Oturum
                <button type="button" class="row-action" id="count-start" style="margin-top: 2px;">Sayimi baslat</button>
              </label>
            </div>
            <div class="field-grid field-grid--dense field-grid--triple" style="margin-top: 10px;">
              <label>
                Urun
                <select id="count-product-select"><option value="">Once sayimi baslat</option></select>
              </label>
              <label>
                Sayilan adet
                <input id="count-quantity" type="number" min="0" step="1" value="0" />
              </label>
              <label>
                Kayit
                <button type="button" class="row-action" id="count-entry-submit" style="margin-top: 2px;">Sayimi kaydet</button>
              </label>
            </div>
            <div class="panel-meta" id="count-status" role="status" style="min-height: 20px; margin-top: 8px;"></div>
          </article>

          <article class="detail-block">
            <div class="block-head">
              <h3>Anlik sonuc</h3>
            </div>
            <div class="signal-table-wrap">
              <table class="compact-table">
                <thead>
                  <tr>
                    <th>Durum</th>
                    <th>Urun</th>
                    <th>Adet</th>
                    <th>Not</th>
                  </tr>
                </thead>
                <tbody id="count-rows-body"><tr><td colspan="4">Henuz sayim girisi yok.</td></tr></tbody>
              </table>
            </div>
          </article>
        </section>
      </div>
    </section>

    <aside class="panel panel-side-detail panel-count-side" aria-labelledby="count-side-title">
      <div class="panel-head panel-head--tight panel-head--with-action">
        <div>
          <h2 id="count-side-title">Sayim ozeti</h2>
          <p>Kisa karar paneli</p>
        </div>
        <button type="button" class="mini-action" data-detail-toggle>Detayi gizle</button>
      </div>

      <div class="detail-card">
        <section class="detail-section detail-section--tight detail-section--first">
          <h3>Bu sayim ne verir?</h3>
          <ul class="compact-list">
            <li>Eldeki stok sistemle uyumlu mu</li>
            <li>Eksik gorunen urunler hangileri</li>
            <li>Beklenmeyen urun var mi</li>
          </ul>
        </section>

        <section class="detail-section detail-section--tight">
          <h3>Operator notu</h3>
          <p>Sayim tamamlaninca farklar hareket defterine sayim duzeltmesi olarak yazilir.</p>
        </section>

        <section class="detail-section detail-section--tight">
          <h3>Hizli aksiyon</h3>
          <div class="action-stack">
            <a class="row-action" href="./finder.html">Eksikleri incele</a>
            <a class="row-action row-action--muted" href="./stocks.html">Stoklara don</a>
          </div>
        </section>
      </div>
    </aside>
  `;
}
