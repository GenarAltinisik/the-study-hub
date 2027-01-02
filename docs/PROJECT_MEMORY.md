# TheStudyHub — Proje Hafızası, Tasarım Kuralları & Kararlar

> Bu dosya, konuşmalar uzadığında veya yeni bir oturuma geçildiğinde **TheStudyHub**'ın tüm tasarım, pedagoji, güvenlik ve kullanıcı tercihlerini sıfır kayıpla korumak için tutulur.

---

## 1. Kimlik & Konsept
- **Proje Adı:** **TheStudyHub**
- **Eski Yunanca Asistanı:** **Athena** (`Athena · Eski Yunanca`)
- **Latince Asistanı:** **Minerva** (`Minerva · Latince`)
- **Müfredat (Eski Yunanca):** İstanbul Üniversitesi Klasik Filoloji — *Athenaze Book I* (Ders 1–5), sınıf PDF'leri ve sözlük listeleri.
- **Müfredat (Latince 1. Dönem):** *LINGUA LATINA* 26 sunum (560 slayt, 133 tablo) — **Vize (Ders 1–6)** ve **Final (Ders 9–14)** ayrımıyla (Hafta 7–8 = vize haftası).
- **Canlı Adresler:**
  - Repo: `https://github.com/GenarAltinisik/the-study-hub` (`main` + `gh-pages`)
  - Canlı Site (PWA): `https://genaraltinisik.github.io/the-study-hub/`

---

## 2. Kesin Tasarım & UX Kuralları (Asla Bozma!)
1. **Saf Karanlık Tema — MAVİ YOK, SARI YOK:**
   - Varsayılan tema: **Obsidyen** (`#09090c`), alternatifler: **Zümrüt** (`#060d0b`), **Bordo** (`#0f070b`).
   - Vurgu renkleri: Orkide/Mor (`#c084fc`, `#e879f9`), Zümrüt/Yeşim (`#34d399`, `#2dd4bf`), Mercan/Fuşya (`#fb7185`, `#f472b6`), Nane/Fıstık (`#86efac`, `#a3e635`).
   - Hiçbir yerde mavi veya sarı tema/aksan kullanılmaz.
2. **BAYKUŞ YOK, ASCII YOK:**
   - Kullanıcı baykuş simgesini sevmiyor → Marka simgesi parlayan dört köşeli yıldız (`.brand-orb` + `IconSpark`).
   - İlk başta denenen ASCII/terminal konsepti tamamen terk edildi → Modern, akıcı, görsel efektli, okunaklı arayüz.
3. **Kalın, Okunaklı ve Canlı Tipografi:**
   - Arayüz fontu: **Nunito** (`700/800/900`).
   - Politonik Yunanca (ve Latince makronlu metinler): **Alegreya** (klasik kalın) ↔ **Noto Sans** (modern kalın) tek tıkla değiştirilebilir.
   - Tüm ikonlar ince çizgili özel inline SVG (`src/components/Icons.tsx`).
4. **Sıfır Zıplama & Sıfır Çakışma:**
   - Kelimelerin üzerine gelince "pat diye büyüme" / düzen kayması olmamalı (`0.32s cubic-bezier` yumuşak geçiş + yüzen rol rozetleri `.is-floating` + `65ms` çıkış tamponu).
   - Cümle X-Ray yayları üst ve alt kanallara dengeli ayrılır (`kalip`, `sifat_isim`, `mastar` üstte; `artikel_isim`, `tamlayan`, `ozne_yuklem`, `yuklem_nesne`, `edat_hal` alt rozetlerin de altında), etiket çakışmasında katman (`level`) yükseltilir; kelime kutularında native browser `title` tooltip kullanılmaz.
5. **Doğrudan Harf Üstü Etkileşim (Ton & Hece):**
   - İşaret koyma alıştırmalarında harften uzak alt çubuk KULLANILMAZ; seçilebilir tüm işaretler tıklanan harfin **doğrudan üstünde** açılan canlı önizlemeli balonda (`.letter-mark-popover`) çıkar.
   - Tüm alıştırma havuzları **tüm kelimelerin çekim çeşitleriyle** birlikte **randomize** gelir ve `Karıştır` butonu içerir.

---

## 3. Pedagojik & Sınav Kuralları
- **Sözlük Renk / Dönem Ayrımı:**
  - **Eski Yunanca:** PDF'lerde **turuncu** yazılan kelimeler sınavda çıkmıyor (`inFinalExam: false`, `pdfColor: 'orange'`); asla `★ Final` havuzlarına girmez. Karma maddelerde (`mixed`) siyah sınav anlamı + ayrı turuncu not gösterilir.
  - **Latince 1. Dönem:** Slaytlarda sınav dışı renk ayrımı yok; bunun yerine **★ Vize (Ders 1–6: 271 kelime, 3 metin)** ve **◆ Final Yeni (Ders 9–14: 226 kelime, 7 metin)** dönem filtresi tüm sözlük, flashcard, metin, çekim/vurgu, çeviri ve pratik modüllerinde aktif.
