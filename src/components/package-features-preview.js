window.DepoSaas = window.DepoSaas || {};

const featureLabels = {
  mobileEnabled: 'Mobil kullanim',
  multiWarehouse: 'Coklu depo',
  gateFlows: 'Gate akislari',
  userManagement: 'Kullanici yonetimi',
  shipmentValidation: 'Sevkiyat dogrulama',
  advancedReporting: 'Gelismis raporlama',
  apiIntegration: 'API / entegrasyon',
  itemFinder: 'Urun bul',
};

function summarizeOutcome(model) {
  const openFeatures = Object.entries(model.overrides)
    .filter(([, enabled]) => enabled)
    .map(([key]) => featureLabels[key]);
  if (openFeatures.length <= 3) return `${openFeatures.join(', ')} acik kalir`;
  return `${openFeatures.slice(0, 3).join(', ')} ve diger secili yetenekler acik kalir`;
}

function renderFeatureList(model) {
  return Object.entries(model.overrides)
    .filter(([, enabled]) => enabled)
    .map(([key]) => `<li>${featureLabels[key]}</li>`)
    .join('');
}

window.DepoSaas.renderPackageFeaturesPreview = function renderPackageFeaturesPreview(model) {
  return `
    <section class="detail-section detail-section--tight detail-section--first">
      <h3>Yeni durum</h3>
      <div class="detail-grid detail-grid--single">
        <article class="detail-metric"><span>Paket</span><strong>${model.packageType}</strong></article>
        <article class="detail-metric"><span>Profil</span><strong>${model.deploymentProfile}</strong></article>
        <article class="detail-metric"><span>Pratik sonuc</span><strong>${summarizeOutcome(model)}</strong></article>
      </div>
    </section>
    <section class="detail-section detail-section--tight">
      <h3>Acik kalacak yetenekler</h3>
      <ul class="compact-list compact-list--badges compact-list--single">${renderFeatureList(model)}</ul>
    </section>
    <section class="detail-section detail-section--tight">
      <h3>Owner notu</h3>
      <p>${model.ownerReason || 'Degisiklik nedeni eklenmedi.'}</p>
    </section>
  `;
};
