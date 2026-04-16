window.DepoSaas = window.DepoSaas || {};

const customerHomeModel = window.DepoSaas.customerHomeModel;
const renderCustomerHomePage = window.DepoSaas.renderCustomerHomePage;
const mount = document.getElementById('customer-home-page');

(function init() {
  mount.innerHTML = renderCustomerHomePage(customerHomeModel);
})();
