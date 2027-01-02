# TheStudyHub — Latince Modülü Durumu (1. Dönem TAMAMLANDI ✓)

> **Durum:** **Latince 1. Dönem · Minerva** (Ders 1–6 Vize & Ders 9–14 Final — 26 sunum, 560 slayt) başarıyla entegre edildi ve yayına hazır! İleride **Latince 2. Dönem** (ör. *Perfectum / Plusquamperfectum / Passivum / Participium / 4.–5. Grup İsimler / Coniunctivus*) eklenmek istendiğinde aynı `src/data/latin/` yapısına `examPeriod` / `term` alanı genişletilerek sıfır kırılmayla eklenebilir.

---

## 1. Üst Seviye Mimari: Çift Dilli Kabuk (Zero Regression)
- **Dil Geçişi (`CourseLang = 'greek' | 'latin'`):**
  - Üst çubukta (markanın hemen yanında veya kompakt bir çiftli anahtar olarak) **`Eski Yunanca` | `Latince`** geçişi eklenecek.
  - Seçilen dil `localStorage` içinde saklanacak (`thestudyhub_lang_v1`), böylece PWA tekrar açıldığında kullanıcı kaldığı dilden devam edecek.
  - Mevcut karanlık tema sistemi (`Obsidyen` / `Zümrüt` / `Bordo`), `AmbientCanvas` ve PWA kabuğu iki dilde ortak çalışacak.
- **İlerleme İzolasyonu (Veri Kaybı Yok):**
  - Mevcut Yunanca ilerleme anahtarı (`thestudyhub_athena_v3`) aynen korunacak.
  - Latince ilerlemesi kendi izole anahtarında (`thestudyhub_latin_v1`) tutulacak; böylece iki dilin `masteredIds`, `struggledIds`, `completedSentences`, `quizHistory` ve `streak` verileri birbirine karışmayacak.
- **Kod Organizasyonu:**
  - Mevcut Yunanca dosyaları yerinde kalır (sıfır kırılma).
  - Latince verileri `src/data/latin/` altında, Latince'ye özgü modüller (gerekirse) `src/modules/latin/` altında konumlanır.
  - Görsel çekirdekler (`SentenceXRay`, `SentenceDecode`, `HoverPopup`, `Icons`, `studyhub.css`) dil-agnostik prop'larla yeniden kullanılabilir!

---

## 2. Eski Yunanca ↔ Latince Özellik Eşlemesi

| Bölüm | Eski Yunanca (Hazır) | Latince (Eklenecek Karşılık) |
|---|---|---|
| **Metinler (X-Ray + Çözümle)** | 11 Athenaze parçası, 6 lens, üst/alt bağ yayları, `Çözümle` modu | Latince okuma parçaları, aynı X-Ray yay motoru (Sıfat↔İsim hâl/cinsiyet/sayı uyumu, Edat+Acc/Abl, Özne↔Yüklem, *Ablativus Absolutus*, *AcI*, *ut/cum/quod* yan cümle bağları) + `Çözümle` modu |
| **Sözlük (+ Flashcard)** | 292 madde, Final / Turuncu ayrımı, Flashcard | Latince sözlük maddeleri (isimlerde *nom. + gen. + cinsiyet* ör. `puella, -ae, f.`, fiillerde 4 temel biçim *principal parts* ör. `amō, amāre, amāvī, amātum`), varsa sınav/sınav dışı renk ayrımı + Flashcard |
| **Dersler (+ Pop-up)** | 5 ders + Athena pop-up'ları + 4 mini-lab | Latince ders anlatımları (1–5. çekim isimler, 1–4. çekim fiiller, *esse*, sıfatlar, zamirler, kip/zamanlar) + terim pop-up'ları + etkileşimli çekim mini-lab'ları |
| **Vurgu, Uzunluk & Hece** | Harf üstü politonik balon + 2.096 çekimli biçim + 167 cümle + 2.026 heceleme (randomize) | Latince **Vurgu & Uzunluk (Paenultima Kuralı)** (harfe tıklayıp makron `ā ē ī ō ū` / vurgu `´` koyma — aynı harf üstü balon UX'i!), **Çekim Çeşitleri (randomize)** ve **Latince Heceleme** (`muta cum liquida`, `qu/gu`, diftonglar `ae/oe/au/eu`) |
| **Çekim / Yazım** | Yunanca ↔ Latin harf çevirisi | Latince **Hâl & Fiil Çekim Atölyesi** (veya kullanıcının müfredatına göre telaffuz/ek kurma) |
| **Pratik (Quiz)** | Sadece Final kelimeleri + gramer testi (randomize) | Latince Final kelime testi + çekim/hâl belirleme + gramer soruları (randomize) |

---

## 3. Yeniden Kullanılabilir Paylaşımlı Bileşenler (Refactor Notu)
Latince eklerken en temiz yol:
1. **`SentenceXRay.tsx`** & **`SentenceDecode.tsx`**: Şu an neredeyse tamamen `AnalyzedSentence` ve `SyntaxToken` arayüzleriyle çalışıyor — sadece birkaç sabit Türkçe ipucu metni ve `className="greek"` yerine dile göre font sınıfı (`langClass="greek" | "latin"`) geçmek yeterli!
2. **`HoverPopup.tsx`**: Terim sözlüğü (`glossaryMap`) prop olarak geçilirse hem Yunanca hem Latince terimlerle sıfır kod tekrarıyla çalışır!
3. **`FloatingLetterPopover`** (şu an `ProsodyModule.tsx` içinde): İstenirse ortak bileşene çıkarılarak Latince harf üstü **makron (`ā/ē/ī/ō/ū`) + vurgu (`´`)** seçicisinde birebir aynı estetikle kullanılabilir!

---

## 4. Latince'ye Başlarken Netleştirilecek 4 Kısa Soru
Kullanıcı Latince kaynaklarını getirdiğinde hızlıca şunları kontrol et:
1. **Kaynaklar:** Hangi ders kitabı / PDF'ler / okuma parçaları ve sözlükler kullanılıyor? (`Kaynaklar/` altına mı eklenecek? Unutma: `Kaynaklar/` asla git'e eklenmez.)
2. **Sınav Filtresi:** Latince sözlük/not PDF'lerinde de "sınavda çıkmayan" renk/bölüm ayrımı var mı?
3. **Asistan & Görünüm:** Latince kısmında asistan yine **Athena** mı kalsın, yoksa Roma karşılığı **Minerva** (veya başka bir isim) mı olsun?
4. **Öncelik Sırası:** Hangi modüllerle başlayalım (ör. önce Sözlük + Dersler + Metin X-Ray + Vurgu/Hece + Çekim Pratiği)?
