window.DepoSaas = window.DepoSaas || {};

const customerDetail = window.DepoSaas.customerDetail;
const renderCustomerDetailPage = window.DepoSaas.renderCustomerDetailPage;
const mount = document.getElementById('customer-detail-page');

(function init() {
  mount.innerHTML = renderCustomerDetailPage(customerDetail);
})();
