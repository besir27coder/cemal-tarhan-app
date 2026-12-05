# Aşama 2: Sitede yapılacak altyapı (Lovable'a verilecek komut)

Aşağıdaki metni Lovable'ın sohbet kutusuna yapıştırın. Veritabanı değişikliklerini Lovable yapmalı.

---

Mobil uygulama için müşteri altyapısı ekle. Mevcut sipariş, fiyat ve stok kurallarını (place_catalog_order, RLS, yönetici rolleri) değiştirme.

1. Müşteri hesapları: Supabase Auth ile e-posta + şifre ve e-posta kodu ile giriş. `customer_profiles` tablosu (user_id PK → auth.users, ad, telefon, created_at). Her müşteri yalnızca kendi satırını okuyup güncelleyebilsin (RLS).
2. Kayıtlı adresler: `customer_addresses` (id, user_id, baslik, ad, tel, il, ilce, adres, varsayilan). RLS: yalnızca sahibi.
3. Sipariş geçmişi: `orders` tablosuna nullable `customer_id` ekle. place_catalog_order, payload içinde geçerli bir oturumdan gelen customer_id'yi kaydetsin (sunucu tarafında oturumdan alınmalı, istemciden gelen id'ye güvenme). Müşteri yalnızca kendi siparişlerini ve durumlarını okuyabilsin.
4. Favoriler: `customer_favorites` (user_id, product_id, created_at, PK(user_id, product_id)). RLS: yalnızca sahibi.
5. Stok alarmı: `stock_alerts` (id, product_id, size, user_id nullable, push_token nullable, created_at, notified_at). Bir ürünün o numarasının stoğu 0'dan büyüğe çıktığında bildirilmemiş alarmlara Expo push bildirimi gönder ve notified_at'i doldur.
6. Bildirim kayıtları: `push_tokens` (token PK, user_id nullable, platform, created_at, last_seen_at). Uygulama açılışta token'ı kaydeder (giriş yapmadan da).
7. Bildirim gönderimi: Expo Push API (https://exp.host/--/api/v2/push/send) ile; sipariş durumu "kargoda" veya "teslim" olduğunda siparişin müşterisine bildirim gönder. Yönetim paneline "Kampanya bildirimi gönder" ekranı ekle (başlık, metin, isteğe bağlı ürün linki), yalnızca admin rolü kullanabilsin.
8. Barkod: `products` tablosuna nullable `barcode` (GTIN, benzersiz) alanı ekle, panelde ürün formuna barkod girişi koy. `/api/app/catalog` yanıtındaki ürünlere `barcode` alanını ekle.
9. Hesap silme: App Store kuralı gereği müşterinin hesabını ve kişisel verilerini silen bir işlem ekle (siparişler muhasebe için kalsın ama kişisel bilgiler anonimleşsin).
10. Uygulama için oturum gerektiren uç noktaları `/api/app/*` altında, `Authorization: Bearer <supabase access token>` başlığıyla doğrulayarak sun.

---
