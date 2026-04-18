window.DepoSaas = window.DepoSaas || {};

window.DepoSaas.customerHomeModel = {
  customerName: 'Nova Eczanesi',
  packageType: 'BASIC',
  subtitle: 'Kucuk paket musteri icin stok odakli sade acilis ekrani',
  metrics: [
    { label: 'Toplam urun', value: '684' },
    { label: 'Toplam stok', value: '9.420' },
    { label: 'RFID kapsama', value: '312 bagli / 372 bagimsiz' },
  ],
  quickLinks: [
    { label: 'Stoklar', href: './stocks.html', note: 'Eldeki urunleri ac' },
    { label: 'Tekil stok', href: './unique-stock.html', note: 'Fiziksel birimleri ayri listele' },
    { label: 'Urunler', href: './products.html', note: 'Kartlari ve barkodu yonet' },
    { label: 'Giris / cikis', href: './entry-exit.html', note: 'Hizli islem kaydi ac' },
    { label: 'Hizli sayim', href: './quick-count.html', note: 'Alan dogrulamasi yap' },
    { label: 'Son gorulme', href: './finder.html', note: 'Son iz ve konumu kontrol et' },
  ],
  warnings: [
    'Bulunamayan urun: 4 kayit icin son gorulme eski.',
    'Sayim rutini: bugun planli kontrol henuz baslamadi.',
    'Stok girisi: sabah gelen urunler bekliyor.',
  ],
  sideSummary: {
    lastMovement: 'Bugun 10:42 - Ilac dolabi giris kaydi tamamlandi.',
    note: 'Bu ekran alarm degil, ilk bakis karari verir. Detaya ihtiyac olursa soldaki akislara gecilir.',
  },
};
