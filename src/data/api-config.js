window.DepoSaas = window.DepoSaas || {};

(function () {
  // Dev varsayilani; deploy'da bu dosya ortam bazli uretilecek (ROADMAP Faz 2).
  const baseUrl = 'http://localhost:3001';

  window.DepoSaas.apiConfig = {
    baseUrl: baseUrl,
    loginUrl: baseUrl + '/auth/login',
    stockSummaryUrl: baseUrl + '/inventory/stock-summary',
  };
})();
