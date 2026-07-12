import { escapeHtml } from '../../lib/html';

// Faz 3 (RFID/EPC dilimi) gelene kadar tekil kayit yok: yeni arayuzde sahte demo
// veri gostermiyoruz, bunun yerine durust bir bos-state mesaji gosteriyoruz.
const EMPTY_ROW_MESSAGE =
  'Tekil (EPC) kayitlar RFID katmaniyla birlikte gelecek. ' +
  'RFID cihazlari devreye alininca fiziksel birimler burada listelenecek.';

const EMPTY_SIDE_MESSAGE = 'Tekil birim takibi RFID katmaniyla aktiflesecek.';

export interface UniqueStockLayoutOptions {
  /** Secili urun varsa stok ozetine geri donus baglantisi o urunu tasir. */
  stockSummaryHref: string;
}

export function renderUniqueStockLayout(options: UniqueStockLayoutOptions): string {
  return `
    <section class="panel panel-main-detail panel-units-main" aria-labelledby="units-title">
      <div class="panel-head panel-head--tight">
        <div>
          <h2 id="units-title">Tekil birim listesi</h2>
          <p>Her fiziksel stok birimini ayri satirda gor, filtrele ve secili birimin detayina in</p>
        </div>
        <div class="panel-head-actions">
          <div class="panel-meta">Toplam 0 tekil kayit</div>
          <a class="mini-action mini-action--strong" href="${escapeHtml(options.stockSummaryHref)}">Stok ozetine don</a>
        </div>
      </div>

      <div class="products-toolbar units-toolbar">
        <input
          type="text"
          id="unique-stock-product-search"
          list="unique-stock-product-options"
          value=""
          placeholder="Urun ara veya yaz"
        />
        <datalist id="unique-stock-product-options"></datalist>
        <input
          type="text"
          id="unique-stock-rfid-filter"
          list="unique-stock-rfid-options"
          value=""
          placeholder="Izleme tipi ara"
        />
        <datalist id="unique-stock-rfid-options">
          <option value="RFID"></option>
          <option value="RFID yok"></option>
        </datalist>
        <input
          type="text"
          id="unique-stock-area-filter"
          list="unique-stock-area-options"
          value=""
          placeholder="Alan ara"
        />
        <datalist id="unique-stock-area-options"></datalist>
      </div>

      <div class="table-wrap table-wrap--compact">
        <table>
          <thead>
            <tr>
              <th>Urun</th>
              <th>Birim kodu</th>
              <th>Izleme</th>
              <th>Alan</th>
              <th>Son gorulme</th>
              <th>Durum</th>
            </tr>
          </thead>
          <tbody id="unique-stock-body"></tbody>
        </table>
      </div>
    </section>

    <aside class="panel panel-side-detail panel-units-side" aria-labelledby="units-side-title">
      <div class="panel-head panel-head--tight panel-head--with-action">
        <div>
          <h2 id="units-side-title">Secili birim</h2>
          <p>Tekil stok birimi detayi</p>
        </div>
        <button type="button" class="mini-action" data-detail-toggle>Detayi gizle</button>
      </div>
      <div class="detail-card" id="unique-stock-side-card"></div>
    </aside>
  `;
}

export function renderUniqueStockEmptyRow(): string {
  return `<tr><td colspan="6">${EMPTY_ROW_MESSAGE}</td></tr>`;
}

export function renderUniqueStockEmptySide(): string {
  return `
    <section class="detail-section detail-section--tight detail-section--first">
      <h3>Secili birim</h3>
      <p>${EMPTY_SIDE_MESSAGE}</p>
    </section>
  `;
}
