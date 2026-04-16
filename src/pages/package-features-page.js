window.DepoSaas = window.DepoSaas || {};

const customerDetail = window.DepoSaas.customerDetail;
const packageFeaturesModel = window.DepoSaas.packageFeaturesModel;
const renderPackageFeaturesPreview = window.DepoSaas.renderPackageFeaturesPreview;

const heading = document.getElementById('package-title');
const subtitle = document.getElementById('package-subtitle');
const tenantMeta = document.getElementById('package-tenant-meta');
const form = document.getElementById('package-features-form');
const preview = document.getElementById('package-preview-body');

function hydrateHeader() {
  heading.textContent = customerDetail.name;
  subtitle.textContent = 'Paket secimi ve musteri bazli yetenek override alani';
  tenantMeta.textContent = `Tenant: ${customerDetail.tenant}`;
}

function hydrateDefaults() {
  form.elements.namedItem('packageType').value = packageFeaturesModel.packageType;
  form.elements.namedItem('deploymentProfile').value = packageFeaturesModel.deploymentProfile;
  form.elements.namedItem('warehouseLimit').value = packageFeaturesModel.warehouseLimit;
  form.elements.namedItem('deviceLimit').value = packageFeaturesModel.deviceLimit;
  form.elements.namedItem('userLimit').value = packageFeaturesModel.userLimit;
  form.elements.namedItem('ownerReason').value = packageFeaturesModel.ownerReason;
  Object.keys(packageFeaturesModel.overrides).forEach((key) => {
    const field = form.elements.namedItem(key);
    if (field) field.checked = packageFeaturesModel.overrides[key];
  });
}

function buildModel() {
  return {
    packageType: form.elements.namedItem('packageType').value,
    deploymentProfile: form.elements.namedItem('deploymentProfile').value,
    warehouseLimit: form.elements.namedItem('warehouseLimit').value,
    deviceLimit: form.elements.namedItem('deviceLimit').value,
    userLimit: form.elements.namedItem('userLimit').value,
    ownerReason: form.elements.namedItem('ownerReason').value,
    overrides: {
      mobileEnabled: form.elements.namedItem('mobileEnabled').checked,
      multiWarehouse: form.elements.namedItem('multiWarehouse').checked,
      gateFlows: form.elements.namedItem('gateFlows').checked,
      userManagement: form.elements.namedItem('userManagement').checked,
      shipmentValidation: form.elements.namedItem('shipmentValidation').checked,
      advancedReporting: form.elements.namedItem('advancedReporting').checked,
      apiIntegration: form.elements.namedItem('apiIntegration').checked,
      itemFinder: form.elements.namedItem('itemFinder').checked,
    },
  };
}

function render() {
  preview.innerHTML = renderPackageFeaturesPreview(buildModel());
}

(function init() {
  hydrateHeader();
  hydrateDefaults();
  render();
  form.addEventListener('input', render);
  form.addEventListener('change', render);
})();
