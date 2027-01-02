import type { GrammarLesson } from './types';

export const GRAMMAR_LESSONS: GrammarLesson[] = [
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
];
