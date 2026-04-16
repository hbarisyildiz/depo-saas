window.DepoSaas = window.DepoSaas || {};

window.DepoSaas.customerDetail = {
  tenant: 'narin-kuyumculuk',
  name: 'Narin Kuyumculuk',
  subtitle: 'Customer workspace acik, owner denetiminde izlenen musteri',
  packageType: 'STANDARD',
  deploymentProfile: 'Lokasyonlu kucuk depo',
  status: 'Aktif',
  lastActivity: 'Bugun 13:05',
  setupSummary: [
    { label: 'Depo sayisi', value: '1' },
    { label: 'Kullanici', value: '4' },
    { label: 'Cihaz modeli', value: 'Terminal + barkod + RFID' },
    { label: 'Calisma tipi', value: 'Urun merkezli + saha tarama' },
  ],
  usageSummary: [
    { label: 'Toplam urun karti', value: '1.284' },
    { label: 'RFID bagli urun', value: '842' },
    { label: 'Bugunku hareket', value: '318' },
    { label: 'Son sayim', value: 'Dun 17:20' },
  ],
  ownerNotes: [
    'Urun bulma ozelligi yogun kullaniliyor.',
    'Yeni terminal talebi icin ticari gorusme acik.',
    'Cihaz limiti ust pakete gecis icin uygun gorunuyor.',
  ],
  enabledFeatures: ['Stoklar', 'Urunler', 'Giris / cikis', 'Urun bul', 'Hizli sayim', 'Mobil terminal'],
  riskSummary: 'Su an kritik hata yok. Ticari olarak ust paket potansiyeli var.',
  lastEvent: 'Bugun 13:05 - Musteri sayim modunu tamamladi ve oturumu kapatti.',
};
