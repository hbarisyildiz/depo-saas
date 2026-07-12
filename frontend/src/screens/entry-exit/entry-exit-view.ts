import { escapeHtml } from '../../lib/html';
import type { EntryRow, EntrySideModel, ProductOption } from './entry-exit-api';

export function renderEntryExitLayout(): string {
  return `
    <section class="panel panel-form panel-entry-main" aria-labelledby="entry-title">
      <div class="panel-head panel-head--tight">
        <div>
          <h2 id="entry-title">Hizli islem</h2>
          <p>Kucuk pakette karmasik belge yerine hizli stok girisi ve cikisi</p>
        </div>
        <div class="panel-head-actions">
          <div class="panel-meta" id="entry-summary-meta"></div>
          <button type="button" class="mini-action mini-action--strong" id="entry-submit">Islemi kaydet</button>
          <button type="button" class="mini-action" data-open-detail>Detayi goster</button>
        </div>
      </div>

      <div class="form-shell">
        <section class="form-section">
          <h3>Islem tipi</h3>
          <div class="segmented-row" id="entry-op-row">
            <button type="button" class="segment is-active" data-op="in">Giris</button>
            <button type="button" class="segment" data-op="out">Cikis</button>
          </div>
        </section>

        <section class="form-section">
          <h3>Urun secimi</h3>
          <div class="field-grid field-grid--dense field-grid--triple">
            <label>
              Urun
              <select id="entry-product-select"><option value="">Yukleniyor...</option></select>
            </label>
            <label>
              Barkod / kod
              <input id="entry-product-code" value="" readonly />
            </label>
            <label>
              Adet
              <input id="entry-quantity" type="number" min="1" step="1" value="1" />
            </label>
          </div>
        </section>

        <section class="form-section">
          <h3>Islem baglami</h3>
          <div class="field-grid field-grid--dense">
            <label>
              Alan
              <select id="entry-area">
                <option value="">Alan secilmedi</option>
                <option>Ilac dolabi</option>
                <option>Ana raf</option>
                <option>Arka oda</option>
              </select>
            </label>
            <label>
              Not
              <input id="entry-note" placeholder="Opsiyonel not" maxlength="500" />
            </label>
          </div>
          <div class="panel-meta" id="entry-status" role="status" style="min-height: 20px; margin-top: 8px;"></div>
        </section>

        <section class="form-section">
          <h3>Satirlar</h3>
          <div class="signal-table-wrap">
            <table class="compact-table">
              <thead>
                <tr>
                  <th>Urun</th>
                  <th>Adet</th>
                  <th>Alan</th>
                  <th>Tip</th>
                </tr>
              </thead>
              <tbody id="entry-rows-body"></tbody>
            </table>
          </div>
        </section>
      </div>
    </section>

    <aside class="panel panel-side-detail panel-entry-side" aria-labelledby="entry-side-title">
      <div class="panel-head panel-head--tight panel-head--with-action">
        <div>
          <h2 id="entry-side-title">Islem ozeti</h2>
          <p>Kayit oncesi kisa kontrol</p>
        </div>
        <button type="button" class="mini-action" data-detail-toggle>Detayi gizle</button>
      </div>
      <div class="detail-card" id="entry-side-card"></div>
    </aside>
  `;
}

export function renderProductOptions(products: ProductOption[]): string {
  return products
    .map(
      (product) =>
        `<option value="${escapeHtml(product.id)}">${escapeHtml(product.name)} (${escapeHtml(product.productCode)})</option>`,
    )
    .join('');
}

export function renderEntryRows(items: EntryRow[]): string {
  return items
    .map(
      (item) => `
        <tr data-entry-row-id="${escapeHtml(item.id)}">
          <td>${escapeHtml(item.product)}</td>
          <td>${escapeHtml(item.quantityLabel)}</td>
          <td>${escapeHtml(item.area)}</td>
          <td>${escapeHtml(item.typeLabel)}</td>
        </tr>
      `,
    )
    .join('');
}

export function renderEntrySide(model: EntrySideModel): string {
  return `
    <section class="detail-section detail-section--tight detail-section--first">
      <h3>Toplam satir</h3>
      <div class="detail-grid detail-grid--single">
        <article class="detail-metric">
          <span>Satir sayisi</span>
          <strong>${escapeHtml(model.lineCount)}</strong>
        </article>
        <article class="detail-metric">
          <span>Toplam adet</span>
          <strong>${escapeHtml(model.totalQuantity)}</strong>
        </article>
        <article class="detail-metric">
          <span>Islem tipi</span>
          <strong>${escapeHtml(model.operationType)}</strong>
        </article>
      </div>
    </section>

    <section class="detail-section detail-section--tight">
      <h3>Not</h3>
      <p>${escapeHtml(model.note)}</p>
    </section>

    <section class="detail-section detail-section--tight">
      <h3>Hizli aksiyon</h3>
      <div class="action-stack">
        <button type="button" class="row-action" data-demo-action="Yeni satir eklendi.">Satir ekle</button>
        <button type="button" class="row-action row-action--muted" data-demo-action="Form temizlendi.">Formu temizle</button>
      </div>
    </section>
  `;
}
