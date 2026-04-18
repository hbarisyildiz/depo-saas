window.DepoSaas = window.DepoSaas || {};

window.DepoSaas.stockTraceModel = {
  productName: 'Ates dusurucu surup',
  productCode: 'ILC-001',
  subtitle: 'Stok karti, son gorulme izi ve kritik tarih ozeti',
  summary: [
    { label: 'Mevcut adet', value: '124' },
    { label: 'Son gorulen yer', value: 'Ilac dolabi' },
    { label: 'Son gorulme', value: 'Bugun 10:42' },
    { label: 'RFID', value: 'Bagli' },
  ],
  criticalDates: [
    { label: 'Son giris', value: 'Bugun 08:20' },
    { label: 'Son cikis', value: 'Kayit yok' },
    { label: 'Ilk kayit', value: '03.04.2026 09:12' },
    { label: 'Bulunamama suresi', value: 'Yok' },
  ],
  notes: [
    'Urun depoda ve son gorulme kaydi guncel.',
    'Bu urun icin son cikis kaydi yok.',
    'Sayim ile sistem kaydi su an uyumlu gorunuyor.',
  ],
  timeline: [
    { time: 'Bugun 10:42', note: 'Ilac dolabi alaninda son gorulme kaydi alindi.' },
    { time: 'Bugun 08:20', note: 'Stok girisi kaydi tamamlandi.' },
    { time: 'Dun 17:05', note: 'Hizli sayimda urun beklenen adetle eslesti.' },
    { time: '03.04.2026 09:12', note: 'Urun ilk kez sisteme alindi ve barkod eslemesi yapildi.' },
  ],
  side: {
    bullets: ['Son gorulen yer', 'Son giris / son cikis', 'Ne zamandir bulunamadigi'],
    note: 'Canli sinyal ile urun arama bu ekranda degil; mobil terminal akisinda calisir.',
  },
};
