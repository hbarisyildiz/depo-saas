window.DepoSaas = window.DepoSaas || {};

const onboardingDefaults = window.DepoSaas.onboardingDefaults || {};
const renderOnboardingPreview = window.DepoSaas.renderOnboardingPreview;

const form = document.getElementById('onboarding-form');
const preview = document.getElementById('onboarding-preview');

function buildModel() {
  const formData = new FormData(form);
  return {
    customerName: (formData.get('customerName') || '').toString().trim(),
    tenantCode: (formData.get('tenantCode') || '').toString().trim(),
    packageType: (formData.get('packageType') || '').toString().trim(),
    deploymentProfile: (formData.get('deploymentProfile') || '').toString().trim(),
    warehouseName: (formData.get('warehouseName') || '').toString().trim(),
    setupNote: (formData.get('setupNote') || '').toString().trim(),
    adminName: (formData.get('adminName') || '').toString().trim(),
    adminEmail: (formData.get('adminEmail') || '').toString().trim(),
    temporaryPassword: (formData.get('temporaryPassword') || '').toString().trim(),
    phone: (formData.get('phone') || '').toString().trim(),
  };
}

function render() {
  preview.innerHTML = renderOnboardingPreview(buildModel());
}

function hydrateDefaults() {
  Object.keys(onboardingDefaults).forEach((key) => {
    const field = form.elements.namedItem(key);
    if (field) field.value = onboardingDefaults[key];
  });
}

(function init() {
  hydrateDefaults();
  render();
  form.addEventListener('input', render);
  form.addEventListener('change', render);
})();
