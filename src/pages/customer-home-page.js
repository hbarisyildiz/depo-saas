window.DepoSaas = window.DepoSaas || {};

(function () {
  const staticModel = window.DepoSaas.customerHomeModel;
  const renderCustomerHomePage = window.DepoSaas.renderCustomerHomePage;

  function formatHomeDate(value) {
    if (!value) return '-';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    return new Intl.DateTimeFormat('tr-TR', {
      day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
    }).format(date);
  }

  function mapDashboardToModel(summary) {
    const tenant =
      window.DepoSaas.auth && window.DepoSaas.auth.getTenant
        ? window.DepoSaas.auth.getTenant()
        : null;

    const warnings = [];
    if (summary.attention.zeroStockCount > 0) {
      warnings.push('Stokta olmayan urun: ' + summary.attention.zeroStockCount + ' kayit.');
    }
    if (summary.today.inCount + summary.today.outCount === 0) {
      warnings.push('Bugun henuz stok hareketi kaydedilmedi.');
    }
    if (!warnings.length) {
      warnings.push('Kritik uyari bulunmuyor.');
    }

    const lastMovement = summary.lastMovement
      ? formatHomeDate(summary.lastMovement.occurredAt) +
        ' - ' + summary.lastMovement.productName +
        (summary.lastMovement.type === 'in' ? ' girisi' : ' cikisi') +
        (summary.lastMovement.locationLabel ? ' (' + summary.lastMovement.locationLabel + ')' : '')
      : 'Henuz hareket kaydi yok.';

    return {
      ...staticModel,
      customerName: tenant ? tenant.name : staticModel.customerName,
      packageType: tenant && tenant.plan ? tenant.plan.toUpperCase() : staticModel.packageType,
      metrics: [
        { label: 'Toplam urun', value: String(summary.totalProducts) },
        { label: 'Toplam stok', value: String(summary.totalStock) },
        {
          label: 'RFID kapsama',
          value:
            summary.rfidSummary.taggedQuantity + ' bagli / ' +
            summary.rfidSummary.manualQuantity + ' bagimsiz',
        },
        {
          label: 'Bugunku islemler',
          value: summary.today.inCount + ' giris / ' + summary.today.outCount + ' cikis',
        },
      ],
      warnings: warnings,
      sideSummary: {
        lastMovement: lastMovement,
        note: staticModel.sideSummary.note,
      },
    };
  }

  async function fetchDashboardModel() {
    const config = window.DepoSaas.apiConfig;
    const auth = window.DepoSaas.auth;
    const token = auth && auth.getToken ? auth.getToken() : null;
    if (!config || !token) return null;

    const response = await fetch(config.baseUrl + '/customer/dashboard-summary', {
      headers: { Accept: 'application/json', Authorization: 'Bearer ' + token },
    });
    if (!response.ok) return null;
    return mapDashboardToModel(await response.json());
  }

  async function initCustomerHomePage() {
    const mount = document.getElementById('customer-home-page');
    if (!mount || !renderCustomerHomePage || !staticModel) return;

    let model = staticModel;
    try {
      const liveModel = await fetchDashboardModel();
      if (liveModel) model = liveModel;
    } catch {
      // API yoksa statik demo model ile acilir (gecis stratejisi)
    }

    mount.innerHTML = renderCustomerHomePage(model);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCustomerHomePage, { once: true });
  } else {
    void initCustomerHomePage();
  }
})();
