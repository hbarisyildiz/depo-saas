window.DepoSaas = window.DepoSaas || {};

const customers = window.DepoSaas.customers || [];
const renderCustomerDetail = window.DepoSaas.renderCustomerDetail;

const body = document.getElementById('customers-body');
const detailCard = document.getElementById('detail-card');
const customerCount = document.getElementById('customer-count');
let selectedId = customers[0] ? customers[0].id : null;

function getSelectedCustomer() {
  return customers.find((customer) => customer.id === selectedId) || customers[0];
}

function renderDetail(customer) {
  detailCard.innerHTML = renderCustomerDetail(customer);
}

function renderRows() {
  body.innerHTML = '';
  customers.forEach((customer) => {
    const row = document.createElement('tr');
    if (customer.id === selectedId) row.classList.add('is-selected');
    row.innerHTML = `
      <td><a href="./customer-detail.html"><strong>${customer.name}</strong></a></td>
      <td>${customer.packageType}</td>
      <td>${customer.profile}</td>
      <td><span class="status-pill ${customer.statusTone}">${customer.status}</span></td>
      <td>${customer.lastActivity}</td>
    `;
    row.addEventListener('click', () => {
      selectedId = customer.id;
      renderRows();
      renderDetail(customer);
    });
    body.appendChild(row);
  });
}

(function init() {
  customerCount.textContent = `${customers.length} musteri`;
  renderRows();
  const selectedCustomer = getSelectedCustomer();
  if (selectedCustomer) renderDetail(selectedCustomer);
})();
