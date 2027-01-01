const turkish = new Map(Object.entries({
  series: 'Seri', useCases: 'Kullanım alanları', principle: 'Çalışma prensibi',
  cellType: 'Hücre tipi', capacityConditions: 'Kapasite koşulları', fanSpeed: 'Fan hızı',
  mounting: 'Montaj', insulation: 'Yalıtım', protection: 'Koruma', fanDiameterNote: 'Fan çapı bilgisi',
  gorev: 'Görev', konum: 'Konum', uyumluluk: 'Uyumluluk', baglantiTablasi: 'Bağlantı tablası',
  kanatMalzemeleri: 'Kanat malzemeleri', baglanti: 'Bağlantı', malzeme55Alti: '55 °C altındaki malzeme',
  malzeme55Ustu: '55 °C üzerindeki malzeme', sicaklikEsigi: 'Sıcaklık eşiği',
  tipler: 'Tipler', malzeme: 'Malzeme', kullanimKosulu: 'Kullanım koşulu', amac: 'Amaç',
  tasarim: 'Tasarım', adet: 'Adet', paket: 'Paket', olculer: 'Ölçüler', urunAdi: 'Ürün adı',
  yogunluk: 'Yoğunluk', fonksiyon: 'Fonksiyon', kullanimAlanlari: 'Kullanım alanları',
  avantaj: 'Avantaj', kullanim: 'Kullanım', tipikTesisler: 'Tipik tesisler', bakim: 'Bakım',
  uretim: 'Üretim', sicaklik: 'Sıcaklık', uygunluk: 'Uygunluk', montaj: 'Montaj',
  performans: 'Performans', avantajlar: 'Avantajlar', ayar: 'Ayar', ozellikler: 'Özellikler',
  malzemeSecenekleri: 'Malzeme seçenekleri', govde: 'Gövde',
}));

export function specificationLabel(key: string, locale: string): string {
  if (locale === 'tr') return turkish.get(key) ?? key;
  if (key === 'materialAbove55C') return 'Material above 55 °C';
  if (key === 'materialBelow55C') return 'Material below 55 °C';
  if (!/^[a-z][a-zA-Z]*$/.test(key)) return key;
  return key.charAt(0).toUpperCase() + key.slice(1).replace(/[A-Z]/g, letter => ' ' + letter.toLowerCase());
}
