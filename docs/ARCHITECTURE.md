# TheStudyHub — Teknik Mimari & Dosya Haritası

## 1. Teknoloji Yığını
- **Framework:** React 19 + TypeScript + Vite 6 (`vite.config.ts` → `base: './'`)
- **Durum & Kalıcılık:** `localStorage` — Eski Yunanca: `thestudyhub_athena_v3` (`useStudyProgress.ts`), Latince: `thestudyhub_minerva_v1` (`useLatinProgress.ts`), aktif dil: `thestudyhub_lang_v1`
- **PWA:** `public/manifest.webmanifest`, `public/sw.js` (`thestudyhub-athena-v2`), `public/icons/*`, `src/hooks/usePwaInstall.ts`
- **Stil:** Tek düzenli karanlık tasarım sistemi (`src/styles/studyhub.css`) + parçacıklı ortam tuvali (`src/visual/AmbientCanvas.tsx`)

---

## 2. Dosya Haritası

### Kök & PWA (`public/` + `index.html`)
| Dosya | Görev |
|---|---|
| `index.html` | PWA meta etiketleri (`theme-color`, `apple-mobile-web-app-*`, `manifest`), ikonlar, Google Fonts (`Nunito`, `Alegreya`, `Noto Sans`) |
| `public/manifest.webmanifest` | Subpath uyumlu (`./`) `standalone` manifest ve 4 ikon tanımı |
| `public/sw.js` | `thestudyhub-athena-v1` önbelleği: gezinmelerde `network-first`, Vite `/assets/*` ve ikonlarda `cache-first`, Google Fonts'ta `stale-while-revalidate` |
| `public/icons/*` | `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png`, `icon.svg` |
| `vite.config.ts` | `base: './'`, dev server `127.0.0.1:5173` |
| `.gitignore` | `Kaynaklar/`, `node_modules/`, `dist/`, `*.tsbuildinfo`, `.env*` hariç tutulur |

### Uygulama Kabuğu & Hook'lar (`src/`)
| Dosya | Görev |
|---|---|
| `src/main.tsx` | React root + `./sw.js` Service Worker kaydı (`scope: './'`) |
| `src/App.tsx` | Çift dilli kabuk (`Yunanca \| Latince` geçişi): Athena (6 Yunanca sekmesi) ↔ Minerva (6 Latince sekmesi), tema döngüsü (`Obsidyen/Zümrüt/Bordo`), font geçişi (`Αα/Aa`), ilerleme sayacı ve PWA `Yükle` butonu |
| `src/hooks/useStudyProgress.ts` | Eski Yunanca ilerleme kaydı (`thestudyhub_athena_v3`) ve görsel tercihler |
| `src/hooks/useLatinProgress.ts` | Latince izole ilerleme kaydı (`thestudyhub_minerva_v1`) |
| `src/hooks/usePwaInstall.ts` | `beforeinstallprompt`, `appinstalled`, `display-mode: standalone` ve iOS Safari kurulum rehberi |
| `src/visual/AmbientCanvas.tsx` | Temaya duyarlı yumuşak arka plan ışımaları + kutlama/hata görsel geri bildirimi |
| `src/styles/studyhub.css` | Tüm karanlık tema değişkenleri, X-Ray yayları, yüzen rozetler, harf üstü işaret balonu (`.letter-mark-popover`), güvenli alan (`safe-area-inset`) stilleri |

### Ortak Bileşenler (`src/components/`)
| Dosya | Görev |
|---|---|
| `src/components/Icons.tsx` | Özel ince çizgili SVG ikon seti (baykuş yok) |
| `src/components/HoverPopup.tsx` | Ekran sınırlarına uyumlu (viewport-clamped) Athena terim/gramer bilgi pop-up'ı |
| `src/components/SentenceXRay.tsx` | İnteraktif sözdizimi X-Ray motoru: 6 görsel lens, üst/alt dengeli çakışmasız SVG bağ yayları, yüzen öğe rozetleri, kök+ek yapbozu |
| `src/components/SentenceDecode.tsx` | Kelime kelime Türkçe anlam yazıp kontrol etme (`Çözümle`) stüdyosu, spoilersiz gramer ipucu, yanlışları tekrar deneme |

### Modüller (`src/modules/`)
| Dosya | Sekme | Kapsam |
|---|---|---|
| `ReadingModule.tsx` | **Metinler** | Açılır-kapanır sol metin menüsü (Ders 1–5, 11 parça, 67 cümle), arama, ilerleme, X-Ray ↔ Çözümle |
| `DictionaryModule.tsx` | **Sözlük** | 292 madde: `★ Final (149)` (turuncu 0!), `● Turuncu · Sınav Dışı (47)`, karma not ayrımı, filtreler, Flashcard |
| `GrammarModule.tsx` | **Dersler** | 5 ders gramer anlatımı, `{{termId\|etiket}}` Athena pop-up'ları, 4 etkileşimli mini-laboratuvar |
| `ProsodyModule.tsx` | **Ton & Hece** | 3 alt menü: **Kelimeye İşaret Koy (2.096)**, **Cümleye İşaret Koy (167)**, **Hecelere Ayır (2.026)**; harf üstü canlı balon, otomatik randomize + `Karıştır` |
| `TransliterationModule.tsx` | **Yazım** | Yunanca ↔ Latin harf çevirisi alıştırmaları |
| `QuizModule.tsx` | **Pratik** | Yalnızca `EXAM_WORDS` (`149` Final kelimesi, `0` turuncu) + gramer soruları, randomize turlar |

