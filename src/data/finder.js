window.DepoSaas = window.DepoSaas || {};

window.DepoSaas.finderModel = {
  searchText: 'Ates dusurucu surup',
  area: 'Tum alanlar',
  records: [
    {
      id: 'ilc-001',
      product: 'Ates dusurucu surup',
      lastSeenLocation: 'Ilac dolabi',
      seenAt: 'Bugun 10:42',
      freshnessLabel: 'Guncel',
      freshnessTone: 'ok',
      rfidState: 'RFID politikasi aktif',
      lastInboundAt: 'Bugun 08:20',
      lastOutboundAt: 'Kayit yok',
      note: 'Bu bilgi secili urune ait son RFID veya stok iz kaydinin ozetidir; tum 124 birimin ayni anda orada oldugu anlami tasimaz. Tek tek fiziksel birimleri gormek icin Tekil stok ekranina gecilmelidir.',
    },
    {
      id: 'vet-114',
      product: 'Kedi vitamin damlasi',
      lastSeenLocation: 'Ana raf',
      seenAt: 'Bugun 09:15',
      freshnessLabel: 'Guncel',
      freshnessTone: 'ok',
      rfidState: 'RFID politikasi aktif',
      lastInboundAt: 'Bugun 09:15',
      lastOutboundAt: 'Kayit yok',
      note: 'Kayitlar guncel. Fiziksel birim bazli iz icin Tekil stok ekranina gecilebilir.',
    },
    {
      id: 'srf-104',
      product: 'Serum seti',
      lastSeenLocation: 'Arka oda',
      seenAt: 'Dun 14:08',
      freshnessLabel: 'Eski',
      freshnessTone: 'warn',
      rfidState: 'RFID politikasi opsiyonel',
      lastInboundAt: 'Dun 10:05',
      lastOutboundAt: 'Dun 14:08',
      note: 'Son gorulme kaydi eski. Gerekirse hizli sayim, stok ozeti veya tekil stok uzerinden kontrol edilmeli.',
    },
  ],
};
