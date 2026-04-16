window.DepoSaas = window.DepoSaas || {};

window.DepoSaas.renderOnboardingPreview = function renderOnboardingPreview(model) {
  return `
    <div class="detail-grid detail-grid--single">
      <article class="detail-metric">
        <span>Musteri</span>
        <strong>${model.customerName || '-'}</strong>
      </article>
      <article class="detail-metric">
        <span>Paket</span>
        <strong>${model.packageType || '-'}</strong>
      </article>
      <article class="detail-metric">
        <span>Kurulum</span>
        <strong>${model.deploymentProfile || '-'}</strong>
      </article>
      <article class="detail-metric">
        <span>Ilk depo</span>
        <strong>${model.warehouseName || '-'}</strong>
      </article>
    </div>

    <section class="detail-section">
      <h3>Kisa sonuc</h3>
      <ul class="compact-list">
        <li>Starter akislari acilir: stoklar, urunler, giris / cikis.</li>
        <li>${model.packageType === 'ENTERPRISE' ? 'Coklu kurulum potansiyeli acik kalir.' : 'Tek depo yapisi aktif kalir.'}</li>
        <li>Kullanici yonetimi owner tarafinda kalir.</li>
      </ul>
    </section>

    <section class="detail-section">
      <h3>Owner kontrol listesi</h3>
      <ul class="compact-list">
        <li>Ilk admin hesabi olusacak</li>
        <li>Paket ${model.packageType || 'BASIC'} olarak atanacak</li>
        <li>${model.deploymentProfile || 'Basit tek alan'} profili ile kurulum acilacak</li>
      </ul>
    </section>
  `;
};
