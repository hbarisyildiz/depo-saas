window.DepoSaas = window.DepoSaas || {};

function renderMetrics(items) {
  return items.map((item) => `<article class="detail-metric"><span>${item.label}</span><strong>${item.value}</strong></article>`).join('');
}

function renderQuickLinks(items) {
  return items.map((item) => `<a class="launch-card" href="${item.href}"><strong>${item.label}</strong><span>${item.note}</span></a>`).join('');
}

function renderWarnings(items) {
  return items.map((item) => `<li>${item}</li>`).join('');
}

window.DepoSaas.renderCustomerHomePage = function renderCustomerHomePage(model) {
  return `
    <section class="panel panel-main-detail" aria-labelledby="customer-home-title">
      <div class="panel-head panel-head--tight">
        <div><h2 id="customer-home-title">${model.customerName}</h2><p>${model.subtitle}</p></div>
        <div class="panel-head-actions">
          <div class="panel-meta">Paket: ${model.packageType}</div>
          <a class="mini-action mini-action--strong" href="./quick-count.html">Hizli sayim baslat</a>
        </div>
      </div>
      <div class="detail-page-body">
        <section class="detail-strip detail-strip--customer-home">${renderMetrics(model.metrics)}</section>
        <section class="detail-columns detail-columns--customer-home">
          <article class="detail-block"><div class="block-head"><h3>Hizli erisim</h3></div><div class="launch-grid">${renderQuickLinks(model.quickLinks)}</div></article>
          <article class="detail-block"><div class="block-head"><h3>Bugun dikkat gerekenler</h3></div><ul class="compact-list compact-list--dashboard">${renderWarnings(model.warnings)}</ul></article>
        </section>
      </div>
    </section>
    <aside class="panel panel-side-detail" aria-labelledby="customer-side-title">
      <div class="panel-head panel-head--tight panel-head--with-action">
        <div><h2 id="customer-side-title">Gunun ozeti</h2><p>Operatoru yormayan hizli bakis</p></div>
        <button type="button" class="mini-action" data-detail-toggle>Detayi gizle</button>
      </div>
      <div class="detail-card">
        <section class="detail-section detail-section--tight detail-section--first"><h3>Son hareket</h3><p>${model.sideSummary.lastMovement}</p></section>
        <section class="detail-section detail-section--tight"><h3>Kullanim notu</h3><p>${model.sideSummary.note}</p></section>
      </div>
    </aside>
  `;
};
