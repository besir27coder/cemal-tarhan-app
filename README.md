# Cemal Tarhan mobil uygulaması

iPhone ve Android için Cemal Tarhan Collection mağaza uygulaması (Expo / React Native).
Ürünler, fiyatlar, stok ve siparişler web sitesiyle aynı veritabanından gelir; uygulama yalnızca
sitenin `/api/app/*` uç noktalarıyla konuşur ve hiçbir veritabanı anahtarı içermez.

## Sürüm 1 (bu depo)
- Keşfet: kampanya bandı, öne çıkanlar, arama, sıralama ve marka filtreleri
- Kategoriler: yalnızca ürünü olan kategoriler (sitedekiyle aynı mantık)
- Ürün sayfası: fotoğraf galerisi, numara seçimi, stok kontrolü, paylaş, favori
- Favoriler (cihazda saklanır), sepet, kargo ve indirim hesabı
- Ödeme: kapıda ödeme, il/ilçe seçimi, sözleşme metinleri, sipariş onayı
- Hesabım: 7/24 destek, WhatsApp, mağaza yol tarifi, iade politikası

## Sonraki aşamalar
Üyelik, sipariş geçmişi, sunucuda favoriler, stok alarmı, bildirimler ve barkodla arama için
önce sitede veritabanı değişiklikleri gerekiyor: bkz. `docs/lovable-backend.md`.

## Geliştirme
```bash
npm install
npx expo install --fix   # Expo SDK ile uyumlu paket sürümlerini hizalar
npx expo start           # Expo Go ile telefonda deneyin
```

## Derleme ve mağazalar (EAS)
```bash
npm install -g eas-cli
eas login
eas init                       # projeyi Expo hesabına bağlar (app.json'a projectId yazar)
eas build --profile preview    # telefona kurulacak deneme sürümü
eas build --profile production --platform all
eas submit --platform ios      # App Store Connect
eas submit --platform android  # Google Play Console
```
iPhone derlemesi Expo'nun bulutunda yapılır; Mac gerekmez. Apple Developer ve Google Play
hesapları yayın için zorunludur.

## Kimlikler
- iOS bundle id: `com.cemaltarhan.app`
- Android package: `com.cemaltarhan.app`
- Derin bağlantı: `cemaltarhan://` ve `https://cemaltarhan.com/urun/...`

Tasarım ve geliştirme: MBD Sanal Manajerlik ve Reklamcılık Anonim Şirketi
