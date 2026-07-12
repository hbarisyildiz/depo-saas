window.DepoSaas = window.DepoSaas || {};

window.DepoSaas.stockTraceModels = {
  'ilc-001': {
    productId: 'ilc-001',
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
  },
  'vet-114': {
    productId: 'vet-114',
    productName: 'Kedi vitamin damlasi',
    productCode: 'VET-114',
    subtitle: 'Stok karti, alan ozeti ve son hareket yorumu',
    summary: [
      { label: 'Mevcut adet', value: '48' },
      { label: 'Alan ozeti', value: 'Ana raf agirlikli' },
      { label: 'Son iz ozeti', value: 'Bugun 09:15' },
      { label: 'RFID dagilimi', value: '18 / 30' },
    ],
    criticalDates: [
      { label: 'Son giris', value: 'Bugun 09:15' },
      { label: 'Son cikis', value: 'Kayit yok' },
      { label: 'Ilk kayit', value: '11.04.2026 11:00' },
      { label: 'Bulunamama suresi', value: 'Yok' },
    ],
    notes: [
      'Urun stokta aktif ve alan ozeti guncel gorunuyor.',
      "RFID'li ve RFID'siz birimler birlikte ilerliyor.",
      'Tekil kontrol gerekirse urun bazli yorum yerine Tekil stok ekrani kullanilmali.',
    ],
    timeline: [
      { time: 'Bugun 09:15', note: 'Ana raf baglaminda son hareket bilgisi guncellendi.' },
      { time: 'Dun 16:40', note: 'Manuel stok kontrolunde adet uyumu goruldu.' },
      { time: '14.04.2026 13:10', note: 'Yeni parti girisi kayda alindi.' },
    ],
    side: {
      bullets: ['Urun seviyesi ozet', 'RFID dagilimi', 'Tekil stok gecisi'],
      note: 'Bu ekran urun kartinin operasyonel stok yorumunu verir; fiziksel birimler ayri ekranda izlenir.',
    },
  },
  'srf-022': {
    productId: 'srf-022',
    productName: 'Eldiven kutusu',
    productCode: 'SRF-022',
    subtitle: 'Stok karti, dikkat gereken sinyaller ve son hareket ozeti',
    summary: [
      { label: 'Mevcut adet', value: '16' },
      { label: 'Alan ozeti', value: 'Arka oda agirlikli' },
      { label: 'Son iz ozeti', value: 'Dun 17:20' },
      { label: 'RFID dagilimi', value: '0 / 16' },
    ],
    criticalDates: [
      { label: 'Son giris', value: 'Dun 17:20' },
      { label: 'Son cikis', value: '08.04.2026 15:50' },
      { label: 'Ilk kayit', value: '29.03.2026 10:18' },
      { label: 'Bulunamama suresi', value: 'Yok' },
    ],
    notes: [
      'Stok seviyesi dusuyor, tekrar tedarik karari gerekebilir.',
      "Bu urunde RFID'siz stok agirlikli calisiyor.",
      'Alan ozeti son hareket baglamidir; tum fiziksel dagilim olarak okunmamali.',
    ],
    timeline: [
      { time: 'Dun 17:20', note: 'Arka oda baglaminda son stok hareketi kaydedildi.' },
      { time: '08.04.2026 15:50', note: 'Kismi cikis islemi tamamlandi.' },
      { time: '29.03.2026 10:18', note: 'Urun ilk kez aktif stoga alindi.' },
    ],
    side: {
      bullets: ['Dikkat gereken stok', 'Alan ozeti', 'Giris cikis aksiyonu'],
      note: 'Bu ekran item-level eksik listesini vermez; sadece urun seviyesinde karar destegi sunar.',
    },
  },
  'srf-104': {
    productId: 'srf-104',
    productName: 'Serum seti',
    productCode: 'SRF-104',
    subtitle: 'Stok karti, sifir stok durumu ve son hareket ozeti',
    summary: [
      { label: 'Mevcut adet', value: '0' },
      { label: 'Alan ozeti', value: '-' },
      { label: 'Son iz ozeti', value: 'Dun 14:08' },
      { label: 'RFID dagilimi', value: '0 / 0' },
    ],
    criticalDates: [
      { label: 'Son giris', value: 'Dun 10:05' },
      { label: 'Son cikis', value: 'Dun 14:08' },
      { label: 'Ilk kayit', value: '18.03.2026 08:42' },
      { label: 'Bulunamama suresi', value: '24 saat+' },
    ],
    notes: [
      'Urun su an stokta gorunmuyor.',
      'Son cikis kaydi mevcut; yeni giris yok.',
      'Tekil stok ekrani ancak bagli fiziksel birim varsa anlamli olur.',
    ],
    timeline: [
      { time: 'Dun 14:08', note: 'Son cikis islemi sonrasinda mevcut adet sifirlandi.' },
      { time: 'Dun 10:05', note: 'Son giris islemi kaydedildi.' },
      { time: '18.03.2026 08:42', note: 'Urun sisteme tanimlandi.' },
    ],
    side: {
      bullets: ['Sifir stok ozeti', 'Son hareket', 'Sonraki giris ihtiyaci'],
      note: 'Bu ekran stokta olmayan urun icin de urun seviyesi gecmis ozetini gostermeye devam eder.',
    },
  },
};

window.DepoSaas.stockTraceModel = window.DepoSaas.stockTraceModels['ilc-001'];
