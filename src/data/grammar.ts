import type { GrammarLesson } from './types';

export const GRAMMAR_LESSONS: GrammarLesson[] = [
  {
    id: 'ders-0-alfabe',
    number: 0,
    title: 'Giriş, Dil Tarihi, Lehçeler, Alfabe & Spīritus',
    greekTitle: 'ΕΙΣΑΓΩΓΗ · ΑΛΦΑΒΗΤΟΝ',
    subtitle: 'Hint-Avrupa ailesi, Girit/Miken (Linear A–B), Yunan lehçeleri, Fenike harfleri, 24+4 harf & Spīritus — sınav özeti.',
    blocks: [
      {
        id: 'd0-intro',
        title: '1. Hint-Avrupa Ailesi, Hellen / Yunan / Grek & Uygarlıklar',
        badge: 'GİRİŞ',
        summary:
          'Eski Yunanca; Sanskrit, Farsça, Latince (ve Latin dilleri), Kelt, Germanik, İskandinav, Slav, Baltık, Ermenice ve Hititçeyi içeren büyük Hint-Avrupa dil ailesinin üyesidir. Yunanların kendi adları, uygarlık katmanları ve {{linear_b|ilk Yunan yazısı}} sınavların temel konularıdır:',
        bullets: [
          'İsimlerin Kökeni: Türkçe “Yunan” Batı Anadolu’daki İonlardan gelir. Antik Yunanlar kendilerine Hellenler (Ἕλληνες), dillerine Hellenikē (ἡ Ἑλληνικὴ γλῶττα), yurtlarına Hellas (Ἑλλάς) derdi; Romalılar ise Grekler (Graeci) derdi. Yunanca konuşmayanlar = barbaros (“yabancı”).',
          'Hellas Kavramının Gelişimi: Homeros’ta henüz tüm Yunanları kapsayan genel ad yoktur; Hellenler yalnızca Peleus oğlu Akhilleus’un Thessalia/Phthia’daki kavmidir (Il. 2.683, 9.395). Hesiodos’ta Hellas Yunan anakarasını (İşler ve Günler 653), Herodotos’ta bazen anakarayı (8.44, 47) bazen Hellenlerin yaşadığı tüm bölgeleri (1.92) ifade eder.',
          'Girit (Minos) Uygarlığı: M.Ö. 2400–1400, başkent Knossos (efsanevi kral Minos). Yazıları Linear A henüz çözülmemiştir ve Yunanca olmadığı söylenir.',
          '{{linear_b|Miken Uygarlığı (Akhalar / Mykēnaioi)}}: M.Ö. 2. bin, Peloponnesos merkezleri Mykēnai, Argos, Tiryns (Argolis) ve Pylos (Messenia). Girit Linear A’sından uyarladıkları ~90 işaretlik hece yazısı Linear B’yi 1952’de İngiliz mimar Michael G. Ventris ve lehçe uzmanı John Chadwick çözüp Yunanca olduğunu saptadı! Miken M.Ö. ~1200’de çökünce Linear B yok oldu.',
          'Karanlık Çağ (M.Ö. 12.–8. yy) & Ege Göçleri: M.Ö. 1250’lerden itibaren Ege Göçleri, M.Ö. 1200–1000 arasında Dor göçleri yaşandı (M.Ö. ~1150 Miken kaleleri tahrip oldu); Akhalar Batı Anadolu kıyılarına ve Kıbrıs’a göç etti.',
        ],
        watchOut:
          'Linear B tabletlerinin dili Homeros’a yakın çok eski bir Yunancadır, fakat mal sayımlarını listelediği için edebî bir değeri yoktur!',
      },
      {
        id: 'd0-dialects',
        title: '2. Yunan Lehçeleri & Yeni Alfabe (Phoinikeia Grammata)',
        badge: 'LEHÇELER',
        summary:
          'M.Ö. 700’lerde Yunanlar {{lehceler|lehçelerine göre üç temel kavme}} ayrılmıştı: Aioller, Dorlar ve İonlar. M.Ö. 8. yüzyılda ise {{phoinikeia|Fenikelilerden alınan 22 ünsüzlü alfabeye}} sesli harfler icat edilerek bugünkü Yunan alfabesi yaratıldı (Herodotos 5.58.2: phoinikeia grammata).',
        table: {
          title: 'Eski Yunan Lehçeleri ve Tarihsel Gelişimi',
          headers: ['Lehçe', 'Coğrafi Yayılım / Dönem', 'Önemli Yazarlar & Özellik'],
          rows: [
            {
              label: 'Aiol',
              labelTip: 'Dor lehçesine İon’dan daha yakındır',
              cells: [
                { text: 'Aiolis (Manisa), Lesbos, Boiotia, Thessalia' },
                { text: 'Dor lehçesine İon’dan daha yakındır' },
              ],
            },
            {
              label: 'Dor',
              cells: [
                { text: 'Doris, G./D. Peloponnesos, Girit, Karia, G. İtalya, Sicilya' },
                { text: 'M.Ö. 1200–1000 göçleriyle yayıldı' },
              ],
            },
            {
              label: 'İon (Eski & Yeni)',
              labelTip: 'Attika lehçesi İon’dan doğmuştur',
              cells: [
                { text: 'İonia, Attika, Ege adaları, Euboia, Sicilya' },
                { text: 'Eski İon: Homeros · Yeni İon (M.Ö. 5. yy): Herodotos', highlight: true },
              ],
            },
            {
              label: 'Attika',
              labelTip: 'Derslerimizde öğrendiğimiz klasik lehçe!',
              cells: [
                { text: 'Atina (M.Ö. ~500–300)', highlight: true },
                { text: 'Sophokles, Thukydides, Platon — en gelişkin edebî lehçe!', tip: 'Yunanca öğretimine ilk olarak Attika lehçesiyle başlanır.', highlight: true },
              ],
            },
            {
              label: 'Arkadia–Kıbrıs',
              cells: [{ text: 'Arkadia ve Kıbrıs' }, { text: 'Bu lehçede edebî eser bulunmaz', tip: 'Sınavda ayırt edici detay!' }],
            },
            {
              label: 'Koinē (Ortak Lehçe)',
              labelTip: 'Sonrasında Bizans lehçesi → Romaikē (Rumca)',
              cells: [
                { text: 'Büyük İskender fetihleri + M.Ö. 285 II. Ptolemaios (Aleksandreia)' },
                { text: 'Attika’nın yerel etkilerle dönüşümü → sonra Bizans → Romaikē', highlight: true },
              ],
            },
          ],
        },
      },
      {
        id: 'd0-alphabet',
        title: '3. Klasik Yunan Alfabesi (24 Harf) & Kaybolan 4 Eski Harf',
        badge: 'ALFABE',
        summary:
          'Klasik Devir’de Yunan alfabesi 24 harften oluşur: 17 ünsüz (Lat. consonans) + 7 ünlü (Lat. vocalis). {{digamma|Daha eski dönemlerde 28 harf vardı}}; düşen 4 harf rakam işareti olarak kalmıştır.',
        formula: '7 Ünlü (vocalis):  Daima Kısa: ε, ο   ·   Daima Uzun: η, ω   ·   Kısa veya Uzun: α, ι, υ',
        table: {
          title: '24 Harfli Klasik Yunan Alfabesi (Adı, Harf Çevirisi ve Özel Kurallar)',
          headers: ['Büyük / Küçük', 'Yunanca Adı', 'Adı', 'Çeviri & Söyleniş'],
          rows: [
            { label: 'Α  α', cells: [{ text: 'ἄλφα' }, { text: 'alpha' }, { text: 'a (kısa ya da uzun: ᾰ / ᾱ)' }] },
            { label: 'Β  β / ϐ', labelTip: 'ϐ asla kelime başında kullanılmaz!', cells: [{ text: 'βῆτα' }, { text: 'bēta' }, { text: 'b (β başta/içte; ϐ yalnız içte: βέϐηλος)', tip: 'Sınav notu: ϐ şekli kelime başında kullanılmaz!', highlight: true }] },
            { label: 'Γ  γ', cells: [{ text: 'γάμμα' }, { text: 'gamma' }, { text: 'g (γ, κ, χ, ξ önünde “ng”)' }] },
            { label: 'Δ  δ', cells: [{ text: 'δέλτα' }, { text: 'delta' }, { text: 'd' }] },
            { label: 'Ε  ε', cells: [{ text: 'ἒ ψιλόν' }, { text: 'epsilon' }, { text: 'e (DAİMA kısa: ĕ)', highlight: true }] },
            { label: 'Ζ  ζ', cells: [{ text: 'ζῆτα' }, { text: 'zēta' }, { text: 'z (ds / dz şeklinde söylenir)' }] },
            { label: 'Η  η', cells: [{ text: 'ἦτα' }, { text: 'ēta' }, { text: 'ē (DAİMA uzun!)', highlight: true }] },
            { label: 'Θ  θ / ϑ', cells: [{ text: 'θῆτα' }, { text: 'thēta' }, { text: 'th (peltek bir “t” gibi)' }] },
            { label: 'Ι  ι', cells: [{ text: 'ἰῶτα' }, { text: 'iōta' }, { text: 'i (kısa ya da uzun: ῐ / ῑ)' }] },
            { label: 'Κ  κ', cells: [{ text: 'κάππα' }, { text: 'kappa' }, { text: 'k' }] },
            { label: 'Λ  λ', cells: [{ text: 'λάμβδα' }, { text: 'lambda' }, { text: 'l' }] },
            { label: 'Μ  μ', cells: [{ text: 'μῦ' }, { text: 'my (mü)' }, { text: 'm' }] },
            { label: 'Ν  ν', cells: [{ text: 'νῦ' }, { text: 'ny (nü)' }, { text: 'n' }] },
            { label: 'Ξ  ξ', cells: [{ text: 'ξῖ' }, { text: 'ksi' }, { text: 'ks (çift ünsüz)' }] },
            { label: 'Ο  ο', cells: [{ text: 'ὂ μικρόν' }, { text: 'omikron' }, { text: 'o (DAİMA kısa: ŏ)', highlight: true }] },
            { label: 'Π  π', cells: [{ text: 'πῖ' }, { text: 'pi' }, { text: 'p' }] },
            { label: 'Ρ  ρ', cells: [{ text: 'ῥῶ' }, { text: 'rhō' }, { text: 'r (kelime başında ῥ → rh)' }] },
            { label: 'Σ  σ / ς', labelTip: 'ς = kelime sonu (Final Sigma)!', cells: [{ text: 'σῖγμα' }, { text: 'sigma' }, { text: 's (baş/iç σ, son ς: σκέλος, σεισμός)', tip: 'M.Ö. 4. yy’dan itibaren yarım ay sigma (Ϲ) da kullanılmıştır.', highlight: true }] },
            { label: 'Τ  τ', cells: [{ text: 'ταῦ' }, { text: 'tau' }, { text: 't' }] },
            { label: 'Υ  υ', cells: [{ text: 'ὖ ψιλόν' }, { text: 'ypsilon (üpsilon)' }, { text: 'y (“ü” · kısa ya da uzun)', tip: 'Kelime başında DAİMA spiritus asper (ὑ → hü)!', highlight: true }] },
            { label: 'Φ  φ', cells: [{ text: 'φῖ' }, { text: 'phi' }, { text: 'ph' }] },
            { label: 'Χ  χ', cells: [{ text: 'χῖ' }, { text: 'khi' }, { text: 'kh' }] },
            { label: 'Ψ  ψ', cells: [{ text: 'ψῖ' }, { text: 'psi' }, { text: 'ps (çift ünsüz)' }] },
            { label: 'Ω  ω', cells: [{ text: 'ὦ μέγα' }, { text: 'ōmega' }, { text: 'ō (DAİMA uzun! · M.Ö. 300 sonrası ω)', highlight: true }] },
          ],
        },
        bullets: [
          '{{digamma|Kaybolan 4 Eski Harf (28 → 24)}}: Ϝ (digamma → rakam Ϛ stigma), Ϙ (koppa), Ϡ (sampi) yalnız rakam olarak kalmıştır; j/y (jod/yod) ünsüzü ise erkenden kaybolmuştur.',
          'Akademik harf çevirisinde uzun/kısa ayrımı için yalnızca ēta (ē) ve ōmega (ō) işaretlenir; ᾱ/ᾰ, ῑ/ῐ, ῡ/ῠ yalnız dilbilgisi açıklamalarında kullanılır.',
          'Tarihsel biçim notu: M.Ö. 4. yy’dan itibaren zikzak Σ yerini yarım ay sigma’ya (Ϲ), M.Ö. ~300’den itibaren eski Ω yerini yazması kolay ω biçimine bırakmaya başlamıştır.',
        ],
      },
      {
        id: 'd0-spiritus',
        title: '4. Spīritus (Nefes İşareti) — 7 Ünlü Tam Tablosu',
        badge: 'SPĪRITUS',
        summary:
          'Kelime başındaki her ünlü harf mutlaka bir {{spiritus|spīritus (nefes)}} işareti alır: dışa dönük yumuşak nefes (spiritus lenis: ᾿, h yok) veya içe dönük sert nefes (spiritus asper: ῾, “h” sesi!). Büyük harfte SOL ÜST köşeye, küçük harfte ÜZERİNE yazılır.',
        table: {
          title: '7 Ünlüde Spiritus Lenis (᾿) ve Spiritus Asper (῾) Okunuşu',
          headers: ['Lenis (Büyük / Küçük)', 'Okunuş', 'Asper (Büyük / Küçük)', 'Okunuş'],
          rows: [
            { label: 'Alpha', cells: [{ text: 'Ἀ  ἀ' }, { text: 'a' }, { text: 'Ἁ  ἁ' }, { text: 'ha' }] },
            { label: 'Epsilon', cells: [{ text: 'Ἐ  ἐ' }, { text: 'e' }, { text: 'Ἑ  ἑ' }, { text: 'he' }] },
            { label: 'Ēta', cells: [{ text: 'Ἠ  ἠ' }, { text: 'ē' }, { text: 'Ἡ  ἡ' }, { text: 'hē' }] },
            { label: 'Iōta', cells: [{ text: 'Ἰ  ἰ' }, { text: 'i' }, { text: 'Ἱ  ἱ' }, { text: 'hi' }] },
            { label: 'Omikron', cells: [{ text: 'Ὀ  ὀ' }, { text: 'o' }, { text: 'Ὁ  ὁ' }, { text: 'ho' }] },
            { label: 'Ypsilon (Υ)', labelTip: 'ALTIN İSTİSNA!', cells: [{ text: '— (Lenis ALMAZ!)', tip: 'Kelime başındaki ypsilon hiçbir zaman spiritus lenis almaz!', highlight: true }, { text: '—' }, { text: 'Ὑ  ὑ', highlight: true }, { text: 'hü (DAİMA asper!)', highlight: true }] },
            { label: 'Ōmega', cells: [{ text: 'Ὠ  ὠ' }, { text: 'ō' }, { text: 'Ὡ  ὡ' }, { text: 'hō' }] },
          ],
        },
        watchOut:
          'Sınavda en sık sorulan spīritus kuralı: Kelime başındaki ypsilon (Υ / υ) DAİMA spiritus asper (῾) alır ve önünde “h” ile (“hü”) söylenir!',
      },
    ],
    quickChecks: [
      {
        q: 'Miken uygarlığının kullandığı Linear B yazısını 1952’de çözerek Yunanca olduğunu saptayan ikili kimdir?',
        options: ['Michael G. Ventris ve John Chadwick', 'Heinrich Schliemann ve Arthur Evans', 'Herodotos ve Thukydides'],
        answerIdx: 0,
        explain: 'İngiliz mimar Michael G. Ventris ile Eski Yunan lehçeleri uzmanı John Chadwick 1952’de ~90 işaretlik Linear B’yi çözdü.',
      },
      {
        q: 'Homeros destanlarında “Hellenler” ve “Hellas” kavramları neyi ifade ediyordu?',
        options: ['Yalnızca Akhilleus’un Thessalia/Phthia’daki kavmini ve bölgesini', 'Tüm Yunan dünyasını ve kolonilerini', 'Sadece Atina ve Sparta’yı'],
        answerIdx: 0,
        explain: 'Homeros’ta genel Yunan kavramı yoktur; Hellas yalnızca Phthia’da Hellen kavminin yaşadığı yerdir (Il. 2.683, 9.395).',
      },
      {
        q: 'Klasik 24 harfli Yunan alfabesinden önce var olan 28 harften kaybolan 4 harf hangileridir?',
        options: ['digamma (Ϝ), koppa (Ϙ), sampi (Ϡ) ve jod/yod (j/y)', 'theta, phi, khi ve psi', 'epsilon, omikron, ēta ve ōmega'],
        answerIdx: 0,
        explain: 'digamma (rakam: stigma Ϛ), koppa, sampi yalnız rakam işareti olarak kalmış; jod/yod ise erkenden yok olmuştur.',
      },
      {
        q: 'Kelime başında DAİMA spiritus asper (῾ — sert nefes) alan tek ünlü harf hangisidir?',
        options: ['Ypsilon (Ὑ / ὑ → hü)', 'Omikron (Ὁ / ὁ)', 'Alpha (Ἁ / ἁ)'],
        answerIdx: 0,
        explain: 'Kelime başındaki ypsilon her zaman sert nefes (spiritus asper) alarak önünde “h” sesiyle okunur!',
      },
      {
        q: 'Herodotos’a göre (5.58.2) Yunanlar yeni alfabelerini kimlerden uyarlamış ve ona ne eklemişlerdir?',
        options: ['Fenikelilerin 22 ünsüzlü alfabesine sesli harfleri icat edip eklediler', 'Girit Linear A yazısına yeni ünsüzler eklediler', 'Romalılardan alıp 24 harfe indirdiler'],
        answerIdx: 0,
        explain: 'Yunanlar M.Ö. 8. yy’da “phoinikeia grammata” dedikleri 22 ünsüzlü Fenike alfabesine ünlü harfleri icat ederek eklediler.',
      },
    ],
  },
  {
    id: 'ders-1',
    number: 1,
    title: 'Tonlama, Cümle Mantığı ve İlk Fiiller',
    greekTitle: '1. ΔΕΡΣ · Ο ΔΙΚΑΙΟΠΟΛΙΣ (α-β)',
    subtitle: 'Vurgu kuralları, özne-nesne ayrımı, -ω / -έω fiilleri ve enklitikler — sade özet.',
    blocks: [
      {
        id: 'd1-accent',
        title: '1. Accentus (Tonlama) — Sadece 3 Temel Kural',
        badge: 'TEMEL',
        summary:
          'Eski Yunancada {{accentus|tonlama (accentus)}} müzikaldir ve her zaman yalnızca ünlü harfler üzerinde durur. Bir kelimenin en fazla son 3 hecesinde bulunabilir. Üç işaret vardır: {{acutus|acutus (´)}}, {{gravis|gravis (`)}} ve {{circumflexus|circumflexus (῀)}}.',
        bullets: [
          'Kısa ünlü her zaman {{acutus|acutus}} alır: νόμος, γέγραφα.',
          '{{circumflexus|Circumflexus (῀)}} yalnızca UZUN ünlüde ve sadece son 2 hecede bulunabilir (δῆμος, φιλεῖ).',
          'Son hece uzarsa vurgu sıkışır: Sondan 3. hecedeki {{acutus|acutus}} bir hece sağa kayar (ἄνθρωπος → ἀνθρώπου); sondan 2. hecedeki {{circumflexus|circumflexus}} ise yer değiştirmeden acutus olur (Κῦρος → Κύρου).',
          'Son hecesi acutus’lu kelimeyi noktalama olmadan yeni bir kelime izlerse acutus, {{gravis|gravis (`)}} olur: ποταμὸς καλός.',
        ],
        examples: [
          { greek: 'Ὅμηρος · Αἴγυπτος', tr: 'Sözcük başında acutus/gravis, {{spiritus|spiritus}}’un SAĞINDA durur.' },
          { greek: 'Οἶκος · ὧς', tr: 'Circumflexus ise spiritus’un ÜSTÜNDE durur.' },
          { greek: 'τοῖς δικαίοις', tr: 'Gerçek {{diftong|diftong}}da işaret daima 2. ünlüdedir.' },
        ],
        watchOut:
          'Fiillerde vurgu kuralı çok basittir: Son hece izin verdiği kadar GERİYE (sola) kaçar! (ἐθέλομεν · ama son hece uzun olunca ἐθέλω).',
      },
      {
        id: 'd1-verbs',
        title: '2. Şimdiki / Geniş Zaman (Praesens) ve Kaynaşmalı Fiiller',
        badge: 'FİİLLER',
        summary:
          'Yunanca sözlükte fiiller mastar değil, 1. tekil kişi (-ω) ile verilir. Praesens hem şimdiki ("çalışıyorum") hem geniş zamanı ("çalışırım") karşılar. Gövdesi -ε ile biten fiillerde {{contractio|ünlü kaynaşması (contractio)}} olur.',
        table: {
          title: 'İlk Derste Bilmen Gereken 3 Fiil Tipi (1. ve 3. Tekil)',
          headers: ['Kişi', 'Normal -ω (παιδεύω)', 'Kaynaşmalı -έω (ποιέω)', 'Olmak Fiili (εἰμί)'],
          rows: [
            {
              label: '1. Tekil (ben)',
              cells: [
                { text: 'παιδεύ-ω', tip: 'eğitiyorum / eğitirim' },
                { text: 'ποιέ-ω → ποιῶ', tip: 'ε + ω kaynaşıp ῶ (circumflexus) olur!', highlight: true },
                { text: 'εἰμί', tip: 'varım / -im (enklitik!)' },
              ],
            },
            {
              label: '3. Tekil (o)',
              cells: [
                { text: 'παιδεύ-ει', tip: 'eğitiyor / eğitir' },
                { text: 'ποιέ-ει → ποιεῖ', tip: 'ε + ει kaynaşıp εῖ olur!', highlight: true },
                { text: 'ἐστί(ν)', tip: 'vardır / -dir. Ünlü veya noktalama önünde -ν alır.' },
              ],
            },
          ],
        },
        examples: [
          { greek: 'ὁ Δικαιόπολις οἰκεῖ ἐν τοῖς ἀγροῖς.', tr: 'Dikaiopolis kırda yaşıyor.', note: 'οἰκέ-ει → οἰκεῖ' },
          { greek: 'ὁ κλῆρός ἐστι μικρός.', tr: 'Tarla küçüktür.', note: '{{enklitik|ἐστί}} yüzünden κλῆρός çift vurgu aldı!' },
        ],
      },
      {
        id: 'd1-sentence',
        title: '3. Cümle Öğeleri & Sözdizimi (Subiectum · Praedicatum · Obiectum)',
        badge: 'SYNTAXIS',
        summary:
          'Türkçede kelime sırası önemlidir ama Yunancada anlamı belirleyen şey kelimenin YERİ değil, HÂLİ (son eki + {{articulus|Articulus}})’dir. Ders notlarımızdaki Latince öğe terimleriyle bir cümleyi çözerken önce yükleme ({{praedicatum_nominale|Praedicatum}}), sonra {{nominativus|Subiectum}} (özne) ve {{obiectum|Obiectum directum}} (düz tümleç) öğelerine bak!',
        formula: '[Subiectum: ὁ ...-ος]  +  [Praedicatum verbale: fiil]  +  [Obiectum directum: τὸν ...-ον]',
        bullets: [
          '{{nominativus|Subiectum (Nominativus · ὁ φίλος)}} = Özne (Kim / Ne?).',
          '{{praedicatum_nominale|Praedicatum verbale vs nominale}}: Eylem fiili (γεωργεῖ) = Praedicatum verbale; bağ fiil (Verbum copulativum: ἐστί) + yüklem ismi/sıfatı (Nomen praedicativum: μικρός, αὐτουργός) = Praedicatum nominale.',
          '{{obiectum|Obiectum directum (Accusativus · τὸν φίλον)}} = Düz tümleç (Kimi / Neyi?) veya süre (Accusativus temporis: πολὺν χρόνον = uzun süre).',
          '{{sifat_konumu|Adiectivum’un Yeri Çok Kritik:}} Articulus ile ismin ARASINDAYSA tamlama (ὁ μικρὸς οἶκος = küçük ev); DIŞINDAYSA Nomen praedicativum olup tam cümle kurar (μικρὸς ὁ οἶκος = Ev küçüktür!).',
          'Verbum copulativum {{nu_efelkistikon|ἐστί(ν)}} çoğu zaman cümleden düşer: ὁ Δικαιόπολις αὐτουργός = Dikaiopolis çiftçidir.',
        ],
        examples: [
          { greek: 'ὁ ἄνθρωπος γεωργεῖ τὸν κλῆρον.', tr: 'Adam (Subiectum) tarlasını (Obiectum directum) işliyor (Praedicatum).' },
          { greek: 'τὸν κλῆρον γεωργεῖ ὁ ἄνθρωπος.', tr: 'Anlam AYNI — sadece Obiectum directum başa gelerek vurgulanmış!' },
        ],
      },
      {
        id: 'd1-enklitik',
        title: '4. Enklitikler ve Elisio (Küçük Ama Sınavda Sık Sorulanlar)',
        badge: 'İPUCU',
        summary:
          '{{enklitik|Enklitik sözcükler}} (şimdilik ἐστί(ν), γε) vurgularını önceki kelimeye yaslar. {{elisio|Elisio}} ise iki ünlü karşılaştığında ilk kelimenin son kısa ünlüsünün düşüp kesme (’) almasıdır.',
        bullets: [
          'Önceki kelime vurgusunu en geride taşıyorsa (ἄνθρωπος, κλῆρος), enklitikten önce SON HECESİNE EK ACUTUS alır: ἄνθρωπός ἐστι, ὁ κλῆρός ἐστι.',
          'Önceki kelimenin son hecesinde acutus varsa (καλός), enklitik önünde gravis’e DÖNÜŞMEZ: καλός ἐστι.',
          '{{elisio|Elisio}}: ἀλλὰ ἀεί → ἀλλ’ ἀεί (ama daima).',
          '{{alpha_privativum|Alpha privativum}}: ἀ- (ünlü önünde ἀν-) kelimeyi olumsuz yapar: ὀκνέω (tembellik ediyorum) → ἄοκνος (enerjik).',
        ],
      },
    ],
    quickChecks: [
      {
        q: '“ἄνθρωπος” kelimesi çekimde “ἀνθρώπου” olunca vurgu neden bir hece sağa kaydı?',
        options: ['Son hece (-ου) uzun olduğu için', 'Enklitik geldiği için', 'Gravis kuralı yüzünden'],
        answerIdx: 0,
        explain: 'Acutus sondan 3. hecede yalnızca son hece KISA ise kalabilir; -ου uzun olduğundan vurgu sondan 2. heceye kayar.',
      },
      {
        q: '“μικρὸς ὁ οἶκος” yapısında “μικρός” kelimesinin sözdizimi görevi nedir?',
        options: ['Artikel içi Adiectivum (küçük ev)', 'Nomen praedicativum (Ev küçüktür!)', 'Obiectum directum'],
        answerIdx: 1,
        explain: 'Sıfat articulus’un dışında durduğunda Nomen praedicativum olur ve gizli ἐστί ile tam cümle kurar.',
      },
      {
        q: '“ποιέ-ει” kaynaşmalı fiili metinde nasıl yazılır?',
        options: ['ποιέει', 'ποιεῖ', 'ποιοῦ'],
        answerIdx: 1,
        explain: 'ε + ει kaynaşır; ilk hecede acutus bulunduğu için sonuç circumflexus alır: ποιεῖ.',
      },
    ],
  },
  {
    id: 'ders-2',
    number: 2,
    title: 'Emir Kipi, 5 Hâl ve O-Gövdeli Tekil Çekim',
    greekTitle: '2. ΔΕΡΣ · Ο ΞΑΝΘΙΑΣ (α-β)',
    subtitle: 'Proklitik 10 kelime, tekil fiil & emir çekimi, 5 hâlin mantığı ve 2. isim çekimi.',
    blocks: [
      {
        id: 'd2-proklitik',
        title: '1. Aton (Proklitik) 10 Kelime & Olumsuzluk (οὐ vs μή)',
        badge: 'KURAL',
        summary:
          '{{proklitik|Proklitik (aton) kelimeler}} hiç vurgu almaz, sonraki kelimeye yaslanır. Sadece 10 tanedir: 4 artikel (ὁ, ἡ, οἱ, αἱ), 3 edat (ἐν, εἰς, ἐκ/ἐξ), 2 bağlaç (εἰ, ὡς) ve 1 olumsuzluk (οὐ/οὐκ/οὐχ).',
        bullets: [
          'Normal cümlede (bildirme kipi) olumsuzluk = οὐ (ünlü önünde οὐκ, sert nefes önünde οὐχ).',
          '{{imperativus|Emir kipinde}} ve {{infinitivus|mastarda}} olumsuzluk = DAİMA μή! (Μὴ καθεῦδε = Uyuma!).',
          'Özel istisna: οὐ + ἐστί yan yana gelince οὐ vurgu almaz, ἐστί vurgusunu başa çeker: οὐκ ἔστιν ("yoktur / değildir").',
          '{{men_de|μὲν ... δέ}} iki ifadeyi dengeler: ilk yarıda μέν çevrilmez, ikinci yarıdaki δέ "ise / ama" diye çevrilir.',
        ],
        examples: [
          { greek: 'ὁ δοῦλος οὐ πονεῖ.', tr: 'Köle çalışmıyor (bildirme → οὐ).' },
          { greek: 'μὴ ἀργὸς ἴσθι!', tr: 'Tembel olma! (emir → μή).' },
        ],
      },
      {
        id: 'd2-verbs2',
        title: '2. Tekil Fiil Çekimi ve Emir Kipi (Imperativus)',
        badge: 'FİİLLER',
        summary:
          'Eski Yunancada özneyi (ben/sen/o) fiilin son eki zaten söyler; ἐγώ (ben) veya σύ (sen) sadece özellikle vurgu yapmak için yazılır. {{imperativus|Emir kipinde}} olumsuzluğu μή ile kurarız.',
        table: {
          title: 'Tekil Şimdiki Zaman + 2. Tekil Emir Kipi',
          headers: ['Biçim', 'Normal -ω (παιδεύω)', 'Kaynaşmalı -έω (πονέω)', 'εἰμί (olmak)'],
          rows: [
            {
              label: '1. Tekil (ben)',
              cells: [
                { text: 'παιδεύ-ω', tip: 'eğitiyorum' },
                { text: 'πονῶ', tip: 'πονέ-ω → πονῶ' },
                { text: 'εἰμί', tip: 'varım / -im (enklitik)' },
              ],
            },
            {
              label: '2. Tekil (sen)',
              cells: [
                { text: 'παιδεύ-εις', tip: 'eğitiyorsun' },
                { text: 'πονεῖς', tip: 'πονέ-εις → πονεῖς' },
                { text: 'εἶ', tip: 'varsın / -sin (enklitik DEĞİL!)', highlight: true },
              ],
            },
            {
              label: '3. Tekil (o)',
              cells: [
                { text: 'παιδεύ-ει', tip: 'eğitiyor' },
                { text: 'πονεῖ', tip: 'πονέ-ει → πονεῖ' },
                { text: 'ἐστί(ν)', tip: 'vardır / -dir (enklitik)' },
              ],
            },
            {
              label: 'Emir (sen!)',
              cells: [
                { text: 'παίδευ-ε', tip: 'eğit! · σπεῦδε (acele et!)', highlight: true },
                { text: 'πόνει', tip: 'πόνε-ε → πόνει (çalış!)', highlight: true },
                { text: 'ἴσθι', tip: 'ol! · μὴ ἴσθι (olma!)', highlight: true },
              ],
            },
          ],
        },
      },
      {
        id: 'd2-cases',
        title: '3. İsmin 5 Hâli — Tek Bakışta Görev Rehberi',
        badge: 'ÇEVİRİ',
        summary:
          'Her Yunanca ismin 3 kimliği vardır: Cins (eril/dişil/nötr), Sayı (tekil/çoğul) ve Hâl. Çevirirken sadece şu 5 soruyu sorman yeterli:',
        bullets: [
          '{{nominativus|Nominativus}} → Subiectum (Kim? Ne?: ὁ φίλος) & Nomen praedicativum',
          '{{genitivus|Genetivus}} → Tamlayan (Kimin? Neyin?) + ἐκ/ἀπό ile Nereden? (τοῦ φίλου · ἐκ τοῦ οἴκου)',
          '{{dativus|Dativus}} → Obiectum indirectum (Kime?) + ἐν/ὑπό/πρός ile Dativus locativus (Nerede?: ἐν τῷ οἴκῳ — ASLA "nereye" değil!)',
          '{{accusativus|Accusativus}} → Obiectum directum (Kimi? Neyi?) + εἰς/πρός ile Nereye? (τὸν φίλον · εἰς τὸν ἀγρόν)',
          '{{vocativus|Vocativus}} → Seslenme! (ὦ φίλε! · ὦ δέσποτα!)',
        ],
      },
      {
        id: 'd2-odecl',
        title: '4. O-Gövdeli (2. Çekim) Tekil İsimler: Eril & Nötr',
        badge: 'TABLO',
        summary:
          'Çok rahat bir çekimdir: Tekil nominativus hariç ekler {{articulus|articulus}} ile birebir uyumludur! Nötr isimlerde Nom = Acc = Voc her zaman aynıdır.',
        table: {
          title: '2. Çekim Tekil Tablosu (Eklerin Üzerine Gel!)',
          headers: ['Hâl', 'Eril (ὁ φίλος · ὁ ἀγρός)', 'Nötr (τὸ μέτρον · τὸ δένδρον)'],
          rows: [
            {
              label: 'Nominativus',
              labelTip: 'Özne (Kim? / Ne?)',
              cells: [
                { text: 'ὁ φίλ-ος · ὁ ἀγρ-ός', tip: 'Son ek -ος' },
                { text: 'τὸ μέτρ-ον · τὸ δένδρ-ον', tip: 'Nötr tekil -ον' },
              ],
            },
            {
              label: 'Genitivus',
              labelTip: '-in / -den (Kimin?)',
              cells: [
                { text: 'τοῦ φίλ-ου · τοῦ ἀγρ-οῦ', tip: 'Son hecede acutus varsa gen./dat.ta circumflexus olur (ἀγρός → ἀγροῦ)!', highlight: true },
                { text: 'τοῦ μέτρ-ου · τοῦ δένδρ-ου', tip: 'Eril ile aynı: -ου' },
              ],
            },
            {
              label: 'Dativus',
              labelTip: '-e / -de (Kime? Nerede?)',
              cells: [
                { text: 'τῷ φίλ-ῳ · τῷ ἀγρ-ῷ', tip: 'Altta iota subscriptum (-ῳ)! Son hece acutus → circumflexus (ἀγρῷ).', highlight: true },
                { text: 'τῷ μέτρ-ῳ · τῷ δένδρ-ῳ', tip: 'Eril ile aynı: -ῳ' },
              ],
            },
            {
              label: 'Accusativus',
              labelTip: '-i / -e doğru (Kimi? Nereye?)',
              cells: [
                { text: 'τὸν φίλ-ον · τὸν ἀγρ-όν', tip: 'Belirtili nesne: -ον' },
                { text: 'τὸ μέτρ-ον · τὸ δένδρ-ον', tip: 'Nötrde Nom = Acc = Voc!' },
              ],
            },
            {
              label: 'Vocativus',
              labelTip: 'Seslenme (Ey ...!)',
              cells: [
                { text: 'ὦ φίλ-ε · ὦ ἀγρ-έ', tip: 'Eril -ος → -ε olur! (İstisna: ὦ θεός)', highlight: true },
                { text: 'ὦ μέτρ-ον · ὦ δένδρ-ον', tip: 'Nom. ile aynı!' },
              ],
            },
          ],
        },
        watchOut:
          'Altın Vurgu Kuralı: Son hecesi acutus’lu isimlerde (ἀγρός, ποταμός, φυτόν) Genitivus ve Dativus’ta vurgu mutlaka circumflexus olur: τοῦ ἀγροῦ, τῷ ἀγρῷ!',
      },
    ],
    quickChecks: [
      {
        q: '“Uyuma!” anlamına gelen olumsuz emir (Imperativus) hangisidir?',
        options: ['οὐ καθεῦδε!', 'μὴ καθεῦδε!', 'οὐκ καθεῦδε!'],
        answerIdx: 1,
        explain: 'Emir kipinde (Imperativus) ve mastarda (Infinitivus) olumsuzluk her zaman μή ile yapılır.',
      },
      {
        q: '“ὁ ἀγρός” isminin Dativus tekil biçimi (en + yer) hangisidir?',
        options: ['τῷ ἀγρῷ', 'τὸν ἀγρόν', 'τοῦ ἀγροῦ'],
        answerIdx: 0,
        explain: 'Son hecesi acutus’lu isimler Genetivus ve Dativus’ta circumflexus alır: τῷ ἀγρῷ (altta iota subscriptum!).',
      },
      {
        q: 'Aşağıdakilerden hangisi 10 proklitik (aton) kelimeden biri DEĞİLDİR?',
        options: ['ὁ / ἐν / εἰς', 'οὐ / ὡς / εἰ', 'τόν / τῷ'],
        answerIdx: 2,
        explain: 'Yalnızca ὁ, ἡ, οἱ, αἱ, ἐν, εἰς, ἐκ, εἰ, ὡς, οὐ tonsuz (proklitik) olur; τόν ve τῷ daima vurgu taşır.',
      },
    ],
  },
  {
    id: 'ders-3',
    number: 3,
    title: 'Çoğul Biçimler, Mastar (-ειν) ve Bağlaçlar',
    greekTitle: '3. ΔΕΡΣ · Ο ΑΡΟΤΟΣ (α-β)',
    subtitle: 'τέ...καί bağlacı, 3. çoğul & çoğul emir, mastar (infinitivus) ve 2. çekim çoğul tablosu.',
    blocks: [
      {
        id: 'd3-conj',
        title: '1. καί ve Enklitik τέ Bağlacı',
        badge: 'BAĞLAÇ',
        summary:
          'καί sadece "ve" değil, tek kelimenin önünde "de/da, bile" anlamı taşır. Çift kullanıldığında (καὶ ... καί veya {{enklitik|τέ}} ... καί) "hem ... hem de" diye çevrilir.',
        bullets: [
          'καί bağladığı kelimeden ÖNCE gelir; {{postpositivum|τέ}} ise bağladığı kelimeden SONRA gelir (Lat. -que gibi).',
          'Artikel varsa τέ araya girer: οἵ τε δοῦλοι καὶ οἱ πολῖται = hem köleler hem de yurttaşlar.',
          'Olumsuzda artık ... değil: bildirmede οὐκέτι, {{imperativus|emir}} ve {{infinitivus|mastarda}} μηκέτι!',
        ],
        examples: [
          { greek: 'ὅ τε δεσπότης καὶ ὁ δοῦλος', tr: 'hem efendi hem köle (τε yüzünden ὁ → ὅ vurgu aldı!)' },
          { greek: 'μηκέτι πόνει', tr: 'Artık çalışma! (emir olduğu için μηκέτι)' },
        ],
      },
      {
        id: 'd3-inf',
        title: '2. Mastar (Infinitivus) ve Çoğul Fiil Biçimleri',
        badge: 'FİİLLER',
        summary:
          '{{infinitivus|Infinitivus}} fiilin "-mek/-mak" hâlidir (-ειν / -εῖν / εἶναι). Özellikle δυνατόν ἐστι ("...mek mümkündür") ve ἐθέλω ("...mek istiyorum") ile birlikte her metinde karşına çıkar.',
        table: {
          title: '3. Derste Eklenen Biçimler (3. Çoğul, Çoğul Emir, Mastar)',
          headers: ['Biçim', '-ω Fiil (παιδεύω)', '-έω Kaynaşmalı (ποιέω)', 'εἰμί (olmak)'],
          rows: [
            {
              label: '3. Çoğul (onlar)',
              cells: [
                { text: 'παιδεύ-ουσι(ν)', tip: 'eğitiyorlar · çekiyorlar (ἕλκουσι)' },
                { text: 'ποιοῦσι(ν)', tip: 'ποιέ-ουσι → ποιοῦσι', highlight: true },
                { text: 'εἰσί(ν)', tip: 'vardırlar / -dirler (enklitik)' },
              ],
            },
            {
              label: 'Emir Çoğul (siz!)',
              cells: [
                { text: 'παιδεύ-ετε', tip: 'eğitin! · σπεύδετε (acele edin!)' },
                { text: 'ποιεῖτε', tip: 'ποιέ-ετε → ποιεῖτε', highlight: true },
                { text: 'ἔστε', tip: 'olun! · μὴ ἀργοὶ ἔστε!' },
              ],
            },
            {
              label: 'Mastar (-mek)',
              cells: [
                { text: 'παιδεύ-ειν', tip: 'eğitmek · αἴρειν (kaldırmak)' },
                { text: 'ποιεῖν', tip: 'yapmak · ἀροῦν (sürmek, -όω)', highlight: true },
                { text: 'εἶναι', tip: 'olmak' },
              ],
            },
          ],
        },
        examples: [
          { greek: 'οὐ δυνατόν ἐστιν αἴρειν αὐτόν.', tr: 'Onu kaldırmak mümkün değildir.' },
          { greek: 'τὸ παιδεύειν ἐστὶ καλόν.', tr: 'Eğitmek güzeldir (mastar nötr tekil isim gibi davranır).' },
        ],
      },
      {
        id: 'd3-oplural',
        title: '3. 2. Çekim Çoğul Tablosu & Vurgu Kayması Özeti',
        badge: 'TABLO',
        summary:
          '2. çekim çoğul ekleri yine {{articulus|articulus}} ile birebir eşleşir. Nötr çoğulda Nom = Acc = Voc her zaman -α ile biter (τὰ δένδρα).',
        table: {
          title: '2. Çekim (O-Gövdeli) Çoğul Tablosu',
          headers: ['Hâl', 'Eril Çoğul (οἱ καλοὶ ἀγροί)', 'Nötr Çoğul (τὰ καλὰ δένδρα)'],
          rows: [
            {
              label: 'Nom. / Voc.',
              cells: [
                { text: 'οἱ / ὦ καλοὶ ἀγροί', tip: 'Sondaki -οι kısa sayılır! (οἱ ἄνθρωποι, οἱ δῆμοι)', highlight: true },
                { text: 'τὰ / ὦ καλὰ δένδρα', tip: 'Nötr çoğul hep -α!' },
              ],
            },
            {
              label: 'Genitivus',
              cells: [
                { text: 'τῶν καλῶν ἀγρῶν', tip: 'Tüm cinslerde çoğul gen. artikeli τῶν!' },
                { text: 'τῶν καλῶν δένδρων', tip: 'Son hece uzun (-ων) → ἄνθρωπος → ἀνθρώπων!' },
              ],
            },
            {
              label: 'Dativus',
              cells: [
                { text: 'τοῖς καλοῖς ἀγροῖς', tip: '-οις uzundur!' },
                { text: 'τοῖς καλοῖς δένδροις', tip: 'Eril ile aynı: τοῖς ... -οις' },
              ],
            },
            {
              label: 'Accusativus',
              cells: [
                { text: 'τοὺς καλοὺς ἀγρούς', tip: 'Eril çoğul nesne: τούς ... -ούς' },
                { text: 'τὰ καλὰ δένδρα', tip: 'Nötrde Nom = Acc = Voc!' },
              ],
            },
          ],
        },
        watchOut:
          'Sondaki -οι kısa kabul edildiği için: ὁ ἄνθρωπος → οἱ ἄνθρωποι (vurgu geri döner!) ve ὁ δῆμος → οἱ δῆμοι (circumflexus korunur!). Ama gen. τῶν ἀνθρώπων, τῶν δήμων!',
      },
    ],
    quickChecks: [
      {
        q: '“οἵ τε δοῦλοι καὶ οἱ πολῖται” ifadesinde normalde tonsuz olan “οἱ” neden vurgu (οἵ) aldı?',
        options: ['Ardından enklitik τέ geldiği için', 'Çoğul özne olduğu için', 'Son hece uzun olduğu için'],
        answerIdx: 0,
        explain: 'Proklitik kelimeler arkalarından enklitik (τέ, ἐστί vb.) geldiğinde üstlerine acutus alır: οἵ τε.',
      },
      {
        q: '“ποιέω” fiilinin mastarı (Infinitivus) ve 2. çoğul emir (Imperativus) biçimi hangisidir?',
        options: ['ποιεῖν / ποιεῖτε', 'ποιέειν / ποιέετε', 'ποιοῦν / ποιοῦτε'],
        answerIdx: 0,
        explain: 'ε + ειν → εῖν (ποιεῖν) ve ε + ετε → εῖτε (ποιεῖτε) biçiminde kaynaşır.',
      },
      {
        q: '“οἱ ἄνθρωποι” biçiminde vurgunun sondan 3. hecede kalabilmesinin sebebi nedir?',
        options: ['Kelime sonundaki -οι vurgu hesabında KISA sayılır', 'Çoğulda vurgu kuralı yoktur', 'Özel isim istisnasıdır'],
        answerIdx: 0,
        explain: 'İsim çekiminde kelime sonundaki -οι ve -αι diftongları kısa sayılır; bu yüzden ἄνθρωποι doğrudur.',
      },
    ],
  },
  {
    id: 'ders-4',
    number: 4,
    title: 'Tam Fiil Çekimi, 1. İsim Çekimi (A-Gövde) & Sıfatlar',
    greekTitle: '4. ΔΕΡΣ · ΠΡΟΣ ΤΗΙ ΚΡΗΝΗΙ (α-β)',
    subtitle: 'Tüm şimdiki zaman kişileri, A-gövdeli dişil/eril isimler, nötr çoğul istisnası, μέγας/πολύς/ἄλλος ve zarflar.',
    blocks: [
      {
        id: 'd4-allverbs',
        title: '1. Şimdiki Zaman — Tüm 6 Kişi Tam Tablo',
        badge: 'TAM TABLO',
        summary:
          'Artık 1. çoğul ("biz: -ομεν") ve 2. çoğul ("siz: -ετε") eklendi; şimdiki zamanın tüm kişilerini tamamladın! -έω fiillerinde {{contractio|ε+ε→ει, ε+ο→ου}} kaynaşmasını unutma.',
        table: {
          title: 'Tempus Praesens Indicativus (Etken Çatı · Tam Çekim)',
          headers: ['Kişi', '-ω Fiil (παιδεύω)', '-έω Kaynaşmalı (ποιέω)', 'εἰμί (olmak)'],
          rows: [
            { label: '1. Tekil (ben)', cells: [{ text: 'παιδεύ-ω' }, { text: 'ποιῶ', tip: 'ποιέ-ω' }, { text: 'εἰμί', tip: 'enkl.' }] },
            { label: '2. Tekil (sen)', cells: [{ text: 'παιδεύ-εις' }, { text: 'ποιεῖς', tip: 'ποιέ-εις' }, { text: 'εἶ', tip: 'enkl. DEĞİL' }] },
            { label: '3. Tekil (o)', cells: [{ text: 'παιδεύ-ει' }, { text: 'ποιεῖ', tip: 'ποιέ-ει' }, { text: 'ἐστί(ν)', tip: 'enkl.' }] },
            { label: '1. Çoğul (biz)', cells: [{ text: 'παιδεύ-ομεν', highlight: true }, { text: 'ποιοῦμεν', tip: 'ποιέ-ομεν → ποιοῦμεν', highlight: true }, { text: 'ἐσμέν', tip: 'enkl.', highlight: true }] },
            { label: '2. Çoğul (siz)', cells: [{ text: 'παιδεύ-ετε', highlight: true }, { text: 'ποιεῖτε', tip: 'ποιέ-ετε → ποιεῖτε', highlight: true }, { text: 'ἐστέ', tip: 'enkl.', highlight: true }] },
            { label: '3. Çoğul (onlar)', cells: [{ text: 'παιδεύ-ουσι(ν)' }, { text: 'ποιοῦσι(ν)', tip: 'ποιέ-ουσι → ποιοῦσι' }, { text: 'εἰσί(ν)', tip: 'enkl.' }] },
          ],
        },
      },
      {
        id: 'd4-adecl-fem',
        title: '2. 1. İsim Çekimi (A-Gövdeli Dişil İsimler)',
        badge: '1. ÇEKİM',
        summary:
          'Üç alt tipi vardır ama korkma — kural tek bir kısaltmada: {{alpha_purum|E - İ - R (ε, ι, ρ)}}! α bu 3 harften sonra gelirse tekilde korunur (ἡμέρᾱ, ὑδρίᾱ); başka harften sonra ise η olur (κρήνη, λύπη) veya gen./dat.’ta η’ya döner (θάλαττα → θαλάττης). Çoğul ekleri HEPSİNDE AYNIDIR!',
        table: {
          title: '1. Çekim Dişil (Tekil + Ortak Çoğul)',
          headers: ['Hâl', 'α purum (ε,ι,ρ sonrası)', 'η’lı (diğer sesler)', 'ᾰ impurum (kısa α)', 'Çoğul (HEPSİNDE AYNI!)'],
          rows: [
            {
              label: 'Nom. / Voc.',
              cells: [
                { text: 'ἡ ἡμέρ-ᾱ' },
                { text: 'ἡ κρήν-η' },
                { text: 'ἡ θάλαττ-ᾰ' },
                { text: 'αἱ -αι', tip: 'Sondaki -αι kısa sayılır!' },
              ],
            },
            {
              label: 'Genitivus',
              cells: [
                { text: 'τῆς ἡμέρ-ᾱς' },
                { text: 'τῆς κρήν-ης' },
                { text: 'τῆς θαλάττ-ης', tip: 'Burada η oldu!', highlight: true },
                { text: 'τῶν -ῶν', tip: 'A-gövdeli BÜTÜN İSİMLERDE çoğul gen. DAİMA son hecede circumflexus (-ῶν)!', highlight: true },
              ],
            },
            {
              label: 'Dativus',
              cells: [
                { text: 'τῇ ἡμέρ-ᾳ' },
                { text: 'τῇ κρήν-ῃ' },
                { text: 'τῇ θαλάττ-ῃ', tip: 'Burada da η oldu!', highlight: true },
                { text: 'ταῖς -αις' },
              ],
            },
            {
              label: 'Accusativus',
              cells: [
                { text: 'τὴν ἡμέρ-ᾱν' },
                { text: 'τὴν κρήν-ην' },
                { text: 'τὴν θάλαττ-ᾰν', tip: 'Acc.’ta tekrar α!' },
                { text: 'τὰς -ᾱς', tip: 'Çoğul acc. -ᾱς daima uzundur.' },
              ],
            },
          ],
        },
        watchOut:
          'Sınavda altın kural: 1. çekim İSİMLERİN çoğul genitivus’u istisnasız son hecede circumflexus alır (τῶν ἡμερῶν, τῶν θαλαττῶν, τῶν δεσποτῶν). AMA sıfatlarda bu kural geçmez (δικαίων)!',
      },
      {
        id: 'd4-adecl-masc',
        title: '3. 1. Çekimde Eril İsimler (ὁ δεσπότης, ὁ Ξανθίᾱς) & O-Gövdeli Dişiller (ἡ ὁδός)',
        badge: 'DİKKAT',
        summary:
          'ὁ δεσπότης (efendi) ve ὁ Ξανθίᾱς (Ksanthias) 1. çekimdedir ama ERİLDİR! Sadece tekil Nom (-ς alır), Gen (-ου olur!) ve Voc (-ς düşer) farklıdır; gerisi dişil 1. çekimle aynıdır. Tersine ἡ ὁδός (yol), ἡ νόσος (hastalık), ἡ βίβλος (kitap) ise O-gövdeli ama DİŞİLDİR!',
        table: {
          title: '1. Çekim Eril İsimler (Tekil + Çoğul)',
          headers: ['Hâl', 'ὁ δεσπότης (-ης)', 'ὁ Ξανθίᾱς (-ᾱς)', 'Çoğul (οἱ δεσπόται)'],
          rows: [
            { label: 'Nominativus', cells: [{ text: 'ὁ δεσπότ-ης', tip: 'Eril olduğu için -ς aldı!' }, { text: 'ὁ Ξανθί-ᾱς', tip: 'ι sonrası -ᾱς' }, { text: 'οἱ δεσπότ-αι' }] },
            { label: 'Genitivus', cells: [{ text: 'τοῦ δεσπότ-ου', tip: 'O-çekimi etkisiyle -ου!', highlight: true }, { text: 'τοῦ Ξανθί-ου', tip: '-ου!', highlight: true }, { text: 'τῶν δεσποτ-ῶν', tip: 'Son hecede circumflexus!', highlight: true }] },
            { label: 'Dativus', cells: [{ text: 'τῷ δεσπότ-ῃ' }, { text: 'τῷ Ξανθί-ᾳ' }, { text: 'τοῖς δεσπότ-αις' }] },
            { label: 'Accusativus', cells: [{ text: 'τὸν δεσπότ-ην' }, { text: 'τὸν Ξανθί-ᾱν' }, { text: 'τοὺς δεσπότ-ᾱς' }] },
            { label: 'Vocativus', cells: [{ text: 'ὦ δέσποτ-ᾰ', tip: '-της ile bitenlerde kısa -ᾰ!', highlight: true }, { text: 'ὦ Ξανθί-ᾱ', tip: 'Sadece -ς düştü!' }, { text: 'ὦ δεσπότ-αι' }] },
          ],
        },
        bullets: [
          'O-gövdeli dişil isim (ἡ ὁδός, ἡ νόσος): Ekleri tamamen ἀγρός gibidir, yalnızca başındaki {{articulus|articulus}} dişildir (ἡ ὁδός, τῆς ὁδοῦ, τῇ ὁδῷ, τὴν ὁδόν)!',
          'Bileşik sıfatlar {{iki_bitimli|iki bitimlidir}}: ἡ ἀργὸς γυνή, ἡ ἄδικος γυνή (ayrı -η biçimi yok!).',
        ],
      },
      {
        id: 'd4-special',
        title: '4. Nötr Çoğul Kuralı, μέγας / πολύς / ἄλλος ve Zarflar (-ως)',
        badge: 'SINAV FAVORİSİ',
        summary:
          '4. dersin sonunda çeviride en çok işine yarayacak 3 kısa kural: {{neutrum_cogul|nötr çoğul özne istisnası}}, çift gövdeli sıfatlar (μέγας, πολύς) ve sıfattan zarf türetme.',
        bullets: [
          '{{neutrum_cogul|Nötr Çoğul Özne + Tekil Fiil}}: τὰ ζῷα τρέχει ("Hayvanlar koşuyor") · τὰ ζῷά ἐστι καλά ("Hayvanlar güzeldir").',
          'μέγας (büyük) ve πολύς (çok): Sadece eril/nötr tekil Nom & Acc kısa gövdelidir (μέγας/μέγαν/μέγα ve πολύς/πολύν/πολύ); DİĞER TÜM HÂLLER normal μεγαλο- / πολλο- gövdesiyle çekilir (μεγάλη, μεγάλοι, πολλή, πολλοί)!',
          'ἄλλος, ἄλλη, ἄλλο (diğer): Nötr tekil Nom/Acc’ta -ν yoktur (τὸ ἄλλο, tıpkı τό gibi!).',
          'Zarf yapmak çok kolay: Sıfatın çoğul genitivus’undaki -ων yerine -ως koy! καλῶν → καλῶς (güzelce), δικαίων → δικαίως (adilce), σοφῶν → σοφῶς (bilgece).',
        ],
        examples: [
          { greek: 'πολὺν χρόνον vs πολλαὶ βίβλοι', tr: 'Sayılamazda tekil (Accusativus temporis: uzun süre), sayılabilirde çoğul (birçok kitap)!' },
          { greek: 'ἄλλα ἄλλοις καλά.', tr: 'Başka şeyler başka kişilere güzeldir (Zevkler ve renkler tartışılmaz).' },
        ],
      },
    ],
    quickChecks: [
      {
        q: '“ἡ θάλαττα” isminin Genetivus tekil biçimi hangisidir?',
        options: ['τῆς θαλάττας', 'τῆς θαλάττης', 'τῆς θάλαττης'],
        answerIdx: 1,
        explain: 'τ harfi E-İ-R (ε, ι, ρ) dışında olduğu için α impurum Gen./Dat.’ta η olur; son hece uzayınca vurgu sağa kayar: θαλάττης.',
      },
      {
        q: '“τὰ ζῷα …” (Hayvanlar koşuyor) cümlesinde boşluğa hangi fiil gelmelidir?',
        options: ['τρέχει (3. tekil!)', 'τρέχουσι (3. çoğul)', 'τρέχομεν'],
        answerIdx: 0,
        explain: 'Altın kural: Nötr çoğul Subiectum (τὰ ζῷα) daima 3. tekil fiil alır → τὰ ζῷα τρέχει!',
      },
      {
        q: '1. çekim eril “ὁ δεσπότης” isminin Tekil Genetivus ve Tekil Vocativus biçimi hangisidir?',
        options: ['τοῦ δεσπότου / ὦ δέσποτα', 'τῆς δεσπότης / ὦ δεσπότης', 'τοῦ δεσπότης / ὦ δεσπότε'],
        answerIdx: 0,
        explain: '1. çekim erillerde Gen. Sg. -ου (O-çekimi etkisi) ve -της bitişlilerde Voc. Sg. kısa -α olur: ὦ δέσποτα!',
      },
    ],
  },
  {
    id: 'ders-5',
    number: 5,
    title: '-άω / -όω Kaynaşmalı Fiiller, αὐτός ve Ortaç Girişi',
    greekTitle: '5. ΔΕΡΣ · Ο ΛΥΚΟΣ (α)',
    subtitle: '5α metnindeki yeni yapılar: ὁράω / βοάω (-άω), πληρόω (-όω), αὐτός’un 3 görevi, Participium ve οὔτε…οὔτε.',
    blocks: [
      {
        id: 'd5-acontract',
        title: '1. -άω (ὁράω, βοάω) ve -όω (πληρόω) Kaynaşmalı Fiiller',
        badge: 'FİİLLER',
        summary:
          '5α metninde (“ὁ Φίλιππος λαγὼν ὁρᾷ”, “μέγα βοᾷ”) karşımıza çıkan {{contractio_alpha|-άω kaynaşmalı fiiller}} çok düzenli bir kurala uyar: O-sesleri (ο, ω, ου) kazanıp ω olur; E-sesleri (ε, ει) α’yı uzatıp ᾱ/ᾷ yapar! 4. dersten tanıdığın -όω (πληρόω) fiillerinde ise neredeyse her birleşim ου/οι verir.',
        formula: 'α + {ο, ω, ου} → ω   ·   α + ε → ᾱ   ·   α + ει → ᾷ   ·   Mastar: ὁρά-ειν → ὁρᾶν (iota yok!)',
        table: {
          title: 'Üç Kaynaşmalı Fiil Tipi Yan Yana (-έω · -άω · -όω)',
          headers: ['Biçim', '-έω (ποιέω)', '-άω (ὁράω · görmek)', '-όω (πληρόω · doldurmak)'],
          rows: [
            {
              label: '1. Sg. (ben)',
              cells: [
                { text: 'ποιῶ' },
                { text: 'ὁρῶ', tip: 'ὁρά-ω → ὁρῶ (α + ω → ῶ)', highlight: true },
                { text: 'πληρῶ', tip: 'πληρό-ω → πληρῶ' },
              ],
            },
            {
              label: '2. Sg. (sen)',
              cells: [
                { text: 'ποιεῖς' },
                { text: 'ὁρᾷς', tip: 'ὁρά-εις → ὁρᾷς (iota alta iner!)', highlight: true },
                { text: 'πληροῖς', tip: 'πληρό-εις → πληροῖς' },
              ],
            },
            {
              label: '3. Sg. (o)',
              cells: [
                { text: 'ποιεῖ' },
                { text: 'ὁρᾷ', tip: 'ὁρά-ει → ὁρᾷ (βοά-ει → βοᾷ)', highlight: true },
                { text: 'πληροῖ', tip: 'πληρό-ει → πληροῖ' },
              ],
            },
            {
              label: '1. Pl. (biz)',
              cells: [
                { text: 'ποιοῦμεν' },
                { text: 'ὁρῶμεν', tip: 'ὁρά-ομεν → ὁρῶμεν (o kazanır!)' },
                { text: 'πληροῦμεν', tip: 'πληρό-ομεν → πληροῦμεν' },
              ],
            },
            {
              label: '2. Pl. (siz)',
              cells: [
                { text: 'ποιεῖτε' },
                { text: 'ὁρᾶτε', tip: 'ὁρά-ετε → ὁρᾶτε (α + ε → ᾱ!)' },
                { text: 'πληροῦτε', tip: 'πληρό-ετε → πληροῦτε' },
              ],
            },
            {
              label: '3. Pl. (onlar)',
              cells: [
                { text: 'ποιοῦσι(ν)' },
                { text: 'ὁρῶσι(ν)', tip: 'ὁρά-ουσι → ὁρῶσι(ν)', highlight: true },
                { text: 'πληροῦσι(ν)', tip: 'πληρό-ουσι → πληροῦσι(ν)' },
              ],
            },
            {
              label: 'Infinitivus (-mek)',
              labelTip: 'Mastar biçimi',
              cells: [
                { text: 'ποιεῖν' },
                { text: 'ὁρᾶν', tip: 'DİKKAT: Altta iota YOK! (ὁρά-εν → ὁρᾶν)', highlight: true },
                { text: 'πληροῦν', tip: 'πληρό-εν → πληροῦν' },
              ],
            },
            {
              label: 'Imperativus 2. Sg.',
              labelTip: 'Tekil emir kipi',
              cells: [
                { text: 'ποίει' },
                { text: 'ὅρα', tip: 'ὅρα-ε → ὅρα (bak!)' },
                { text: 'πλήρου', tip: 'πλήρο-ε → πλήρου (doldur!)' },
              ],
            },
          ],
        },
        examples: [
          { greek: 'ὁ Φίλιππος λαγὼν ὁρᾷ.', tr: 'Philippos bir tavşan görüyor.', note: 'ὁρά-ει → ὁρᾷ' },
          { greek: 'οὐ δυνατόν ἐστιν ὁρᾶν οὔτε τὸν κύνα οὔτε τὸν λαγών.', tr: 'Ne köpeği ne tavşanı görmek mümkün.', note: 'Infinitivus: ὁρᾶν (iota yok!)' },
        ],
        watchOut:
          'ὁράω sert nefesli (῾) olduğu için önüne olumsuzluk gelince οὐχ olur: οὐχ ὁρᾷ τὸν κύνα ("köpeği görmüyor")!',
      },
      {
        id: 'd5-autos',
        title: '2. Sınavın Yıldızı: αὐτός, αὐτή, αὐτό — 3 Farklı Görev!',
        badge: 'ZAMİR',
        summary:
          '4. ve 5. ders metinlerinde sıkça geçen {{autos|αὐτός, αὐτή, αὐτό}} tamamen normal 1–2. çekim sıfatları gibi çekilir (yalnızca nötr Nom./Acc. tekilde -ν düşer: αὐτό!). Ama cümledeki YERİNE göre 3 farklı anlama bürünür:',
        table: {
          title: 'αὐτός’un 3 Kullanımı (Yerine Bak, Anlamı Anında Çöz!)',
          headers: ['Konum / Hâl', 'Örnek', 'Anlamı & Görevi'],
          rows: [
            {
              label: '1. Artikel DIŞINDA (veya Nom.)',
              labelTip: 'Vurgulayıcı (intensivum)',
              cells: [
                { text: 'οἱ ἄνδρες αὐτοί', tip: 'αὐτοί artikelin dışında ve Nominativus!' },
                { text: 'adamların BİZZAT KENDİLERİ', highlight: true },
              ],
            },
            {
              label: '2. Tek başına Oblique (Gen/Dat/Acc)',
              labelTip: '3. şahıs zamiri (Pronomen personale)',
              cells: [
                { text: 'ὁρᾷ αὐτόν · πείθουσιν αὐτούς', tip: 'Nominativus’ta asla 3. şahıs zamiri olmaz!' },
                { text: 'ONU görüyor · ONLARI ikna ediyorlar', highlight: true },
              ],
            },
            {
              label: '3. ARTİKEL + αὐτός + İSİM',
              labelTip: 'Özdeşlik sıfatı (idem)',
              cells: [
                { text: 'ὁ αὐτὸς ἀνήρ · ἡ αὐτὴ ὁδός', tip: 'αὐτός tam artikelin hemen arkasında!' },
                { text: 'AYNI adam · AYNI yol', highlight: true },
              ],
            },
          ],
        },
        watchOut:
          'αὐτός’un nötr tekil Nom./Acc. hâli “αὐτόν” değil “αὐτό”dur (tıpkı τό ve ἄλλο gibi!).',
      },
      {
        id: 'd5-part-kalip',
        title: '3. Ortaç Girişi (Participium) ve 5α’daki Yeni Kalıplar',
        badge: '5α METİN',
        summary:
          '5α metninde iki çok önemli sözdizimi kapısı açılır: {{participium|Participium}} (ortaç: “koşan tavşan”) ve yeni bağlaç/edat kalıpları (οὔτε…οὔτε, ἅμα + Dat., ἀνά + Acc., οὕτω…ὥστε).',
        bullets: [
          '{{participium|Participium praesentis}}: “λαγὼν ὁρᾷ ἐν τῷ ἀγρῷ τρέχοντα” → τρέχοντα (Acc. Sg. m.) “koşan” sıfat-fiili, λαγών nesnesine (Obiectum directum) uyum sağlar.',
          'οὔτε … οὔτε = “ne … ne de …” (çift olumsuz bağlaç: οὔτε τὸν κύνα οὔτε τὸν λαγών).',
          'οὕτω … ὥστε = “o kadar … ki …” (sonuç cümlesi: οὕτω ταχέως τρέχουσιν ὥστε…).',
          'Yeni edatlar: ἀνά + Accusativus = “boyunca / yukarı doğru” (ἀνὰ τὴν ὁδόν, ἀνὰ τὸ ὄρος); μετά + Accusativus = “peşinden / -den sonra” (μετ’ αὐτούς); ἅμα + Dativus = “ile birlikte” (ἅμα τῷ παιδί).',
          'Düzensiz sık emirler: ἴθι δή! (“Haydi, yürü!” ← εἶμι), ἐλθέ! (“Gel!”), ἐπάνελθε! (“Geri dön!”).',
        ],
        examples: [
          { greek: 'σπεύδει ἅμα τῷ παιδὶ ἀνὰ τὴν ὁδόν.', tr: 'Çocukla birlikte (ἅμα + Dat.) yol boyunca (ἀνά + Acc.) acele eder.' },
          { greek: 'εἰς ἄκρον τὸ ὄρος', tr: 'Dağın en tepesine / zirvesine (ἄκρος artikel dışında → “...in ucu/zirvesi”!).' },
        ],
      },
    ],
    quickChecks: [
      {
        q: '“ὁράω” (görmek) fiilinin 3. tekil şimdiki zamanı ve mastarı (Infinitivus) hangisidir?',
        options: ['ὁρᾷ (3. sg.) / ὁρᾶν (inf.)', 'ὁρᾶ (3. sg.) / ὁρᾷν (inf.)', 'ὁρεῖ (3. sg.) / ὁρεῖν (inf.)'],
        answerIdx: 0,
        explain: '3. tekil ὁρά-ει → ὁρᾷ (altta iota var!), mastar ise ὁρά-εν → ὁρᾶν (altta iota YOK!).',
      },
      {
        q: '“ὁ αὐτὸς δοῦλος” ile “ὁ δοῦλος αὐτός” arasındaki anlam farkı nedir?',
        options: ['Aynı köle vs Kölenin bizzat kendisi', 'İkisi de aynı anlamdadır', 'O köle vs Köleyi'],
        answerIdx: 0,
        explain: 'Artikelin hemen arkasında duran αὐτός “aynı”, artikelin dışında duran αὐτός “bizzat kendisi” anlamına gelir.',
      },
      {
        q: '“λαγὼν ὁρᾷ τρέχοντα” cümlesinde “τρέχοντα” neden Accusativus hâlindedir?',
        options: ['Nitelediği λαγών (Obiectum directum) Accusativus olduğu için', 'Fiil her zaman Accusativus alır', 'Çoğul özne olduğu için'],
        answerIdx: 0,
        explain: 'Participium (ortaç) sıfat gibi davranır; nitelediği λαγών (Acc. Sg. m.) ile cins, sayı ve hâl uyumu kurar.',
      },
    ],
  },
  {
    id: 'ders-6-polis',
    number: 6,
    title: 'Polis, Asty (πόλις καὶ ἄστυ) & Panhellenizm',
    greekTitle: 'ΠΟΛΙΣ, ΑΣΤΥ ΚΑΙ ΠΑΝΕΛΛΗΝΙΣΜΟΣ',
    subtitle: 'Kent devletinin yapısı (akropolis · asty · agora · khora), proksenia, 5 Panhellenik unsur, Homeros ve Aristoteles (eu zēn).',
    blocks: [
      {
        id: 'd6-polis',
        title: '1. Polis (πόλις) Nedir? Nüfus, Bağımsızlık & Proksenia',
        badge: 'POLİS',
        summary:
          'Yunan kavimleri soy ve dil birliğine karşın tek bir politik birlik kuramamıştı; en temel birlikleri Türkçeye “kent”, “devlet” ya da “kent devleti” diye çevrilen {{polis_asty|πόλις (polis)}} idi.',
        bullets: [
          'En Basit Tanımı: Toprak bütünlüğü olan, ekonomik olarak kendine yeten, içte ve dışta bağımsız; politik, askerî ve dinsel bir birlik.',
          'Nüfus Ölçeği (Bederman 2001): Klasik Devir’de belki yalnızca bir düzine polis’te nüfus 10.000 yurttaşın (veya göçmenlerle 50.000 kişinin) üzerindeydi. M.Ö. 5. yüzyılda nüfusu 300.000’in üzerine çıkan yalnızca iki polis vardı: Atina ve Sparta!',
          'Neden hem “kent” hem “devlet”?: Tek kentten oluşup seçilmiş/atanmış görevlilerin kamu hizmeti yürütmesi belediyeye benzer (“kent”); ancak ekonomik/politik bağımsızlığı, kendi yasaları ve elçilik (proksenia) kurumuyla bağımsız bir “devlet” gibi yönetilir.',
        ],
      },
      {
        id: 'd6-layers',
        title: '2. Polis’in 3 Katmanı: Akropolis + Asty + Khora',
        badge: 'YAPI',
        summary:
          '{{polis_asty|Polis}} yalnızca surların içindeki evlerden ibaret değildir; hem surlarla korunan iki katmanlı iç yapıyı (ἀκρόπολις + ἄστυ) hem de sur dışındaki kırsal alanı (χώρα) birlikte kapsar!',
        formula: 'πόλις  =  ἀκρόπολις (tepe / dinsel merkez)  +  ἄστυ (surlu kent merkezi & agora)  +  χώρα (kırsal alan & ἀγρός’lar)',
        table: {
          title: 'Polis’in Mekânsal Bölümleri ve Görevleri',
          headers: ['Yunanca Kavram', 'Konumu', 'İşlevi & İçindeki Yapılar'],
          rows: [
            {
              label: 'ἀκρόπολις (akropolis)',
              labelTip: 'ἄκρος (“en üstteki”) + πόλις',
              cells: [
                { text: 'Surların içi · En üst tepe', highlight: true },
                { text: 'Dinsel yaşamın merkezi ve savaş durumunda halkın çekildiği en korunaklı sığınak (etrafı surlu)', tip: 'Etimoloji: ἄκρος + πόλις!' },
              ],
            },
            {
              label: 'ἄστυ (asty)',
              labelTip: 'Romalıların “urbs” kullanımı gibi!',
              cells: [
                { text: 'Surların içi · Kent merkezi', highlight: true },
                { text: 'Evler, kamu binaları, agora, dükkânlar, tapınak, tiyatro, stadion, liman ve Prytaneis’in yuvarlak kamu binası (tholos)', tip: 'Atinalılar kent anlamında ἄστυ kullanmıştır.' },
              ],
            },
            {
              label: 'ἀγορά (agora)',
              labelTip: 'Asty’nin toplumsal kalbi',
              cells: [
                { text: 'Asty’nin içinde (“kent meydanı / çarşı”)' },
                { text: 'Yurttaş buluşması, ticari/ekonomik etkinlikler, politik konuşmalar, kamu gösterileri ve etrafında dükkânlar', highlight: true },
              ],
            },
            {
              label: 'χώρα (khōra)',
              labelTip: 'Surların içi kadar önemlidir!',
              cells: [
                { text: 'Surların dışı · Kırsal alan' },
                { text: 'İçinde ekim-dikim işlerinin yapıldığı ἀγρός’lar (tarlalar/araziler) bulunur ve polis’e dâhildir', highlight: true },
              ],
            },
          ],
        },
        watchOut:
          'Kritik Sınav Ayrımı: Eğer ἄστυ ve πόλις aynı cümlede birlikte kullanılmışsa, ἄστυ maddi anlamda içinde binalar bulunan kenti, πόλις ise yurttaş topluluğunu ifade eder!',
      },
      {
        id: 'd6-panhellen',
        title: '3. Panhellenizm, 5 Birleştirici Unsur, Homeros & Aristoteles (eu zēn)',
        badge: 'PANHELLENİZM',
        summary:
          '{{panhellenizm|Panhellenizm}}, Homeros’ta geçen Panhellēnes (“bütün Hellenler”) sözcüğünden türetilmiş modern bir terimdir. M.Ö. 8. yüzyıldan itibaren ticari ilişkilerle Yunanlar kendilerine Hellēnes, Yunanca konuşmayan diğer halklara barbaroi (“bar bar” diye anlaşılmayan dil konuşan yabancılar) demeye başladı.',
        bullets: [
          'Bağımsız polis’leri birleştiren 5 TEMEL PANHELLENİK UNSUR: (1) Ortak bir dil ve yazı · (2) Olympia Zeus’u onuruna düzenlenen oyunlar (agōn’lar) · (3) Delphoi kehanet merkezi · (4) Mystērion’lar (gizem kültleri) · (5) Homeros şiirleri ile onun yarattığı tanrılar ve ortak ata kahramanlar.',
          'Homeros, Ilias & Odysseia: Diğer epik şiirler yerel kalırken Ilias ile Odysseia Panhelleniktir (bütün Yunanlara seslenir). İlk yazıya geçirilen Ilias görünür; Solon (MÖ ca. 638–558) veya Peisistratos’un (MÖ ca. 608–527) Ilias’a Atinalılarla ilgili eklemeler yaptığı aktarılır.',
          '{{eu_zen|Aristoteles’e Göre Polis (Arist. Pol. 1252b.30; 1280a.31–32)}}: Polis yalnızca “yaşam” uğruna değil, “iyi bir yaşam” (eu zēn) uğruna vardır! Yurttaşların kendilerini geliştirdikleri bir okuldu; bu yüzden Yunanlar polis’ten büyük tek bir devlette birleşmek istemiyordu.',
          'Kutsal Ateşkes: Polis’ler birbirleriyle her zaman savaşma potansiyeline sahipti; ancak aralarında savaş çıkmış olsa bile Panhellenik festivallerde “kutsal ateşkes” ilan edilirdi!',
        ],
      },
    ],
    quickChecks: [
      {
        q: '“ἄστυ” ve “πόλις” aynı bağlamda birlikte kullanıldığında aralarındaki anlam farkı nedir?',
        options: ['ἄστυ maddi/binalı kenti, πόλις ise yurttaş topluluğunu ifade eder', 'ἄστυ kırsal tarlaları, πόλις ise yalnız akropolisi ifade eder', 'İkisi de yalnızca sur dışını ifade eder'],
        answerIdx: 0,
        explain: 'Atinalılar Romalıların urbs kullanımı gibi maddi kent için ἄστυ, yurttaş topluluğu için πόλις derdi!',
      },
      {
        q: 'Mekânsal olarak bir polis hangi 3 ana parçanın toplamından oluşur?',
        options: ['ἀκρόπολις + ἄστυ + χώρα', 'ἀγορά + θόλος + στάδιον', 'Hellas + İonia + Attika'],
        answerIdx: 0,
        explain: 'Polis sur içindeki ἀκρόπολις ve ἄστυ ile sur dışındaki tarımsal kırsal alan olan χώρα’nın (ἀγρός’lar) tamamını kapsar.',
      },
      {
        q: 'Polis’lerde dış temsil / elçilik işlevi gören kurumun ve Prytaneis’in yuvarlak kamu binasının adları nedir?',
        options: ['proksenia ve tholos', 'agora ve khora', 'agōn ve mystērion'],
        answerIdx: 0,
        explain: 'Elçilik kurumu proksenia, Prytaneis’in çalışmalarını yürüttüğü yuvarlak kamu binası ise tholos’tur.',
      },
      {
        q: 'Aşağıdakilerden hangisi bağımsız polis’leri birleştiren 5 temel Panhellenik unsurdan biri DEĞİLDİR?',
        options: ['Tek bir merkezî Panhellenik ordu ve ortak kral', 'Delphoi kehanet merkezi ve Olympia agōn oyunları', 'Ortak dil/yazı, Mystērion kültleri ve Homeros şiirleri'],
        answerIdx: 0,
        explain: 'Polis’ler asla tek bir politik yönetim veya ortak kral altında birleşmedi; onları birleştiren 5 kültürel bağ vardı.',
      },
      {
        q: 'Aristoteles’e göre (Politika) polis hangi temel amaç uğruna vardır?',
        options: ['Yalnızca biyolojik yaşam için değil, “iyi bir yaşam” (eu zēn) uğruna', 'Yalnızca dış ticaret ve liman kurmak için', 'Yalnızca imparatorluk kurmak için'],
        answerIdx: 0,
        explain: 'Aristoteles (Pol. 1252b.30; 1280a.31–32) polis’in “iyi bir yaşam” (eu zēn) için var olan bir yurttaş okulu olduğunu söyler.',
      },
    ],
  },
];
