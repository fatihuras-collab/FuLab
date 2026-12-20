# FuLab SEO Platform — Foundation

Bu klasör, mevcut FuLab PHP web sitesinden bağımsız bir SEO ürün alanı ve entegrasyon katmanı başlatır. Mevcut web köküne, SEOVerse veritabanına veya CrawlSEO veritabanına müdahale etmez.

## Mevcut durum

- CrawlSEO, `GET /api/v1/*` altında salt okunur bir API sunar. Bu API, CrawlSEO ayarlarından üretilen bir erişim anahtarıyla çalışır ve yalnızca anahtar sahibinin verilerini okur.
- CrawlSEO'nun normal `/api/sites` uç noktaları NextAuth oturumu gerektirir.
- SEOVerse, TanStack Start `createServerFn` sunucu işlevlerini kullanır. Bunlar genel REST endpoint'leri değildir; mevcut `/api/health` rotası ise sağlık kontrolüdür.
- Bu nedenle ilk sürüm CrawlSEO salt-okunur API'sine kontrollü bir geçit sağlar. SEOVerse için ayrı bir sunucu adaptörü sonraki aşamada yazılacaktır.
- Gateway için ayrı bir Dockerfile eklendi. Mevcut FuLab PHP/Apache Dockerfile'ı değiştirilmedi.

## Gateway'i yerelde çalıştırma

1. Node.js 22.9 veya üstü gerekir.
2. Bu klasörde `.env.example` dosyasını `.env` olarak kopyalayın.
3. `FULAB_GATEWAY_TOKEN` için uzun ve rastgele bir gizli değer belirleyin.
4. CrawlSEO > Settings > MCP bölümünden bir erişim anahtarı üretin; yalnızca yerel `.env` dosyasındaki `CRAWLSEO_API_KEY` alanına koyun.
5. Proje klasöründe `npm start` çalıştırın. İsteğe bağlı `.env` dosyası Node tarafından yüklenir.

> Gerçek anahtarları GitHub'a, tarayıcı JavaScript'ine veya sohbet mesajlarına koymayın.

## Railway'de ayrı servis olarak dağıtma

Bu servis, mevcut PHP/Apache FuLab web servisinin yerine geçmez. Railway projesinde **yeni ve ayrı bir servis** olarak eklenmelidir:

1. Aynı GitHub deposunu kaynak olarak seçin.
2. Yeni servisin Root Directory alanını `/seo-platform/gateway` yapın. Bu klasördeki Dockerfile otomatik kullanılmalıdır.
3. Servisin Variables bölümünde `PORT=3080`, `FULAB_GATEWAY_TOKEN`, `FULAB_ALLOWED_ORIGIN`, `CRAWLSEO_BASE_URL`, `CRAWLSEO_API_KEY` ve `SEOVERSE_BASE_URL` değişkenlerini tanımlayın.
4. CrawlSEO ve SEOVerse adresleri `localhost` değil, dağıtım ortamından erişilebilen gerçek servis adresleri olmalıdır. İki motor aynı Railway ağına alınmadıysa özel ağ adresleri/erişim yöntemi ayrıca yapılandırılmalıdır.
5. Gateway'i herkese açık internete açmak zorunlu değildir. Açılacaksa TLS ve erişim politikası uygulanmalı; sabit gateway token hiçbir zaman tarayıcı koduna konmamalıdır.

Dağıtım adımları dokümantasyondur; Railway projesinde servis oluşturulmadı ve canlı dağıtım yapılmadı.

## Uç noktalar

- `GET /health` — gizli değerleri göstermeden servis yapılandırma durumunu döndürür.
- `GET /api/crawlseo/sites` — CrawlSEO'nun salt okunur API'sine yönlenir.
- `GET /api/crawlseo/sites/{siteId}/keywords` — anahtar kelime verilerini yönlendirir.
- `GET /api/crawlseo/sites/{siteId}/vitals` — Core Web Vitals verilerini yönlendirir.
- `GET /api/seoverse/health` — SEOVerse sağlık kontrolünü yönlendirir.

Tüm `/api/*` çağrıları `Authorization: Bearer <FULAB_GATEWAY_TOKEN>` ister. Bu ilk geçit özel ağda veya yalnızca sunucu tarafında kullanılmalıdır. Kullanıcı tarayıcısına gateway token koymayın.

## Güvenlik ve sınırlar

- İlk aşamada yalnızca GET desteklenir; tarama başlatma, site ekleme/silme veya başka yazma işlemleri açılmaz.
- Gateway token, tek başına son kullanıcı kimlik yönetimi değildir. Çok kullanıcılı SaaS'a açmadan önce FuLab kullanıcı oturumu ile kullanıcı bazlı yetki eşlemesi yapılmalıdır.
- CrawlSEO API anahtarı kişisel kullanıcı verilerine erişir; yalnızca sunucu ortam değişkeninde tutulmalıdır.
- SEOVerse'in sunucu işlevleri doğrudan dış API gibi çağrılamaz. Güvenli adaptör, SEOVerse'in kendi auth ve proje bağlamını koruyacak şekilde geliştirilecektir.
- Mevcut 3000 ve 3001 servislerine veya veritabanlarına değişiklik yapmaz.
- Henüz kalıcı FuLab site kayıt veritabanı yok. PHP ana uygulamasının mevcut dosya/depolama yapısı incelenmeden SQLite/PostgreSQL seçimi veya şema migrasyonu yapılmayacaktır.