- **Basit ve Derinleştirilebilir Anlatım (Tam İki Dilli Dersler):**
  - Ders anlatımları karmaşıklaştırmadan sade verilir; teknik terimlerin üzerine gelince **Athena** (`31` terim) veya **Minerva** (`22` terim) pop-up'ı (`HoverPopup`) açılır; tablolarda `?` hover ipuçları (`89` Yunanca, `70` Latince) vardır.
  - **Eski Yunanca Dersler (7 Ünite · Giriş & Alfabe + Ders 1–5 + Polis & Asty):** `Alfabe.pdf`, `Alfabe Alıştırmaları.pdf` ve `Polis ve Asty.pdf` kaynaklarından **Giriş & Alfabe** (Hint-Avrupa, Linear A/B Ventris & Chadwick 1952, Lehçeler, *phoinikeia grammata*, 24+4 harf, *Spīritus* & `Ὑ/ὑ`), Ders 1–5 (`-άω/-όω`, `αὐτός` 3 görev, `Participium`) ve **Polis, Asty & Panhellenizm** (interaktif SVG Polis katman haritası, `proksenia`, `tholos`, 5 Panhellenik unsur, Solon/Peisistratos, Aristoteles `eu zēn`, Kutsal Ateşkes); `39` Athena pop-up terimi, `25` ünite sonu sorusu, `Yazım` içinde 4-çizgili 24 harf çizim tahtası (`GreekAlphabetPad`) ve `Pratik` içinde `18` soruluk `Kültür & Alfabe` sınav modu!
  - **Latince Dersler (12 Ünite · Vize D1–6 & Final D9–14):** 26 PPTX sunumundaki tüm kural & istisnalar (*Paenultima*, 1–3. isim çekimi istisnaları, `deus`, `vīs`, `Iuppiter`, `UNUS NAUTA`, `is/ea/id`, `esse + Gen./Dat.`, 1–5. fiil grupları), 4 ünite-özel Minerva Canlı Laboratuvarı ve 3 soruluk ders sonu kontrolü (`36` soru).
  - **İki Dilli Arayüz Eşitliği:** Hem `Sözlük` (2 sütunlu liste + detay kartı + açılır filtre + flashcard) hem `Dersler` (pop-up terim çubuğu + canlı lab + `?` tablo ipuçları + 3 soruluk kontrol) iki dilde birebir aynı tasarım dilindedir.
- **Çözümleme Odaklı Okuma & Latince Sözdizimi Terminolojisi:**
  - Hem Eski Yunancada hem Latincede cümlenin öğeleri ve sözcük türleri için İstanbul Üniversitesi Klasik Filoloji ders notlarındaki (Doç. Dr. Filiz Cluzeau) **Latince terimler** kullanılır: `Subiectum`, `Praedicatum` (`Praedicatum verbale`, `Verbum copulativum` / `COPULA`, `Nomen praedicativum` / `NOM. PRAED.`), `Obiectum directum`, `Obiectum indirectum`, `Articulus`, `Adiectivum`, `Participium`, `Genetivus`, `Dativus locativus` / `Ablativus`, `Praepositio`, `Coniunctio`, `Adverbium`, `Negatio`, `Infinitivus`, `Vocativus`.
  - Her metinde hem görsel sözdizimi X-Ray (6 lens) hem de kelime kelime Türkçe tahmin yazıp kontrol etme (`Çözümle`) modu vardır.

---

## 4. Reddedilen Yaklaşımlar (Tekrar Deneme)
- Baykuş maskot simgesi.
- ASCII sanat / terminal arayüzü.
- Mavi–sarı renk paleti.
- Tonlama için çoktan seçmeli test veya cümlede sadece tıklama avı (doğrudan harfe tıklayıp işaret koyma istendi).
- Harften uzak alt işaret paleti (harfin doğrudan üstünde açılan balon istendi).

---

## 5. Güvenlik, Ortam & Yayın Kuralları
- **Telif/Gizlilik:** `Kaynaklar/` klasörü ders PDF'leri ve kitap görselleri içerir; **her zaman `.gitignore` içinde kalır**, asla commit edilmez veya GitHub'a gönderilmez.
- **Token Güvenliği:** GitHub PAT asla dosya içine veya `.git/config` dosyasına kaydedilmez.
- **Windows PowerShell 5.1 Ortamı:**
  - `npm` yerine daima `npm.cmd` (ve `npx.cmd`) kullan (`npm.ps1` ExecutionPolicy hatasına takılır).
  - Komut zincirinde `&&` yerine `;` ve `$LASTEXITCODE` kontrolü kullan.
- **GitHub Pages & PWA:**
  - `vite.config.ts` `base: './'` kullanır; HTML, manifest, ikonlar ve `sw.js` içindeki **tüm yollar göreceli (`./...`)** olmalıdır (çünkü site `/the-study-hub/` alt yolundan sunulur).
  - `gh-pages` dalı yalnızca derlenmiş `dist/` içeriğini + `.nojekyll` dosyasını taşır.