### Veri Katmanı (`src/data/`)
| Dosya | İçerik |
|---|---|
| `types.ts` | Tüm TypeScript sözleşmeleri (`DictEntry`, `ReadingText`, `GrammarLesson`, `SyntaxToken`, `SyntaxLink`, vb.) |
| `dictionaryData.json` + `dictionary.ts` | 292 sözlük maddesi, `EXAM_WORDS` (`inFinalExam === true`) ve `ORANGE_WORDS` filtreleri |
| `readingsPart1.ts` + `readingsPart2.ts` + `readings.ts` | 11 Athenaze parçası, 67 cümle, doğal/kelime kelime çeviriler ve yapı notları |
| `syntaxLexicon.ts` + `syntaxAnalyzer.ts` | 11 metindeki 403+ çekimli biçim (`EXACT_LEXICON` + `NORM_LEXICON`) ve 789 bağ yayı üreten kural tabanlı analizci |
| `decodeMatcher.ts` | Türkçe ek/kök esnek eşleştirici ve eşanlamlı kabul motoru |
| `grammar.ts` + `glossary.ts` | 5 ders gramer içeriği ve Athena pop-up terim sözlüğü |
| `prosodyData.ts` + `prosodyGenerator.ts` | Politonik NFC birleştirici (`parseWordLetters` / `composeGreekLetter`), 36/36 doğrulamalı Attika heceleme motoru (`syllabifyGreek`), tüm sözlük + çekim çeşitleri üreticisi (`2.096` kelime/biçim, `167` cümle, `2.026` heceleme) ve Fisher–Yates `shuffleArray` |
| `transliteration.ts` | Harf çevirisi kök/tanrı/kelime alıştırma verisi |

### Latince · Minerva Modülleri (`src/modules/latin/`) & Verileri (`src/data/latin/`)
| Dosya | Sekme / Kapsam |
|---|---|
| `LatinReadingModule.tsx` + `readings.ts` + `syntaxAnalyzer.ts` | **Metinler** — 10 Latince okuma parçası (`3 Vize · D5–6`, `7 Final · D10–14`), 51 cümle, 485 analizli kelime, 168 sözdizimi yayı, X-Ray (6 lens) ↔ Çözümle |
| `LatinDictionaryModule.tsx` + `dictionaryData.json` + `dictionary.ts` | **Sözlük** — 497 kelime (`★ Vize: 271`, `◆ Final Yeni: 226`), grup/ders filtreleri, arama ve randomize Flashcard |
| `LatinGrammarModule.tsx` + `grammar.ts` + `glossary.ts` | **Dersler** — 12 ünite (Ders 1–6 Vize + Ders 9–14 Final), 16 Minerva terim pop-up'ı, çekim tabloları ve Canlı Fiil Çekim Laboratuvarı |
| `LatinProsodyModule.tsx` + `inflectionGenerator.ts` | **Çekim & Vurgu** — 2.834 randomize çekim çeşidi (`İsim/Fiil/Sıfat/Zamir`), 1.864 *Paenultima* vurgu (harf üstü balon!) ve 3.224 Latince heceleme + Vize/Final filtresi & `Karıştır` |
| `LatinTranslationModule.tsx` + `translationsData.json` | **Çeviri** — 151 gerçek ders cümlesi (`113 Lat→Tr`, `38 Tr→Lat`), Vize/Final filtresi, randomize yazmalı kontrol |
| `LatinQuizModule.tsx` | **Pratik** — Tüm 1. Dönem / Sadece Vize / Sadece Final Yeni havuzlarında `Karma`, `Lat→Tr`, `Tr→Lat`, `Çekim`, `Gramer` turları |

---

## 3. Derleme & Yayın Komutları (Windows PowerShell 5.1)
- **Geliştirme sunucusu:** `npm.cmd run dev -- --host 127.0.0.1 --port 5173`
- **Üretim derlemesi:** `npm.cmd run build` (`tsc -b && vite build`)
- **Üretim önizleme:** `npm.cmd run preview -- --host 127.0.0.1 --port 5173`
- **GitHub Pages yayını:** `dist/` içeriği + `.nojekyll` dosyası geçici klasörden orphan `gh-pages` dalına force-push edilir; kaynak değişiklikleri `main` dalına pushlanır.
