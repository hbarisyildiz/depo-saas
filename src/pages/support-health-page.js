window.DepoSaas = window.DepoSaas || {};

const supportHealthModel = window.DepoSaas.supportHealthModel;
const renderSupportHealthPage = window.DepoSaas.renderSupportHealthPage;
const mount = document.getElementById('support-health-page');

(function init() {
  mount.innerHTML = renderSupportHealthPage(supportHealthModel);
})();
