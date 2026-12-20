# Entegrasyon inceleme kaydı

## CrawlSEO

İncelenen kaynaklar:
- `lib/auth.ts`: NextAuth + Google provider; session database stratejisi.
- `app/api/sites/route.ts`: oturumdaki kullanıcı kimliğiyle site kayıtları.
- `app/api/sites/[siteId]/crawl/route.ts`: oturum ve site sahipliği kontrolü; POST tarama işi başlatır.
- `app/api/sites/[siteId]/vitals/route.ts`: oturum ve site sahipliği kontrolü; POST ölçüm işi başlatır.
- `app/api/v1/[...path]/route.ts` ve `lib/api-v1/router.ts`: salt okunur GET API; Bearer access key, anahtar sahibinin verisi, rate limit.

Sonuç: FuLab'ın ilk entegrasyonu için CrawlSEO `/api/v1` uygun. Yazma/iş tetikleme endpoint'leri ilk sürüme dahil edilmedi.

## SEOVerse

İncelenen kaynaklar:
- `src/serverFunctions/middleware.ts`: kimlik doğrulanmış kullanıcı, organizasyon ve proje bağlamı gerektiriyor.
- `src/serverFunctions/audit.ts`: audit işlemleri `requireProjectContext` ile korunuyor.
- `src/serverFunctions/backlinks.ts`, `domain.ts`, `rank-tracking.ts`, `ai-search.ts`: özellikler TanStack Start server functions olarak sunuluyor.
- `src/routes/api/health.ts`: genel sağlık kontrolü.

Sonuç: SEOVerse'in özellikleri genel REST API olarak açılmış değil. Bu nedenle iç sunucu işlevlerini doğrudan dışarı açmak yerine, uygulama içinde veya güvenli servis adaptöründe çalıştırmak gerekiyor.

## Karar

Motorları tek veritabanına zorla birleştirmiyoruz. FuLab kimlik ve ürün katmanı olacak; her motor kendi veri modelini koruyacak. Ortak site kimliği ve kullanıcı eşlemesi sonraki adımda tasarlanacak.
