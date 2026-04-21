window.DepoSaas = window.DepoSaas || {};

window.DepoSaas.stockTraceModel = {
  productName: 'Ates dusurucu surup',
  productCode: 'ILC-001',
  subtitle: 'Stok karti, son gorulme izi ve kritik tarih ozeti',
  summary: [
    { label: 'Mevcut adet', value: '124' },
    { label: 'Alan ozeti', value: 'Ilac dolabi agirlikli' },
    { label: 'Son iz ozeti', value: 'Bugun 10:42' },
    { label: 'RFID dagilimi', value: '24 / 100' },
  ],
  criticalDates: [
    { label: 'Son giris', value: 'Bugun 08:20' },
    { label: 'Son cikis', value: 'Kayit yok' },
    { label: 'Ilk kayit', value: '03.04.2026 09:12' },
    { label: 'Bulunamama suresi', value: 'Yok' },
  ],
  notes: [
    'Bu ekran tek bir birimi degil, secili urunun stok ozetini gosterir.',
    'Son iz ozeti, bu urune ait en guncel RFID veya stok hareketi bilgisidir.',
    'Tek tek fiziksel birimleri gormek icin Tekil stok ekranina gecilmelidir.',
  ],
  timeline: [
    { time: 'Bugun 10:42', note: 'Bu urune ait en guncel iz kaydi Ilac dolabi baglaminda alindi.' },
    { time: 'Bugun 08:20', note: 'Stok girisi kaydi tamamlandi.' },
    { time: 'Dun 17:05', note: 'Hizli sayimda urun beklenen adetle eslesti.' },
    { time: '03.04.2026 09:12', note: 'Urun ilk kez sisteme alindi ve barkod eslemesi yapildi.' },
  ],
  side: {
    bullets: ['Stok ozeti', 'Son iz ozeti', 'Tekil birimlere gecis'],
    note: 'Bu ekran urun bazli stok ozetidir. Tek tek RFID/EPC takibi Tekil stok ekraninda calisir.',
  },
};
