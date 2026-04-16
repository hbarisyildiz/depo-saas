window.DepoSaas = window.DepoSaas || {};

window.DepoSaas.packageFeaturesModel = {
  packageType: 'STANDARD',
  deploymentProfile: 'Lokasyonlu kucuk depo',
  warehouseLimit: '1',
  deviceLimit: '4',
  userLimit: '5',
  ownerReason: 'Yeni terminal talebi nedeniyle cihaz limiti artis ve kullanici yonetimi acik kalacak',
  overrides: {
    mobileEnabled: true,
    multiWarehouse: false,
    gateFlows: false,
    userManagement: true,
    shipmentValidation: true,
    advancedReporting: false,
    apiIntegration: false,
    itemFinder: true,
  },
};
