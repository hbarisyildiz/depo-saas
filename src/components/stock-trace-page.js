window.DepoSaas = window.DepoSaas || {};

function renderTraceMetrics(items) {
  return items.map((item) => `<article class="detail-metric"><span>${item.label}</span><strong>${item.value}</strong></article>`).join('');
}

function renderTraceInfoGrid(items) {
  return items.map((item) => `<div><span>${item.label}</span><strong>${item.value}</strong></div>`).join('');
}

function renderTraceList(items) {
  return items.map((item) => `<li>${item}</li>`).join('');
}

function renderTraceTimeline(items) {
  return items
    .map(
      (item) => `
        <div class="timeline-item">
          <strong>${item.time}</strong>
          <p>${item.note}</p>
        </div>
      `,
    )
    .join('');
}

window.DepoSaas.renderStockTracePage = function renderStockTracePage(model) {
  const productQuery = model && model.productId ? '?productId=' + encodeURIComponent(model.productId) : '';
  return `
    <section class="panel panel-main-detail panel-trace-main" aria-labelledby="trace-title">
      <div class="panel-head panel-head--tight">
        <div>
          <h2 id="trace-title">${model.productName}</h2>
          <p>${model.subtitle}</p>
        </div>
        <div class="panel-head-actions">
          <div class="panel-meta">Kod: ${model.productCode}</div>
          <a class="mini-action mini-action--strong" href="./entry-exit.html">Giris / cikis ac</a>
        </div>
      </div>

      <div class="detail-page-body">
        <section class="detail-strip detail-strip--trace">${renderTraceMetrics(model.summary)}</section>

        <section class="detail-columns detail-columns--trace">
          <article class="detail-block">
            <div class="block-head">
              <h3>Kritik tarihler</h3>
            </div>
            <div class="info-grid">${renderTraceInfoGrid(model.criticalDates)}</div>
          </article>

          <article class="detail-block">
            <div class="block-head">
              <h3>Durum yorumu</h3>
            </div>
            <ul class="compact-list">${renderTraceList(model.notes)}</ul>
          </article>
        </section>

        <section class="detail-block">
          <div class="block-head">
            <h3>Son iz akisi</h3>
          </div>
          <div class="timeline-list">${renderTraceTimeline(model.timeline)}</div>
        </section>
      </div>
    </section>

    <aside class="panel panel-side-detail panel-trace-side" aria-labelledby="trace-side-title">
      <div class="panel-head panel-head--tight panel-head--with-action">
        <div>
          <h2 id="trace-side-title">Hizli karar</h2>
          <p>Operasyon icin ozet panel</p>
        </div>
        <button type="button" class="mini-action" data-detail-toggle>Detayi gizle</button>
      </div>

      <div class="detail-card">
        <section class="detail-section detail-section--tight detail-section--first">
          <h3>Bu ekran ne verir?</h3>
          <ul class="compact-list">${renderTraceList(model.side.bullets)}</ul>
        </section>

        <section class="detail-section detail-section--tight">
          <h3>Web siniri</h3>
          <p>${model.side.note}</p>
        </section>

        <section class="detail-section detail-section--tight">
          <h3>Hizli aksiyon</h3>
          <div class="action-stack">
            <a class="row-action" href="./unique-stock.html${productQuery}">Tekil stoklari ac</a>
            <a class="row-action row-action--muted" href="./entry-exit.html">Giris / cikis ac</a>
            <a class="row-action row-action--muted" href="./quick-count.html">Hizli sayimi ac</a>
          </div>
        </section>
      </div>
    </aside>
  `;
};
