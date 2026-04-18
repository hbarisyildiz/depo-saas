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
      rfidState: 'Bagli',
      lastInboundAt: 'Bugun 08:20',
      lastOutboundAt: 'Kayit yok',
      note: 'Bu urun en son Ilac dolabi alaninda gorulmus. Canli sinyal takibi gerekiyorsa mobil terminalde urun bulma akisina gecilmelidir.',
    },
    {
      id: 'vet-114',
      product: 'Kedi vitamin damlasi',
      lastSeenLocation: 'Ana raf',
      seenAt: 'Bugun 09:15',
      freshnessLabel: 'Guncel',
      freshnessTone: 'ok',
      rfidState: 'Bagli',
      lastInboundAt: 'Bugun 09:15',
      lastOutboundAt: 'Kayit yok',
      note: 'Kayitlar guncel. Urun son gorulen alanda gorunuyor.',
    },
    {
      id: 'srf-104',
      product: 'Serum seti',
      lastSeenLocation: 'Arka oda',
      seenAt: 'Dun 14:08',
      freshnessLabel: 'Eski',
      freshnessTone: 'warn',
      rfidState: 'Hazir degil',
      lastInboundAt: 'Dun 10:05',
      lastOutboundAt: 'Dun 14:08',
      note: 'Son gorulme kaydi eski. Gerekirse hizli sayim veya stok karti uzerinden kontrol edilmeli.',
    },
  ],
};
