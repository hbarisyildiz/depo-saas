import { escapeHtml } from '../../lib/html';

/** Urun bazli son iz kaydi. Canli veriler Faz 3 RFID dilimiyle gelecek. */
export interface FinderRecord {
  id: string;
  product: string;
  lastSeenLocation: string;
  seenAt: string;
  freshnessLabel: string;
  freshnessTone: 'ok' | 'warn' | 'soft';
  rfidState: string;
  lastInboundAt: string;
  lastOutboundAt: string;
  note: string;
}

export function renderFinderLayout(): string {
  return `
    <section class="panel panel-main-detail panel-finder-main" aria-labelledby="finder-title">
      <div class="panel-head panel-head--tight">
        <div>
          <h2 id="finder-title">Urun izi</h2>
          <p>Urun bazli son iz ozetini goster; tek tek fiziksel birimler Tekil stok ekraninda izlenir</p>
        </div>
        <div class="panel-meta">Son iz kayitlari</div>
      </div>

      <div class="products-toolbar finder-toolbar">
        <input type="text" value="" placeholder="Urun adi, kod veya barkod ara" />
        <select aria-label="Alan filtresi">
          <option>Tum alanlar</option>
          <option>Ilac dolabi</option>
          <option>Ana raf</option>
          <option>Arka oda</option>
        </select>
        <button type="button" class="toolbar-button">Ara</button>
      </div>

      <div class="detail-page-body finder-body">
        <section class="detail-block">
          <div class="block-head">
            <h3>Son gorulen kayitlar</h3>
          </div>
          <div class="signal-table-wrap">
            <table class="compact-table">
              <thead>
                <tr>
                  <th>Urun</th>
                  <th>Son gorulen yer</th>
                  <th>Zaman</th>
                  <th>Durum</th>
                </tr>
              </thead>
              <tbody id="finder-body-rows"></tbody>
            </table>
          </div>
        </section>
      </div>
    </section>

    <aside class="panel panel-side-detail panel-finder-side" aria-labelledby="finder-side-title">
      <div class="panel-head panel-head--tight panel-head--with-action">
        <div>
          <h2 id="finder-side-title">Secili urun</h2>
          <p>Yorum ve yonlendirme</p>
        </div>
        <button type="button" class="mini-action" data-detail-toggle>Detayi gizle</button>
      </div>
      <div class="detail-card" id="finder-side-card"></div>
    </aside>
  `;
}

export function renderFinderRows(items: FinderRecord[], selectedId: string | null): string {
  return items
    .map(
      (item) => `
        <tr data-finder-id="${escapeHtml(item.id)}" class="${item.id === selectedId ? 'is-selected' : ''}">
          <td>${escapeHtml(item.product)}</td>
          <td>${escapeHtml(item.lastSeenLocation)}</td>
          <td>${escapeHtml(item.seenAt)}</td>
          <td><span class="status-pill ${escapeHtml(item.freshnessTone)}">${escapeHtml(item.freshnessLabel)}</span></td>
        </tr>
      `,
    )
    .join('');
}

export function renderFinderSide(item: FinderRecord): string {
  const productQuery = '?productId=' + encodeURIComponent(item.id);
  return `
    <section class="detail-section detail-section--tight detail-section--first">
      <h3>${escapeHtml(item.product)}</h3>
      <div class="detail-grid detail-grid--single">
        <article class="detail-metric">
          <span>Son gorulen yer</span>
          <strong>${escapeHtml(item.lastSeenLocation)}</strong>
        </article>
        <article class="detail-metric">
          <span>Son gorulme</span>
          <strong>${escapeHtml(item.seenAt)}</strong>
        </article>
        <article class="detail-metric">
          <span>RFID politikasi</span>
          <strong>${escapeHtml(item.rfidState)}</strong>
        </article>
        <article class="detail-metric">
          <span>Son giris</span>
          <strong>${escapeHtml(item.lastInboundAt)}</strong>
        </article>
        <article class="detail-metric">
          <span>Son cikis</span>
          <strong>${escapeHtml(item.lastOutboundAt)}</strong>
        </article>
      </div>
    </section>

    <section class="detail-section detail-section--tight">
      <h3>Web yorumu</h3>
      <p>${escapeHtml(item.note)}</p>
    </section>

    <section class="detail-section detail-section--tight">
      <h3>Hizli aksiyon</h3>
      <div class="action-stack">
        <a class="row-action" href="./stock-trace.html${productQuery}">Stok kartini ac</a>
        <a class="row-action row-action--muted" href="./unique-stock.html${productQuery}">Tekil stoklari ac</a>
        <a class="row-action row-action--muted" href="./quick-count.html">Hizli sayimi ac</a>
      </div>
    </section>
  `;
}
