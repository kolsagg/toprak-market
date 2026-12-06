# Bağımlılıklar

Bir şey değişince habersiz kalan şeylerin kaydı. Kontrol eden: `python ~/.claude/skills/proje-baslat/doktor.py <repo kökü>`
Kural: `kontrol:` satırı olmayan bağımlılık yalnızca belgedir. Komutlar repo kökünden, Git Bash ile koşar; çıkış 0 sağlıklı demektir.

Biçim:

```
- <ne> -> <neye bağlı>
  kontrol: <bash komutu>
  bozuksa: <kırmızıysa ne yapılır>
```

## Kayıt

- Judge.me env adları (`env.d.ts`: JUDGEME_SHOP_DOMAIN, JUDGEME_PRIVATE_API_TOKEN) -> Oxygen Production env'i (Hydrogen kanalı) ve `docs/PROD-CHECKLIST.md` env tablosu; yorum fotoğrafı host'ları (m.media-amazon.com, judgeme.imgix.net) -> `app/entry.server.tsx` CSP imgSrc
  kontrol: grep -q JUDGEME_SHOP_DOMAIN env.d.ts && grep -q JUDGEME_PRIVATE_API_TOKEN env.d.ts && grep -q JUDGEME_PRIVATE_API_TOKEN docs/PROD-CHECKLIST.md && grep -q m.media-amazon.com app/entry.server.tsx && grep -q judgeme.imgix.net app/entry.server.tsx
  bozuksa: env adı değiştiyse Oxygen Production env'inde ve PROD-CHECKLIST'te de değiştir (yoksa yorumlar sessizce boş kalır); Judge.me yorum fotoğrafı yeni bir host'tan geliyorsa CSP imgSrc'ye ekle
