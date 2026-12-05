# Mekteb-i Hukuk

Hukuk Fakültesi 1. sınıf vize notlarından hazırlanmış, telefona kurulabilen çalışma oyunu.

**Dersler:** Medeni Hukuk · Hukuka Giriş · Anayasa Hukuku · Roma Hukuku I · İktisada Giriş I

**Oyun modları:** Quiz · Hayatta kal (3 can) · 60 saniye blitz · Olay çöz · Doğru/Yanlış · Bilgi kartları · Açık uçlu pratik (İktisat) · Deneme sınavı · Yanlışları tekrar

XP, seviye, günlük hedef, seri ve rozetler vardır. İlerleme yalnızca cihazda (localStorage) saklanır.

## Yayınlama (GitHub Pages)

Settings → Pages → *Build and deployment* → Source: **Deploy from a branch**, Branch: **main** / **(root)** → Save.
Birkaç dakika sonra uygulama `https://<kullanıcı-adı>.github.io/learn/` adresinde açılır.

## Telefona kurma

- **Android (Chrome):** Sayfayı aç → ana sayfadaki "Yükle" düğmesi veya menü ⋮ → *Uygulamayı yükle*.
- **iPhone (Safari):** Paylaş ⬆︎ → *Ana Ekrana Ekle*.

Kurulduktan sonra internetsiz de çalışır.

## Soru eklemek

Sorular `js/data.js` içindedir (`mcq`, `tf`, `cards`, `open` dizileri). Çoktan seçmeli bir soru şöyle görünür:

```js
{"d":"roma","t":"Konu adı","q":"Soru metni","o":["A","B","C","D"],"a":1,"e":"Açıklama","c":0,"id":"roma-q999"}
```

`a` doğru şıkkın sırası (0'dan başlar), `c: 1` olay sorusu demektir.
