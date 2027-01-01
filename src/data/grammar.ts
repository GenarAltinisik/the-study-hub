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
        title: '3. Cümle Nasıl Çözülür? (Sıra Değil, Hâl Önemli!)',
        badge: 'ÇEVİRİ',
        summary:
          'Türkçede kelime sırası önemlidir ama Yunancada anlamı belirleyen şey kelimenin YERİ değil, HÂLİ (son eki + {{articulus|articulus}})’dir. Bir cümleyi çevirirken önce fiile bak, sonra {{nominativus|özneyi (Kim?)}} ve {{accusativus|nesneyi (Neyi?)}} bul!',
        formula: '[Özne: ὁ ...-ος]  +  [Yüklem: fiil]  +  [Nesne: τὸν ...-ον]',
        bullets: [
          '{{nominativus|Nominativus (ὁ φίλος)}} = Özne (Kim / Ne?).',
          '{{accusativus|Accusativus (τὸν φίλον)}} = Düz nesne (Kimi / Neyi?) veya süre (πολὺν χρόνον = uzun süre).',
          '{{sifat_konumu|Sıfatın Yeri Çok Kritik:}} Artikel ile ismin ARASINDAYSA tamlama (ὁ μικρὸς οἶκος = küçük ev); DIŞINDAYSA tam cümledir (μικρὸς ὁ οἶκος = Ev küçüktür!).',
          'Ek eylem {{nu_efelkistikon|ἐστί(ν)}} çoğu zaman cümleden düşer: ὁ Δικαιόπολις αὐτουργός = Dikaiopolis çiftçidir.',
        ],
        examples: [
          { greek: 'ὁ ἄνθρωπος γεωργεῖ τὸν κλῆρον.', tr: 'Adam tarlasını işliyor.' },
          { greek: 'τὸν κλῆρον γεωργεῖ ὁ ἄνθρωπος.', tr: 'Anlam AYNI ("Adam tarlasını işliyor"), sadece "tarlasını" vurgulu!' },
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
          '{{nominativus|Nominativus}} → Kim? Ne? (Özne: ὁ φίλος)',
          '{{genitivus|Genitivus}} → Kimin? Neyin? + ἐκ/ἀπό ile Nereden? (τοῦ φίλου · ἐκ τοῦ οἴκου)',
          '{{dativus|Dativus}} → Kime? + ἐν/ὑπό/πρός ile Nerede? (τῷ φίλῳ · ἐν τῷ οἴκῳ — ASLA "nereye" değil!)',
          '{{accusativus|Accusativus}} → Kimi? Neyi? + εἰς/πρός ile Nereye? (τὸν φίλον · εἰς τὸν ἀγρόν)',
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
          { greek: 'πολὺν χρόνον vs πολλαὶ βίβλοι', tr: 'Sayılamazda tekil (uzun süre), sayılabilirde çoğul (birçok kitap)!' },
          { greek: 'ἄλλα ἄλλοις καλά.', tr: 'Başka şeyler başka kişilere güzeldir (Zevkler ve renkler tartışılmaz).' },
        ],
      },
    ],
  },
];
