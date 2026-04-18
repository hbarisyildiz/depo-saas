window.DepoSaas = window.DepoSaas || {};

const quickCountFallbackModel = {
  sessionLabel: 'Oturum: Bugun 14:20',
  metrics: [{ label: 'Sayilan', value: '148' }],
  settings: { area: 'Ilac dolabi', mode: 'Hizli kontrol', source: 'Terminal' },
  rows: [{ status: 'Eslesti', tone: 'ok', product: 'Ates dusurucu surup', quantity: '24', note: 'Beklenen adetle uyumlu' }],
  side: { bullets: ['Eldeki stok sistemle uyumlu mu'], note: 'Sayim bittiginde hizli operasyon karari cikmasi hedeflenir.' },
};

const quickCountModel = window.DepoSaas.quickCountModel || quickCountFallbackModel;
const renderQuickCountPage = window.DepoSaas.renderQuickCountPage;

function initQuickCountPage() {
  const mount = document.getElementById('quick-count-page');
  if (!mount || !renderQuickCountPage) return;
  mount.innerHTML = renderQuickCountPage(quickCountModel);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initQuickCountPage, { once: true });
} else {
  initQuickCountPage();
}
