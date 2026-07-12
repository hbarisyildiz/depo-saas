import { escapeHtml } from '../../lib/html';
import type { ProductRfidPolicy, ProductRow } from './products-api';

interface ProductFormSource {
  name: string;
  code: string;
  barcode: string;
  rfidPolicyValue: ProductRfidPolicy;
  category: string;
  unit: string;
}

export function renderProductsLayout(): string {
  return `
    <section class="panel panel-main-detail panel-products-main" aria-labelledby="products-title">
      <div class="panel-head panel-head--tight">
        <div>
          <h2 id="products-title">Urun listesi</h2>
          <p>Urun adi, kod, barkod, kategori, birim ve aktif/arsiv durumu</p>
        </div>
        <div class="panel-head-actions">
          <div class="panel-meta" id="products-total-meta">-</div>
          <button type="button" class="mini-action mini-action--strong" id="products-new">Yeni kart</button>
        </div>
      </div>

      <div class="products-toolbar">
        <input type="text" value="" placeholder="Urun adi, kod veya barkod ara" id="products-search-input" />
        <select id="products-status-filter" aria-label="Durum filtresi">
          <option value="active">Sadece aktif</option>
          <option value="archived">Sadece arsiv</option>
          <option value="all">Tum durumlar</option>
        </select>
      </div>

      <div class="table-wrap table-wrap--compact">
        <table>
          <thead>
            <tr>
              <th>Urun</th>
              <th>Kod</th>
              <th>Kategori</th>
              <th>Durum</th>
            </tr>
          </thead>
          <tbody id="products-body"></tbody>
        </table>
      </div>
    </section>

    <aside class="panel panel-side-detail panel-products-side" aria-labelledby="product-side-title">
      <div class="panel-head panel-head--tight panel-head--with-action">
        <div>
          <h2 id="product-side-title">Secili urun</h2>
          <p>Kart ozeti ve hizli duzenleme</p>
        </div>
        <button type="button" class="mini-action" data-detail-toggle>Detayi gizle</button>
      </div>
      <div class="detail-card" id="products-side-card"></div>
    </aside>
  `;
}

export function renderProductsRows(items: ProductRow[], selectedId: string | null): string {
  return items
    .map(
      (item) => `
        <tr data-product-id="${escapeHtml(item.id)}" class="${item.id === selectedId ? 'is-selected' : ''}">
          <td><strong>${escapeHtml(item.name)}</strong></td>
          <td>${escapeHtml(item.code)}</td>
          <td>${escapeHtml(item.category ?? '-')}</td>
          <td><span class="status-pill ${escapeHtml(item.statusTone)}">${escapeHtml(item.status)}</span></td>
        </tr>
      `,
    )
    .join('');
}

function selectedAttr(value: ProductRfidPolicy, expected: ProductRfidPolicy): string {
  return value === expected ? 'selected' : '';
}

export function renderProductSide(product: ProductRow | null, mode: 'edit' | 'create'): string {
  const isCreate = mode === 'create' || product === null;

  let source: ProductFormSource;
  let header: string;
  let actionExtra: string;

  if (isCreate || product === null) {
    source = { name: '', code: '', barcode: '', rfidPolicyValue: 'optional', category: '', unit: 'adet' };
    header = '<h3>Yeni urun karti</h3>';
    actionExtra = '';
  } else {
    source = {
      name: product.name,
      code: product.code,
      barcode: product.barcode ?? '',
      rfidPolicyValue: product.rfidPolicyValue,
      category: product.category ?? '',
      unit: product.unit,
    };
    const productQuery = '?productId=' + encodeURIComponent(product.id);
    header = `
      <h3>${escapeHtml(product.name)}</h3>
      <div class="detail-grid detail-grid--single">
        <article class="detail-metric"><span>Urun kodu</span><strong>${escapeHtml(product.code)}</strong></article>
        <article class="detail-metric"><span>Barkod</span><strong>${escapeHtml(product.barcode || '-')}</strong></article>
        <article class="detail-metric"><span>RFID politikasi</span><strong>${escapeHtml(product.rfidPolicy)}</strong></article>
        <article class="detail-metric"><span>Kategori</span><strong>${escapeHtml(product.category || '-')}</strong></article>
        <article class="detail-metric"><span>Birim</span><strong>${escapeHtml(product.unit)}</strong></article>
      </div>
    `;
    actionExtra = `
      <a class="row-action row-action--muted" href="./stock-trace.html${productQuery}">Stok detayini ac</a>
      <button type="button" class="row-action row-action--muted" id="product-archive">${product.statusValue === 'archived' ? 'Aktife al' : 'Arsive al'}</button>
    `;
  }

  return `
    <section class="detail-section detail-section--tight detail-section--first">
      ${header}
    </section>

    <section class="detail-section detail-section--tight">
      <h3>${isCreate ? 'Kart bilgileri' : 'Karti duzenle'}</h3>
      <div class="field-grid field-grid--dense">
        <label>
          Urun adi
          <input id="product-form-name" value="${escapeHtml(source.name)}" placeholder="Urun adi" maxlength="200" />
        </label>
        <label>
          Urun kodu
          <input id="product-form-code" value="${escapeHtml(source.code)}" placeholder="URN-001" maxlength="64" />
        </label>
      </div>
      <div class="field-grid field-grid--dense">
        <label>
          Barkod
          <input id="product-form-barcode" value="${escapeHtml(source.barcode)}" placeholder="869..." maxlength="64" />
        </label>
        <label>
          RFID politikasi
          <select id="product-form-rfid">
            <option value="optional" ${selectedAttr(source.rfidPolicyValue, 'optional')}>Opsiyonel</option>
            <option value="none" ${selectedAttr(source.rfidPolicyValue, 'none')}>Yok</option>
            <option value="required" ${selectedAttr(source.rfidPolicyValue, 'required')}>Zorunlu</option>
          </select>
        </label>
      </div>
      <div class="field-grid field-grid--dense">
        <label>
          Kategori
          <input id="product-form-category" value="${escapeHtml(source.category)}" placeholder="Kategori" maxlength="100" />
        </label>
        <label>
          Birim
          <input id="product-form-unit" value="${escapeHtml(source.unit)}" placeholder="adet" maxlength="30" />
        </label>
      </div>
      <div class="panel-meta" id="products-status-msg" role="status" style="min-height: 20px; margin-top: 8px;"></div>
    </section>

    <section class="detail-section detail-section--tight">
      <h3>Hizli aksiyon</h3>
      <div class="action-stack">
        <button type="button" class="row-action" id="product-save">${isCreate ? 'Karti olustur' : 'Degisiklikleri kaydet'}</button>
        ${actionExtra}
      </div>
    </section>
  `;
}
