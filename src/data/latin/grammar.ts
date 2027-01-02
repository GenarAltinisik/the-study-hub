import type { GrammarLesson } from '../types';

export interface LatinGrammarLesson extends GrammarLesson {
  examPeriod: 'vize' | 'final';
}

export const LATIN_GRAMMAR_LESSONS: LatinGrammarLesson[] = [
  // ============================================================
  // VİZE DERSLERİ (DERS 1–6)
  // ============================================================
  {
    id: 'lat-d1',
    number: 1,
    examPeriod: 'vize',
    title: 'Alfabe, Okunuş, Vurgu (Paenultima) & 6 Hâl',
    greekTitle: 'Alphabetum · Accentus · Casus',
    subtitle: '23 harfli Latin alfabesi, çiftsesliler, Paenultima vurgu kuralı ve isimlerin 3 temel özelliği',
    blocks: [
      {
        id: 'ld1-1',
        title: '1. Latin Alfabesi ve Klasik Okunuş',
        badge: 'Ders 1.2',
        summary:
          'Arkaik Latin alfabesi 21 harfliydi; İÖ 2. yüzyılda Yunanca kökenli sözcükler için Y (“ü”) ve Z (“dz”) eklenerek 23 harfli Klasik Alfabe oluştu (J ve W yoktur!). 5 sesli harf (a, e, i, o, u) kısa veya uzun okunur.',
        bullets: [
          'Çiftsesliler (Diphthongi): ae → “ay” (carae), au → “av” (laudo), oe → “oy” (coepit, poena), ei → “ey” (deinde), eu → “ev” (seu), ui → “ui” (huius).',
          'Klasik okunuşta c daima “k” (Cicero → Kikero, Caesar → Kaysar), g daima sert “g”, v sessiz konumda “v/w” okunur.',
          'Çiftsessizler: x (= ks) ve z (= dz) tek harf ama iki sessiz değerindedir! qu ise tek ses (“kv”: aqua, quid) sayılır.',
        ],
        examples: [
          { greek: 'lyra · carae · laudo · coepit', tr: 'lüra · karay · lavdo · koypit' },
        ],
      },
      {
        id: 'ld1-paen',
        title: '2. Latince Vurgu: Paenultima Kuralı',
        badge: 'VURGU',
        summary:
          'Latincede vurgu ASLA son hecede (Ultima) bulunmaz! İki heceli sözcüklerde vurgu her zaman ilk hecededir (Rō-ma, pŭ-er). Üç veya daha fazla heceli sözcüklerde ise tek bir yasa çalışır: {{paenultima|Paenultima Kuralı}}!',
        formula: '3+ Hece:  Paenultima (sondan 2.) UZUN → onda!   ·   KISA → Antepaenultima (sondan 3.)!',
        table: {
          title: 'Paenultima (Sondan 2. Hece) Ne Zaman Uzun Sayılır?',
          headers: ['Durum', 'Örnek', 'Vurgu Yeri'],
          rows: [
            {
              label: '2 Heceli Kelime',
              labelTip: 'İki hecelide hiç düşünme!',
              cells: [
                { text: 'RŌ-ma · VĪ-ta · PŬ-er' },
                { text: 'Daima 1. hecede', tip: 'Son hece asla vurgu almaz.', highlight: true },
              ],
            },
            {
              label: 'Paenultima Doğal Uzun / Diftong',
              labelTip: 'Makron (ā, ē, ī, ō, ū) veya ae/au/oe varsa',
              cells: [
                { text: 'a-MĪ-cus · mo-NĒ-mus · for-TŪ-na', tip: 'Sondan 2. hecede uzun ünlü var!' },
                { text: 'Paenultima (sondan 2.)', highlight: true },
              ],
            },
            {
              label: 'Paenultima Konumca Uzun (2+ Ünsüz)',
              labelTip: 'Ünlüden sonra 2 sessiz veya x/z geliyorsa hece kapalı ve uzundur',
              cells: [
                { text: 'ma-GIS-ter · pu-EL-la · fe-NES-tra', tip: '-gis-, -el-, -nes- kapalı hece = uzun!' },
                { text: 'Paenultima (sondan 2.)', highlight: true },
              ],
            },
            {
              label: 'Paenultima Kısa (Açık + Kısa Ünlü)',
              labelTip: 'Ünlü kısa ve peşinden tek ünsüz (veya ünlü) geliyorsa',
              cells: [
                { text: 'DŎ-mĭ-nus · a-GRĬ-co-la · phi-lo-SŎ-phĭ-a', tip: 'Sondan 2. hece kısa → vurgu 3. heceye sıçrar!' },
                { text: 'Antepaenultima (sondan 3.)', highlight: true },
              ],
            },
          ],
        },
        watchOut: 'Ünlü önünde başka bir ünlü gelirse ilk ünlü genellikle KISADIR (vocalis ante vocalem corripitur): phi-lo-SŎ-phĭ-a, LŪ-cĭ-us!',
      },
      {
        id: 'ld1-2',
        title: '3. İsmin 3 Özelliği (Casus · Numerus · Genus) ve Sözlük Yazılımı',
        badge: 'Ders 1.2',
        summary:
          'Latincede her ismin {{casus|6 hâli (Casus)}}, 2 sayısı (Singularis / Pluralis) ve 3 cinsi (Masculinum, Femininum, Neutrum) vardır. Sözlükte isimler daima “Tekil Nom., Tekil Gen. eki, Cins” sırasıyla yazılır: vita, -ae, f. · deus, -ī, m. · bellum, -ī, n.',
        table: {
          title: 'Latincenin 6 Hâli (Casus) — Sözdizimi Görevleriyle',
          headers: ['Hâl (Casus)', 'Soru', 'Cümledeki Görevi'],
          rows: [
            {
              label: 'Nominativus (Nom.)',
              labelTip: 'Subiectum & Nomen praedicativum',
              cells: [
                { text: 'Kim? Ne?' },
                { text: 'Subiectum (özne) veya esse yüklemi', tip: 'Dolaylı anlatım dışında tüm özneler Nominativus’tur.', highlight: true },
              ],
            },
            {
              label: 'Vocativus (Voc.)',
              labelTip: 'Hitap / Seslenme',
              cells: [{ text: 'Ey ...!' }, { text: 'Doğrudan seslenme / nida' }],
            },
            {
              label: 'Genetivus (Gen.)',
              labelTip: 'Çekim grubunun kimlik kartı!',
              cells: [
                { text: 'Kimin? Neyin?' },
                { text: 'Tamlayan (-in) · Çekim grubunu belirler!', tip: '1. -ae · 2. -ī · 3. -is · 4. -ūs · 5. -ēī', highlight: true },
              ],
            },
            {
              label: 'Dativus (Dat.)',
              labelTip: 'Obiectum indirectum',
              cells: [{ text: 'Kime? Neye?' }, { text: 'Obiectum indirectum (-e, -a, için)' }],
            },
            {
              label: 'Accusativus (Acc.)',
              labelTip: 'Obiectum directum',
              cells: [
                { text: 'Kimi? Neyi?' },
                { text: 'Obiectum directum (-i) + yön edatları', tip: 'ad, propter, in (içine doğru) + Acc.' },
              ],
            },
            {
              label: 'Ablativus (Abl.)',
              labelTip: 'Latinceye özgü 6. hâl!',
              cells: [
                { text: 'Neyle? Nerede? -den?' },
                { text: 'Araç (ile), yer (-de), ayrılma (-den)', tip: 'sine, de, in (içinde), cum, a/ab, e/ex + Abl.', highlight: true },
              ],
            },
          ],
        },
      },
    ],
    quickChecks: [
      {
        q: '“dŏmĭnus” (efendi) sözcüğünde vurgu Paenultima kuralına göre hangi hecededir?',
        options: ['DŎ-mĭ-nus (1. hece / Antepaenultima)', 'dŏ-MĬ-nus (2. hece / Paenultima)', 'dŏ-mĭ-NUS (son hece)'],
        answerIdx: 0,
        explain: 'Sondan 2. hece (-mĭ-) açık ve kısa olduğundan vurgu sondan 3. heceye (DŎ-) gider.',
      },
      {
        q: 'Latincede bir ismin hangi çekim grubuna (Declinatio) ait olduğunu hangi hâl kesinleştirir?',
        options: ['Tekil Nominativus', 'Tekil Genetivus', 'Tekil Accusativus'],
        answerIdx: 1,
        explain: 'Sözlükte ikinci sırada verilen Tekil Genetivus eki çekim grubunu belirler (-ae, -ī, -is, -ūs, -ēī).',
      },
      {
        q: '“magister” sözcüğünde vurgunun “ma-GIS-ter” olmasının sebebi nedir?',
        options: ['Paenultima iki ünsüzle (-st-) konumca uzundur', 'i harfi her zaman uzundur', 'Özel isim istisnasıdır'],
        answerIdx: 0,
        explain: 'Ünlüden sonra iki ünsüz (-st-) geldiği için -gis- kapalı ve konumca uzun hece olur; vurguyu çeker!',
      },
    ],
  },

  {
    id: 'lat-d2',
    number: 2,
    examPeriod: 'vize',
    title: '1. Grup İsimler (-ae) & 1–2. Grup Fiiller (Praesens)',
    greekTitle: 'Declinatio I · Coniugatio I–II',
    subtitle: 'a-gövdeli isimler, 1. grup istisnaları ve 1–2. grup fiillerin Şimdiki Zaman çekimi',
    blocks: [
      {
        id: 'ld2-1',
        title: '1. 1. Grup İsimler (Declinatio I — Gen. Sg. -ae)',
        badge: 'Ders 2.1',
        summary:
          '{{declinatio|1. Grup isimler}} tekil {{genetivus|Genetivus}}’ta -ae ile biter ve büyük çoğunluğu dişildir (f.). Gövdeyi bulmak için -ae atılır (puell-). Tekil {{ablativus|Ablativus}} uzun -ā ile biter!',
        formula: 'Gövde = Tekil Genetivus – ae   (puellae → puell-)   ·   Nom. Sg. -a (kısa) vs Abl. Sg. -ā (uzun!)',
        table: {
          title: '1. Grup Çekim Tablosu — puella, -ae, f. (kız)',
          headers: ['Casus', 'Singularis (Tekil)', 'Pluralis (Çoğul)'],
          rows: [
            { label: 'Nominativus', cells: [{ text: 'puell-a', tip: 'Kısa -a (Subiectum)' }, { text: 'puell-ae', tip: 'DİKKAT: Gen. Sg. ve Dat. Sg. ile aynı yazılır!', highlight: true }] },
            { label: 'Vocativus', cells: [{ text: 'puell-a' }, { text: 'puell-ae' }] },
            { label: 'Genetivus', cells: [{ text: 'puell-ae', tip: 'kızın (-in)', highlight: true }, { text: 'puell-ārum', tip: 'kızların' }] },
            { label: 'Dativus', cells: [{ text: 'puell-ae', tip: 'kıza (-e, için)', highlight: true }, { text: 'puell-īs', tip: 'Dat. Pl. = Abl. Pl.!' }] },
            { label: 'Accusativus', cells: [{ text: 'puell-am', tip: 'Obiectum directum: kızı' }, { text: 'puell-ās', tip: 'kızları' }] },
            { label: 'Ablativus', cells: [{ text: 'puell-ā', tip: 'Uzun -ā! (kızla / kızdan)', highlight: true }, { text: 'puell-īs', tip: 'kızlarla / kızlardan' }] },
          ],
        },
      },
      {
        id: 'ld2-exc',
        title: '2. 1. Grup İsimlerde Sınav İstisnaları (Ders 4.1 Tekrarıyla)',
        badge: 'İSTİSNALAR',
        summary:
          '1. grup isimler çoğunlukla dişil (f.) olsa da ders sunumlarımızda özellikle vurgulanan 5 istisna grubu vardır:',
        bullets: [
          'Eril (m.) veya Ortak (m./f.) olanlar: agricola (çiftçi), nauta (denizci), poēta (şair), pīrāta (korsan), convīva (misafir), frātricīda (kardeş katili) → m.; incola (sakin) → m./f. (sıfatları ERİL alır: agricola bonus!).',
          'dea (tanrıça) ve fīlia (kız evlat): Eril deīs / fīliīs ile karışmasın diye Dat. Pl. ve Abl. Pl. → deābus, fīliābus!',
          '-cola ve -gena bitişli isimler: Çoğul Genetivus’ta -ārum yerine -um da alabilir (agricolārum / agricolum).',
          'Arkaik Tekil Genetivus -ās: Kalıplaşmış ifadelerde görülür → pater familiās (aile reisi), mater familiās.',
          'Yunanca kökenli 1. grup isimler (Aenēās, -ae, m.): Bazı hâllerde Yunanca eklerini koruyabilir.',
        ],
        examples: [
          { greek: 'Agricola filiabus pecuniam dat.', tr: 'Çiftçi (m.!) kızlarına (Dat. Pl. -ābus!) para verir.' },
        ],
      },
      {
        id: 'ld2-2',
        title: '3. 1. ve 2. Grup Fiiller — Praesens (Şimdiki / Geniş Zaman)',
        badge: 'Ders 2.2',
        summary:
          '{{coniugatio|1. Grup (-āre)}} ve 2. Grup (-ēre) fiillerde şimdiki zaman gövdesi mastardan -re atılarak bulunur (amā-, monē-). Ardından aktif şahıs ekleri (-ō, -s, -t, -mus, -tis, -nt) eklenir. 1. grupta 1. tekilde a+o birleşip -ō olur (amō)!',
        formula: 'Şahıs Ekleri:  1.Sg -ō/-m  ·  2.Sg -s  ·  3.Sg -t  ·  1.Pl -mus  ·  2.Pl -tis  ·  3.Pl -nt',
        table: {
          title: 'Modus Indicativus, Vox Activa, Praesens — amāre (1.) & monēre (2.)',
          headers: ['Şahıs', '1. Grup (amāre · sevmek)', '2. Grup (monēre · uyarmak)'],
          rows: [
            { label: '1. Sg. (ben)', cells: [{ text: 'am-ō', tip: 'amā- + ō → amō (a düştü!)', highlight: true }, { text: 'mon-eō', tip: '2. grupta e düşmez: moneō!', highlight: true }] },
            { label: '2. Sg. (sen)', cells: [{ text: 'amā-s' }, { text: 'monē-s' }] },
            { label: '3. Sg. (o)', cells: [{ text: 'ama-t', tip: '-t önünde ā kısalır' }, { text: 'mone-t', tip: '-t önünde ē kısalır' }] },
            { label: '1. Pl. (biz)', cells: [{ text: 'amā-mus' }, { text: 'monē-mus' }] },
            { label: '2. Pl. (siz)', cells: [{ text: 'amā-tis' }, { text: 'monē-tis' }] },
            { label: '3. Pl. (onlar)', cells: [{ text: 'ama-nt', tip: '-nt önünde ā kısalır' }, { text: 'mone-nt', tip: '-nt önünde ē kısalır' }] },
          ],
        },
        watchOut: 'Latince Praesens Türkçeye hem şimdiki (“seviyorum”) hem geniş (“severim”) zaman olarak çevrilir!',
      },
    ],
    quickChecks: [
      {
        q: '“filia, -ae, f.” (kız evlat) sözcüğünün Dativus Çoğul biçimi hangisidir?',
        options: ['filiis', 'filiabus', 'filiarum'],
        answerIdx: 1,
        explain: 'dea ve filia, eril deis/filiis ile karışmaması için Dat./Abl. çoğulda -ābus alır: deābus, filiābus!',
      },
      {
        q: '“puellae” biçimi 1. grup çekimde hangi hâlleri karşılayabilir?',
        options: ['Yalnızca Tekil Genetivus', 'Gen. Sg., Dat. Sg., Nom. Pl. ve Voc. Pl.', 'Acc. Sg. ve Abl. Sg.'],
        answerIdx: 1,
        explain: 'puellae tam 4 hâlde aynı yazılır; cümlede özne mi, tamlayan mı, dolaylı tümleç mi olduğunu fiil ve bağlam söyler!',
      },
      {
        q: '“moneo, monēre” (2. grup) fiilinin 1. çoğul Praesens çekimi hangisidir?',
        options: ['monāmus', 'monēmus', 'monimus'],
        answerIdx: 1,
        explain: '2. grup fiillerin gövde ünlüsü uzun -ē-’dir → monē + mus = monēmus.',
      },
    ],
  },

  {
    id: 'lat-d3',
    number: 3,
    examPeriod: 'vize',
    title: 'Imperfectum, Futurum, Emir & 2. Grup İsimler (-ī)',
    greekTitle: 'Imperfectum · Futurum · Declinatio II',
    subtitle: '-bā- hikâye, -bo/-bi- gelecek, emir kipi, 2. Grup (-us / -er / -um) çekimi ve tüm istisnaları',
    blocks: [
      {
        id: 'ld3-1',
        title: '1. 1–2. Grup Fiiller: Imperfectum, Futurum I ve Imperativus',
        badge: 'Ders 3.1',
        summary:
          '{{imperfectum|Imperfectum}} (-yordu / -ardı) gövdeye -bā- ekler; {{futurum|Futurum I}} (-ecek) 1–2. grupta -bo, -bis, -bit, -bimus, -bitis, -bunt eklerini alır. {{imperativus|Imperativus}} (Emir) ise tekilde -re atılmış çıplak gövdedir!',
        formula: 'Imperfectum: gövde + bā + m/s/t/mus/tis/nt   ·   Futurum (1–2. gr): gövde + bo / bi / bu',
        table: {
          title: '1. Grup (amāre) & 2. Grup (monēre) Zaman Karşılaştırması',
          headers: ['Zaman / Kip', 'amāre (1. Grup)', 'monēre (2. Grup)'],
          rows: [
            {
              label: 'Imperfectum (-yordu)',
              labelTip: '1. tekil -m ile biter!',
              cells: [
                { text: 'amābam, amābās, amābat, amābāmus, amābātis, amābant', tip: '-āba- = 1. grup Imperfectum', highlight: true },
                { text: 'monēbam, monēbās, monēbat, monēbāmus, monēbātis, monēbant', tip: '-ēba- = 2. grup Imperfectum' },
              ],
            },
            {
              label: 'Futurum I (-ecek)',
              labelTip: '1 ve 2’de BO-BI-BU!',
              cells: [
                { text: 'amābō, amābis, amābit, amābimus, amābitis, amābunt', tip: '3. çoğul -bunt (bint değil!)', highlight: true },
                { text: 'monēbō, monēbis, monēbit, monēbimus, monēbitis, monēbunt', tip: '3. çoğul -bunt!' },
              ],
            },
            {
              label: 'Imperativus (Emir)',
              labelTip: '2. tekil = gövde, 2. çoğul = gövde + te',
              cells: [
                { text: 'amā! (sg.) · amāte! (pl.)', tip: 'do, dăre → da! / date!' },
                { text: 'monē! (sg.) · monēte! (pl.)', tip: 'vale! (hoşça kal!) · valēte!' },
              ],
            },
          ],
        },
      },
      {
        id: 'ld3-2',
        title: '2. 2. Grup İsimler (Declinatio II — Gen. Sg. -ī)',
        badge: 'Ders 3.2',
        summary:
          'Tekil {{genetivus|Genetivus}}’u -ī ile biten o-gövdeli isimlerdir. -us, -er (ve vir) genellikle eril (m.), -um ise daima cinssizdir (n.). Cinssizlerde Nom. = Voc. = Acc. her zaman eşittir ve çoğulda -a alır!',
        table: {
          title: '2. Grup Çekimi — amicus (-us, m.) · ager (-er, m.) · donum (-um, n.)',
          headers: ['Casus', 'amicus (Sg / Pl)', 'ager (Sg / Pl)', 'donum (Sg / Pl)'],
          rows: [
            { label: 'Nom.', cells: [{ text: 'amīcus / amīcī' }, { text: 'ager / agrī', tip: 'ager → agrī (-e düştü!)' }, { text: 'dōnum / dōna', tip: 'Nötr çoğul daima -a!', highlight: true }] },
            { label: 'Voc.', cells: [{ text: 'amīce! / amīcī', tip: '-us → -e olur (tek büyük Voc. kuralı!)', highlight: true }, { text: 'ager / agrī' }, { text: 'dōnum / dōna' }] },
            { label: 'Gen.', cells: [{ text: 'amīcī / amīcōrum' }, { text: 'agrī / agrōrum' }, { text: 'dōnī / dōnōrum' }] },
            { label: 'Dat.', cells: [{ text: 'amīcō / amīcīs' }, { text: 'agrō / agrīs' }, { text: 'dōnō / dōnīs' }] },
            { label: 'Acc.', cells: [{ text: 'amīcum / amīcōs' }, { text: 'agrum / agrōs' }, { text: 'dōnum / dōna', tip: 'Nötrde Nom. = Voc. = Acc.!', highlight: true }] },
            { label: 'Abl.', cells: [{ text: 'amīcō / amīcīs', tip: 'Dat. = Abl. (tekil -ō, çoğul -īs)' }, { text: 'agrō / agrīs' }, { text: 'dōnō / dōnīs' }] },
          ],
        },
      },
      {
        id: 'ld3-exc',
        title: '3. 2. Grup İstisnaları: -ius, -er, locus, dişil/nötr -us & deus (Ders 4.1)',
        badge: 'SINAV FAVORİSİ',
        summary:
          'Ders 4.1’de tam 10 slayt ayrılan 2. Grup istisnaları sınavların en gözde sorularıdır. Hepsini tek bakışta yakala:',
        bullets: [
          '{{vocativus|-ius / -aius / -eius Vocativus -ī}}: fīlius → fīlī!, meus → mī!, Vergilius → Vergilī!, Gāius → Gāī!, Pompēius → Pompēī! (Gen. Sg. ise -iī veya -ī: fīliī / fīlī, negotiī / negōtī).',
          '-er gövdesinde -e DÜŞENLER: magister/magistrī, ager/agrī, liber/librī (kitap), arbiter/arbitrī, minister/ministrī. DÜŞMEYENLER: puer/puerī, socer/socerī (kayınpeder), Līber/Līberī (şarap tanrısı), signifer/signiferī.',
          'locus, -ī, m. (yer): Çoğulda hem eril locī (kitaptaki pasajlar/konular) hem cinssiz loca (bölgeler/mekânlar) olur!',
          '-us ile bitip DİŞİL (f.) olan ülke, şehir ve ağaçlar: Aegyptus (Mısır), Corinthus, Rhodus, fīcus (incir ağacı) — f.!',
          '-us ile bitip CİNSSİZ (n.) olan 3 meşhur isim: vulgus (halk), pelagus (deniz), vīrus (zehir) → Nom. = Voc. = Acc. (-us)!',
        ],
        table: {
          title: 'Düzensiz 2. Grup: deus, -ī, m. (tanrı)',
          headers: ['Casus', 'Singularis (Tekil)', 'Pluralis (Çoğul)'],
          rows: [
            { label: 'Nom. / Voc.', cells: [{ text: 'deus (Voc. deus / dīve)', tip: 'deus’un Vocativus’u *dee OLMAZ!' }, { text: 'deī / diī / dī', tip: 'Metinlerde “O dī!” (Ey tanrılar!) çok sık geçer!', highlight: true }] },
            { label: 'Gen.', cells: [{ text: 'deī / dīvī' }, { text: 'deōrum / deum' }] },
            { label: 'Dat. / Abl.', cells: [{ text: 'deō / dīvō' }, { text: 'deīs / diīs / dīs', highlight: true }] },
            { label: 'Acc.', cells: [{ text: 'deum' }, { text: 'deōs' }] },
          ],
        },
        watchOut: 'puer’de -e düşmez (puerī), ama liber (kitap) → librī ve magister → magistrī olur! Sözlükteki Genetivus ekine her zaman bak!',
      },
    ],
    quickChecks: [
      {
        q: '“filius, -ii, m.” ve “amicus, -i, m.” isimlerinin Tekil Vocativus biçimleri hangisidir?',
        options: ['filī / amīce', 'filie / amīce', 'filius / amīcus'],
        answerIdx: 0,
        explain: 'Normal -us isimleri Vocativus’ta -e (amīce!), -ius isimleri ise -ī (fīlī!) olur.',
      },
      {
        q: 'Aşağıdaki -us ile biten 2. grup isimlerden hangisi CİNSSİZ (neutrum) olup Acc. Sg.’si de -us’tur?',
        options: ['populus (halk)', 'vulgus (halk) / pelagus (deniz) / vīrus (zehir)', 'Aegyptus (Mısır)'],
        answerIdx: 1,
        explain: 'vulgus, pelagus ve vīrus 2. grupta -us bitişli cinssiz (n.) istisnalardır; Aegyptus ise dişildir (f.).',
      },
      {
        q: '“monēre” (2. grup) fiilinin 3. çoğul Futurum I (gelecek zaman) çekimi hangisidir?',
        options: ['monēbunt', 'monēbint', 'monent'],
        answerIdx: 0,
        explain: '1–2. grup Futurum I’de 3. çoğul daima -bunt ile biter: amābunt, monēbunt!',
      },
    ],
  },

  {
    id: 'lat-d4',
    number: 4,
    examPeriod: 'vize',
    title: 'Sıfatlar, İsim/Sıfat Tamlaması, Esse & Cümle Yapısı',
    greekTitle: 'Adiectiva · Sum, Esse · Syntaxis',
    subtitle: '1–2. grup sıfatlar, isim vs sıfat tamlaması, Praedicatum nominale (esse) ve standart SOV dizilişi',
    blocks: [
      {
        id: 'ld4-1',
        title: '1. 1–2. Grup (Üç Bitimli) Sıfatlar ve Tamlama Uyumu',
        badge: 'Ders 4.2',
        summary:
          '1–2. Grup sıfatlar sözlükte 3 cinsle verilir: bonus, -a, -um (eril 2. grup, dişil 1. grup, cinssiz 2. grup). Sıfat tamlamasında sıfat, nitelediği isme CİNS (genus), SAYI (numerus) ve HÂL (casus) bakımından uymak zorundadır — son harfler farklı görünse bile!',
        formula: 'İsim Tamlaması: Tamlayan hep GENETIVUS (sabit!)   ·   Sıfat Tamlaması: İsim + Sıfat BİRLİKTE çekilir!',
        bullets: [
          'Klasik tuzak! agricola, nauta, poēta 1. gruptan ama ERİL (m.) olduğu için eril 2. grup sıfat alır: agricola bonus, agricolae bonī, agricolam bonum!',
          'İsim tamlamasında tamlayan değişmez: forma puellae (Nom.) → formam puellae (Acc.) · toga Rōmānī puerī.',
          '-er ile biten sıfatlarda -e düşenler (pulcher, pulchra, pulchrum; āter, ātra, ātrum) ve düşmeyenler (miser, misera, miserum; līber, lībera, līberum).',
        ],
        examples: [
          { greek: 'clārus poēta · fīlium nautae infortūnātī', tr: 'meşhur şair (m. uyum!) · talihsiz gemicinin oğlunu' },
          { greek: 'dōna puerōrum Graecōrum', tr: 'Yunan çocukların hediyeleri (nötr pl. -a!)' },
        ],
      },
      {
        id: 'ld4-2',
        title: '2. Esse (Olmak) Fiili ve Praedicatum nominale',
        badge: 'Ders 4.2',
        summary:
          'Düzensiz “olmak” fiili (sum, esse, fuī) bir {{praedicatum_nominale|Verbum copulativum}}’dur: Asla Accusativus nesne almaz! Hem {{nominativus|Subiectum}}’u hem de yüklem ismi/sıfatını (Nomen praedicativum) Nominativus yapar.',
        table: {
          title: 'sum, esse — Modus Indicativus, Vox Activa, Praesens',
          headers: ['Singularis (Tekil)', 'Anlam', 'Pluralis (Çoğul)', 'Anlam'],
          rows: [
            { label: '1. Sg. / Pl.', cells: [{ text: 'sum', tip: 'ben -im / varım', highlight: true }, { text: 'ben -im / varım' }, { text: 'sumus', highlight: true }, { text: 'biz -iz / varız' }] },
            { label: '2. Sg. / Pl.', cells: [{ text: 'es', tip: 'sen -sin' }, { text: 'sen -sin' }, { text: 'estis' }, { text: 'siz -siniz' }] },
            { label: '3. Sg. / Pl.', cells: [{ text: 'est', tip: 'o -dir / vardır' }, { text: 'o -dir / vardır' }, { text: 'sunt' }, { text: 'onlar -dirler / vardır' }] },
          ],
        },
      },
      {
        id: 'ld4-3',
        title: '3. Standart Latince Cümle Dizilişi ve Vurgu Esnekliği (Ders 4.1)',
        badge: 'SYNTAXIS',
        summary:
          'Ders 4.1’de gördüğümüz gibi basit bir Latince cümlede standart sıra Türkçeye çok benzer — ancak {{casus|hâl ekleri}} sayesinde vurgulanan öğe başa çekilebilir:',
        formula: '1. Subiectum (Nom.) → 2. Obiectum ind. (Dat.) → 3. Obiectum dir. (Acc.) → 4. Zarf → 5. Praedicatum (Fiil)',
        examples: [
          { greek: 'Puer puellae rosam cotidie dat.', tr: 'Çocuk (Nom.) kıza (Dat.) gülü (Acc.) her gün verir (standart sıra).' },
          { greek: 'Rosam puer puellae cotidie dat.', tr: 'Anlam AYNI — sadece “gülü” (Obiectum directum) vurgulanmış!' },
        ],
      },
    ],
    quickChecks: [
      {
        q: '“büyük çiftçiyi (Acc. Sg.)” ifadesinin doğru Latince karşılığı hangisidir?',
        options: ['agricolam magnam', 'agricolam magnum', 'agricolum magnum'],
        answerIdx: 1,
        explain: 'agricola 1. grup (-am) ama ERİL (m.) olduğu için sıfat eril 2. gruptan gelir: agricolam magnum!',
      },
      {
        q: '“Vergilius est …” (Vergilius ünlü bir şairdir) cümlesinde “poeta clarus” hangi hâlde olmalıdır?',
        options: ['Nominativus (poēta clārus)', 'Accusativus (poētam clārum)', 'Dativus (poētae clārō)'],
        answerIdx: 0,
        explain: 'esse (Verbum copulativum) asla Accusativus almaz; Nomen praedicativum daima Nominativus olur!',
      },
      {
        q: '“Puer puellae rosam cotidie dat” cümlesinde Obiectum indirectum (dolaylı tümleç) hangisidir?',
        options: ['puer', 'puellae', 'rosam'],
        answerIdx: 1,
        explain: 'puer = Subiectum (Nom.), puellae = Obiectum indirectum (Dat.: kıza), rosam = Obiectum directum (Acc.: gülü).',
      },
    ],
  },

  {
    id: 'lat-d5',
    number: 5,
    examPeriod: 'vize',
    title: 'Appositio, Edatlar, Ablativus Türleri & Bitişik Ekler',
    greekTitle: 'Appositio · Praepositiones · Ablativus',
    subtitle: 'Ara açıklayıcı isim, in + Acc./Abl. farkı, Ablativus türleri ve -ne / -que bitişikleri',
    blocks: [
      {
        id: 'ld5-1',
        title: '1. Bir Kural: Appositio (Açıklayıcı / Ara İsim)',
        badge: 'Ders 5.2',
        summary:
          '{{appositio|Appositio}}, bir ismin kimliğini veya unvanını açıklamak üzere hemen yanına konulan ikinci isim (veya tamlama) grubudur. Açıkladığı isimle DAİMA aynı hâlde (Casus) bulunur!',
        examples: [
          { greek: 'Hercules, Alcmenae filius, olim in Graecia habitabat.', tr: 'Alcmena’nın oğlu Hercules (ikisi de Nom. Sg.!) bir zamanlar Yunanistan’da yaşıyordu.' },
          { greek: 'Cimon, vir magnae famae, magnam benevolentiam habet.', tr: 'Büyük şöhret sahibi adam Cimon (Nom. Sg.!) büyük bir cömertliğe sahiptir.' },
          { greek: 'Vergilium, poetam clarum, laudamus.', tr: 'Ünlü şair Vergilius’u (ikisi de Acc. Sg.!) övüyoruz.' },
        ],
      },
      {
        id: 'ld5-2',
        title: '2. Edatlar (Praepositiones) & in + Acc. vs in + Abl.',
        badge: 'Ders 5.3',
        summary:
          'Latincede her edat peşinden gelen ismi belirli bir hâle sokar. Özellikle “in” edatının {{accusativus|Accusativus}} ile hareket, {{ablativus|Ablativus}} ile sabit konum vermesi sınavların temel ölçütüdür:',
        table: {
          title: 'Temel Vize Edatları ve Yönettikleri Hâller',
          headers: ['Edat', 'İstediği Hâl', 'Anlamı & Örnek'],
          rows: [
            { label: 'in (hareket ⟶)', labelTip: 'Nereye? (içine doğru)', cells: [{ text: '+ Accusativus', highlight: true }, { text: 'in agrum (tarlaya / tarlanın içine)', tip: 'Hareket varsa Accusativus!' }] },
            { label: 'in (konum ●)', labelTip: 'Nerede? (içinde)', cells: [{ text: '+ Ablativus', highlight: true }, { text: 'in agrō · in magnō perīculō (tarlada · büyük tehlikede)', tip: 'Sabit yer varsa Ablativus!' }] },
            { label: 'ad · propter · per', cells: [{ text: '+ Accusativus' }, { text: 'ad (-e doğru), propter (-den ötürü), per (boyunca / aracılığıyla)' }] },
            { label: 'a/ab · e/ex · de', labelTip: 'Ayrılma & konu edatları', cells: [{ text: '+ Ablativus' }, { text: 'a/ab (-den), e/ex (-den dışarı), de (hakkında / -den aşağı: de otiō)' }] },
            { label: 'cum · sine', cells: [{ text: '+ Ablativus' }, { text: 'cum (ile, birlikte), sine (-sız: sine cūrīs, sine philosophiā)' }] },
          ],
        },
      },
      {
        id: 'ld5-3',
        title: '3. Ablativus’un 4 Kullanımı & Bitişik Ekler (-ne, -que)',
        badge: 'SYNTAXIS',
        summary:
          '{{ablativus_usages|Ablativus}} yalnızca edatlarla değil, edatsız olarak da araç (Instrumenti) ve biçim bildirir. Ayrıca {{enclitica|-ne ve -que}} ekleri ayrı kelime gibi değil, kelimenin sonuna bitişik yazılır:',
        bullets: [
          'Ablativus Instrumenti (edatsız araç): “saevis catēnīs” (vahşi zincirlerle), “amōre caecō” (kör aşkla).',
          '{{enclitica|-ne (soru eki)}}: Cümlenin ilk kelimesinin sonuna bitişir → Vidēsne? (Görüyor musun?), Estne? (Öyle midir?).',
          '{{enclitica|-que (“ve” bağlacı)}}: Bağladığı İKİNCİ kelimenin sonuna bitişir → fīliī fīliaeque (= fīliī et fīliae), animōsque (= et animōs)!',
          'Çift kalıplar: et … et (hem … hem de), nec … nec (ne … ne de), quoque (de/dahi — vurguladığı kelimeden SONRA gelir!).',
        ],
      },
    ],
    quickChecks: [
      {
        q: '“in magnō perīculō estis” ile “in magnum perīculum venītis” arasındaki fark nedir?',
        options: ['İlkinde Abl. = sabit konum (“içindesiniz”), ikincisinde Acc. = hareket (“içine geliyorsunuz”)', 'İkisi de aynı anlamdadır', 'İlki çoğul, ikincisi tekildir'],
        answerIdx: 0,
        explain: 'in + Ablativus sabit yer (“tehlike içinde”), in + Accusativus hareket yönü (“tehlikenin içine”) bildirir.',
      },
      {
        q: '“fīliī fīliaeque” ifadesinin açılımı ve anlamı nedir?',
        options: ['fīliī et fīliae (oğullar ve kızlar)', 'fīliī sine fīliīs (kızlarsız oğullar)', 'fīliīne fīliae (oğullar mı kızlar mı)'],
        answerIdx: 0,
        explain: '-que (“ve”) bağladığı ikinci kelimenin sonuna bitişir; okurken önüne “et” koyarak çevirirsin!',
      },
      {
        q: '“Vergilium, poētam clārum, laudāmus” cümlesinde “poētam clārum” hangi kural gereği Accusativus’tur?',
        options: ['Appositio (açıkladığı Vergilium ile aynı hâlde olur)', 'Praedicatum nominale', 'Ablativus Instrumenti'],
        answerIdx: 0,
        explain: 'Appositio açıkladığı isimle (Vergilium · Acc. Sg.) aynı hâlde olmak zorundadır.',
      },
    ],
  },

  {
    id: 'lat-d6',
    number: 6,
    examPeriod: 'vize',
    title: 'Vize Çeviri Stratejisi & Altın Kontrol Listesi',
    greekTitle: 'Exercitia · Recapitulatio (D1–6)',
    subtitle: '7–8. hafta Vize sınavı öncesi Lat↔Tr çözümleme 4 adımı, debeo + Infinitivus ve tuzak özeti',
    blocks: [
      {
        id: 'ld6-1',
        title: '1. Latince Cümle Çözümleme 4 Adımı',
        badge: 'Ders 6.1–6.2',
        summary:
          'Latincede Praedicatum (yüklem) çoğunlukla cümlenin SONUNDA durur. Uzun bir vize cümlesinde kaybolmamak için her zaman şu 4 sırayı izle:',
        formula: '1) Praedicatum (şahıs/zaman) → 2) Subiectum (Nom.) → 3) Obiectum dir. (Acc.) & ind. (Dat.) → 4) Gen. / Abl. / Edat',
        bullets: [
          'Özne açıkça yazılmadıysa fiilin son ekine bak: laudāmus → “biz övüyoruz”, dant → “onlar veriyor”, erās → “sen idin”.',
          'debeo + Infinitivus: “-mem gerekir / zorundayım” → Nōn dēbēs laudāre mē (Beni övmemelisin).',
          'Sıfatların isimleşmesi (Substantivatio): Eril çoğul insanları (multī = pek çok kişi, paucī = pek az kişi, stultī = aptallar), nötr çoğul ise “şeyler”i bildirir (bona = iyi şeyler, mala = kötülükler, omnia = her şey)!',
        ],
        examples: [
          { greek: 'Si multam pecuniam habetis, saepe non estis sine curis.', tr: 'Eğer çok paranız varsa, sık sık kaygılardan azade (kaygısız) olmazsınız.' },
          { greek: 'Officium nautam de otio hodie vocat.', tr: 'Görev bugün denizciyi inzivasından çağırıyor.' },
        ],
      },
      {
        id: 'ld6-2',
        title: '2. Vize Sınavı (Ders 1–6) Altın Tuzak Tablosu',
        badge: 'VİZE ÖZETİ',
        summary:
          'Ders 1–6 arasındaki en çok puan getiren (ve en sık karıştırılan) 5 noktayı sınava girmeden önce tek tabloda kontrol et:',
        table: {
          title: 'Vize Öncesi 5 Kritik Kontrol',
          headers: ['Konu', 'Tuzak / İstisna', 'Doğru Biçim'],
          rows: [
            { label: '1. Grup Eril + Sıfat', cells: [{ text: 'agricola / nauta / poēta dişilmiş gibi çekmek' }, { text: 'agricola bonus · nautam magnum', highlight: true }] },
            { label: '2. Grup Vocativus', cells: [{ text: '-us ve -ius’ta Voc. karıştırmak' }, { text: 'amīce! · fīlī! · mī! · Vergilī! · deus!', highlight: true }] },
            { label: 'Nötr Altın Kuralı', cells: [{ text: 'dōna / perīcula’yı 1. grup dişil sanmak' }, { text: 'Nom. = Voc. = Acc. Pl. -a (n. pl.!)', highlight: true }] },
            { label: '1–2. Grup Zamanlar', cells: [{ text: 'Impf. -ba- ile Fut. -bo/-bi- karıştırmak' }, { text: 'amābat (seviyordu) ↔ amābit (sevecek)', highlight: true }] },
            { label: 'deābus / fīliābus', cells: [{ text: 'Dat./Abl. Pl.’de deīs/fīliīs yazmak' }, { text: 'deābus (tanrıçalara) · fīliābus (kızlara)', highlight: true }] },
          ],
        },
      },
    ],
    quickChecks: [
      {
        q: '“Multī mala timent, sed paucī vera vident” cümlesinde “mala” ve “vera” ne anlama gelir?',
        options: ['kötü şeyler / doğru şeyler (nötr çoğul sıfatın isimleşmesi)', 'kötü kadın / doğru kadın (1. grup dişil)', 'kötülükle / doğrulukla'],
        answerIdx: 0,
        explain: 'Nötr çoğul sıfatlar tek başına “... şeyler” anlamıyla isimleşir: mala = kötü şeyler, vera = gerçekler.',
      },
      {
        q: '“Dēbēs cōgitāre” ifadesindeki “cōgitāre” hangi biçimdedir?',
        options: ['Infinitivus (Mastar: düşünmek)', 'Imperativus (Emir)', 'Imperfectum 3. tekil'],
        answerIdx: 0,
        explain: 'dēbeō daima tamamlayıcı bir Infinitivus (-re) ile kullanılır: “düşünmelisin / düşünmek zorundasın”.',
      },
      {
        q: '“dōna magna” tamlaması hangi hâl, cins ve sayıdadır?',
        options: ['Neutrum Pluralis · Nom. / Voc. / Acc.', 'Femininum Singularis · Nominativus', 'Masculinum Pluralis · Ablativus'],
        answerIdx: 0,
        explain: 'dōnum, -ī, n. cinssizdir; nötr çoğul Nom.=Voc.=Acc. her zaman -a ile biter (dōna magna).',
      },
    ],
  },

  // ============================================================
  // FİNAL DERSLERİ (DERS 9–14)
  // ============================================================
  {
    id: 'lat-d9',
    number: 9,
    examPeriod: 'final',
    title: '3. Grup Fiiller (-ĕre): Tüm Zamanlar & Emir',
    greekTitle: 'Coniugatio III (-ĕre)',
    subtitle: 'Kısa -e gövdeli fiillerde Praesens (-i-/-u-), Imperfectum (-ēbā-), Futurum (-am/-ē-) ve dic/duc/fac/fer!',
    blocks: [
      {
        id: 'ld9-1',
        title: '1. 3. Grup Fiil Çekimi (lego, legĕre · vinco, vincĕre)',
        badge: 'Ders 9.1–9.2',
        summary:
          '3. grupta mastar KISA -ĕre ile biter (2. grup uzun -ēre ile karıştırma!). Praesens’te kısa e, -i- ve 3. çoğulda -u- olur. En büyük sınav tuzağı {{futurum|Futurum I}}’dir: 3. grupta ASLA -bo/-bi- gelmez; 1. tekil -am, diğerleri -ē- alır!',
        formula: '3. Grup:  Praes. -ō/-is/-it/-imus/-itis/-unt  ·  Impf. -ēbam  ·  Fut. -am/-ēs/-et/-ēmus/-ētis/-ent!',
        table: {
          title: '3. Grup Tam Çekim — lĕgo, legĕre (okumak)',
          headers: ['Şahıs', 'Praesens', 'Imperfectum', 'Futurum I'],
          rows: [
            { label: '1. Sg.', cells: [{ text: 'leg-ō', tip: 'Kısa e düştü' }, { text: 'leg-ēbam', tip: '3. grupta -ēba- (uzun ē!)' }, { text: 'leg-am', tip: 'DİKKAT: -bo DEĞİL, -am!', highlight: true }] },
            { label: '2. Sg.', cells: [{ text: 'leg-is', tip: 'e → i oldu!', highlight: true }, { text: 'leg-ēbās' }, { text: 'leg-ēs', tip: 'Futurum işareti uzun -ē-!', highlight: true }] },
            { label: '3. Sg.', cells: [{ text: 'leg-it' }, { text: 'leg-ēbat', tip: '-t önünde ā kısalır' }, { text: 'leg-et', tip: 'legit (okuyor) ↔ leget (okuyacak)!', highlight: true }] },
            { label: '1. Pl.', cells: [{ text: 'leg-imus' }, { text: 'leg-ēbāmus' }, { text: 'leg-ēmus' }] },
            { label: '2. Pl.', cells: [{ text: 'leg-itis' }, { text: 'leg-ēbātis' }, { text: 'leg-ētis' }] },
            { label: '3. Pl.', cells: [{ text: 'leg-unt', tip: '3. çoğulda -u-!', highlight: true }, { text: 'leg-ēbant' }, { text: 'leg-ent', tip: 'legunt ↔ legent!', highlight: true }] },
          ],
        },
        watchOut: '3. Grup Imperativus: tekil lege!, çoğul legite! (-ite, *legete DEĞİL!). Ve 4 meşhur kısa emir istisnası: dīc! (dīco), dūc! (dūco), fac! (facio), fer! (fero)!',
      },
      {
        id: 'ld9-2',
        title: '2. 1., 2. ve 3. Grup Fiillerin Yan Yana Karşılaştırması (Ders 9.1)',
        badge: 'KARŞILAŞTIRMA',
        summary:
          'Ders 9.1 slaytlarındaki ana karşılaştırma: Özellikle 2. grup Praesens (-et, -ent) ile 3. grup Futurum (-et, -ent) ekleri aynı görünür — fiilin grubunu sözlükten bilmek şarttır!',
        table: {
          title: '1. Grup (laudāre) · 2. Grup (monēre) · 3. Grup (vincĕre)',
          headers: ['Zaman (3. Sg. / 3. Pl.)', '1. Grup (-āre)', '2. Grup (-ēre)', '3. Grup (-ĕre)'],
          rows: [
            { label: 'Praesens', cells: [{ text: 'laudat / laudant' }, { text: 'monet / monent' }, { text: 'vincit / vincunt', highlight: true }] },
            { label: 'Imperfectum', cells: [{ text: 'laudābat / laudābant' }, { text: 'monēbat / monēbant' }, { text: 'vincēbat / vincēbant' }] },
            { label: 'Futurum I', cells: [{ text: 'laudābit / laudābunt' }, { text: 'monēbit / monēbunt' }, { text: 'vincet / vincent', tip: '3. grupta -et / -ent = GELECEK!', highlight: true }] },
            { label: 'Imperativus', cells: [{ text: 'laudā! / laudāte!' }, { text: 'monē! / monēte!' }, { text: 'vince! / vincite!', highlight: true }] },
          ],
        },
        bullets: [
          'Ders 9’un sık geçen 3. grup fiilleri: agō (sürmek/yapmak), discō (öğrenmek), dūcō (önderlik etmek), scrībō (yazmak), gerō (taşımak/yönetmek), trahō (çekmek), mittō (göndermek), currō (koşmak), cadō (düşmek), bibō (içmek).',
        ],
      },
    ],
    quickChecks: [
      {
        q: '“scrībet” (scrībō, scrībĕre · 3. grup) hangi zamandır ve ne anlama gelir?',
        options: ['Futurum I 3. tekil — “yazacak”', 'Praesens 3. tekil — “yazıyor”', 'Imperfectum 3. tekil — “yazıyordu”'],
        answerIdx: 0,
        explain: '3. grupta Praesens scrībit (“yazıyor”), Futurum I ise -e- ile scrībet (“yazacak”) olur!',
      },
      {
        q: '3. grup “mittō, mittĕre” fiilinin 2. çoğul emir kipi (Imperativus) hangisidir?',
        options: ['mittite!', 'mittete!', 'mittāte!'],
        answerIdx: 0,
        explain: '3. grupta tekil emir -e (mitte!), çoğul emir ise -ite (mittite!) ile yapılır.',
      },
      {
        q: 'Aşağıdaki 4’lüden hangisi tekil emirde son -e’sini düşüren klasik istisna grubudur?',
        options: ['dīc, dūc, fac, fer', 'amā, monē, lege, audī', 'sum, es, est, sunt'],
        answerIdx: 0,
        explain: 'dīc! (söyle!), dūc! (götür!), fac! (yap!), fer! (taşı!) tekil emirde -e düşürür.',
      },
    ],
  },

  {
    id: 'lat-d10',
    number: 10,
    examPeriod: 'final',
    title: 'Esse / Posse, Sıfat İstisnaları & UNUS NAUTA',
    greekTitle: 'Esse · Posse · Adiectiva Pronominalia',
    subtitle: 'esse ve posse’nin 3 zamanı, dexter/satur, Gen. -īus / Dat. -ī alan 9 düzensiz sıfat ve zarflaşan sıfatlar',
    blocks: [
      {
        id: 'ld10-1',
        title: '1. Düzensiz Fiiller: sum (esse) ve possum (posse)',
        badge: 'Ders 10.1',
        summary:
          'possum = potis + sum (“muktedir olmak, -ebilmek”) tek başına kullanılmaz; dēbeō gibi daima tamamlayıcı bir {{coniugatio|Infinitivus}} (mastar) alır! s önünde t → s (possum, possumus, possunt), ünlü önünde pot- kalır (potes, poteram, poterō)!',
        formula: 'pot- + sum → pos-sum (s önünde t→s)   ·   pot- + es/eram/ero → potes / poteram / potero!',
        table: {
          title: 'esse & posse — Praesens · Imperfectum · Futurum I',
          headers: ['Zaman', 'esse (olmak)', 'posse (-ebilmek + Infinitivus)'],
          rows: [
            { label: 'Praesens', cells: [{ text: 'sum, es, est, sumus, estis, sunt' }, { text: 'possum, potes, potest, possumus, potestis, possunt', tip: '1.sg, 1.pl, 3.pl → pos-!', highlight: true }] },
            { label: 'Imperfectum', cells: [{ text: 'eram, erās, erat, erāmus, erātis, erant', tip: 'pot- + eram = poteram!', highlight: true }, { text: 'poteram, poterās, poterat, poterāmus, poterātis, poterant' }] },
            { label: 'Futurum I', cells: [{ text: 'erō, eris, erit, erimus, eritis, erunt', tip: '3. çoğul erunt / poterunt!', highlight: true }, { text: 'poterō, poteris, poterit, poterimus, poteritis, poterunt' }] },
          ],
        },
        examples: [
          { greek: 'Amīcī nostrī poterant superāre multa perīcula.', tr: 'Arkadaşlarımız pek çok tehlikenin üstesinden gelebiliyorlardı.' },
          { greek: 'Possumusne, O dī, in malīs īnsidiīs esse salvī?', tr: 'Ey tanrılar, kötü tuzaklarda güvende kalabilir miyiz?' },
        ],
      },
      {
        id: 'ld10-2',
        title: '2. 1–2. Grup Sıfat İstisnaları & UNUS NAUTA (Ders 10.2)',
        badge: 'Ders 10.2',
        summary:
          'Zamir değeri taşıyan (adiectivum pronominale) 9 düzensiz sıfat — {{unus_nauta|UNUS NAUTA}} — her üç cinste Tekil Genetivus’ta -īus, Tekil Dativus’ta -ī alır! Diğer tüm hâllerde normal 1–2. grup sıfat gibi çekilir.',
        bullets: [
          '9 UNUS NAUTA sıfatı: ūnus (bir), nūllus (hiçbir), ūllus (herhangi bir), sōlus (yalnız), neuter (ikisinden hiçbiri), alius (başka), uter (ikisinden hangisi?), tōtus (bütün), alter (ikisinden diğeri).',
          'alius, -a, -ud istisnası: Cinssiz Nom./Acc. tekil aliud olur; Tekil Genetivus’ta alius yerine genelde alterīus kullanılır!',
          'Diğer Ders 10.2 istisnaları: dexter (sağ) hem dextra/dextrum hem dextera/dexterum çekilir; -ur bitişli satur, satura, saturum (doymuş) normal 1–2. grup çekilir; sıfatlar bazen zarf anlamıyla da kullanılır.',
        ],
        table: {
          title: 'Tekil Çekim Farkı — tōtus, -a, -um (bütün) & alius, -a, -ud',
          headers: ['Casus (Sg.)', 'Masculinum', 'Femininum', 'Neutrum'],
          rows: [
            { label: 'Nom.', cells: [{ text: 'tōtus · alius' }, { text: 'tōta · alia' }, { text: 'tōtum · aliud', tip: 'alius’un nötrü -ud!', highlight: true }] },
            { label: 'Gen.', labelTip: 'Her 3 cinste ORTAK -īus!', cells: [{ text: 'tōtīus', highlight: true }, { text: 'tōtīus', highlight: true }, { text: 'tōtīus (alius → alterīus)', highlight: true }] },
            { label: 'Dat.', labelTip: 'Her 3 cinste ORTAK -ī!', cells: [{ text: 'tōtī · aliī', highlight: true }, { text: 'tōtī · aliī', highlight: true }, { text: 'tōtī · aliī', highlight: true }] },
            { label: 'Acc.', cells: [{ text: 'tōtum · alium' }, { text: 'tōtam · aliam' }, { text: 'tōtum · aliud' }] },
            { label: 'Abl.', cells: [{ text: 'tōtō · aliō' }, { text: 'tōtā · aliā' }, { text: 'tōtō · aliō' }] },
          ],
        },
      },
    ],
    quickChecks: [
      {
        q: '“possum, posse” fiilinin 3. çoğul Praesens ve 3. çoğul Futurum I biçimleri hangisidir?',
        options: ['possunt / poterunt', 'potunt / possunt', 'possunt / posserunt'],
        answerIdx: 0,
        explain: 's önünde t→s (possunt), ünlü önünde pot- korunur (pot- + erunt = poterunt)!',
      },
      {
        q: '“tōtus, -a, -um” (UNUS NAUTA) sıfatının Dişil Tekil Genetivus ve Dativus biçimi hangisidir?',
        options: ['tōtae / tōtae', 'tōtīus / tōtī', 'tōtī / tōtō'],
        answerIdx: 1,
        explain: 'UNUS NAUTA sıfatları her üç cinste Tekil Gen. -īus, Tekil Dat. -ī alır!',
      },
      {
        q: '“alius” sıfatının cinssiz (neutrum) Tekil Nominativus ve Accusativus biçimi nedir?',
        options: ['alium', 'aliud', 'alīus'],
        answerIdx: 1,
        explain: 'alius, alia, aliud — cinssiz tekil Nom. ve Acc. kuralsız olarak -ud alır.',
      },
    ],
  },

  {
    id: 'lat-d11',
    number: 11,
    examPeriod: 'final',
    title: '3. Grup İsimler (-is), Düzensizler & Esse + Gen./Dat.',
    greekTitle: 'Declinatio III (-is) · Esse + Gen./Dat.',
    subtitle: 'Cinsiyet ipuçları, ünsüz vs -i gövdeli 3 test, aile istisnası, vis/bos/Iuppiter ve sahiplik kalıpları',
    blocks: [
      {
        id: 'ld11-1',
        title: '1. 3. Grup Cinsiyet İpuçları ve Ünsüz Gövdeli Çekim (Ders 11.1)',
        badge: 'Ders 11.1',
        summary:
          '3. grupta Tekil Nominativus çok çeşitlidir; gerçek gövdeyi DAİMA Tekil Genetivus’tan -is atarak bul (rex/rēgis → rēg-; virtūs/virtūtis → virtūt-; corpus/corporis → corpor-). Eril ve dişil çekimi BİREBİR AYNIDIR!',
        bullets: [
          'Genelde ERİL (m.): -o, -or, -os, -er, -ex, -es (leo, rector, flōs, passer, cōdex, eques) — istisna: arbor (f.), ōs/ōris (n.).',
          'Genelde DİŞİL (f.): -as, -aus, -us, -is, -es, -x, -s, -do, -go, -io (lībertās, laus, nox, salūs, lēx) — istisna: dux (m.), fōns/mōns/pōns/dēns (m.).',
          'Genelde CİNSSİZ (n.): -us, -en, -al, -ar, -re, -le, -a, -e, -c, -ut, -ur (flūmen, animal, caput, corpus, mare, lac).',
        ],
        table: {
          title: 'Ünsüz Gövdeli 3. Grup — rēx, rēgis (m.) & corpus, corporis (n.)',
          headers: ['Casus', 'rēx (m./f.) Sg / Pl', 'corpus (n.) Sg / Pl'],
          rows: [
            { label: 'Nom. / Voc.', cells: [{ text: 'rēx / rēgēs' }, { text: 'corpus / corpora', tip: 'Nötr Nom.=Voc.=Acc., çoğul -a!', highlight: true }] },
            { label: 'Gen.', cells: [{ text: 'rēgis / rēgum', tip: 'Ünsüz gövdelide Gen. Pl. -um!', highlight: true }, { text: 'corporis / corporum' }] },
            { label: 'Dat.', cells: [{ text: 'rēgī / rēgibus' }, { text: 'corporī / corporibus' }] },
            { label: 'Acc.', cells: [{ text: 'rēgem / rēgēs' }, { text: 'corpus / corpora', highlight: true }] },
            { label: 'Abl.', cells: [{ text: 'rēge / rēgibus', tip: 'Ünsüz gövdelide Abl. Sg. -e!' }, { text: 'corpore / corporibus' }] },
          ],
        },
      },
      {
        id: 'ld11-2',
        title: '2. Ünsüz Gövdeli (-um) vs -i Gövdeli (-ium) Ayırt Etme 3 Testi (Ders 11.2)',
        badge: 'ALTIN TEST',
        summary:
          'Ders 11.2’deki en kritik konu: Bir 3. grup ismin Çoğul Genetivus’u -um mu yoksa {{i_stem|-ium}} mu olur? Sadece 3 test + 1 aile istisnası!',
        bullets: [
          'TEST 1 (Ünsüz → -um): Gen. Sg.’de hece sayısı ARTIYOR ve -is önünde TEK ünsüz var (rēx/rēgis, flūmen/flūminis, cōnsul/cōnsulis) → Gen. Pl. -um, Abl. Sg. -e.',
          'TEST 2 (-i Gövde → -ium): (A) Hece sayısı ARTMADAN -is/-es (cīvis/cīvis, hostis/hostis, nūbēs/nūbis) VEYA (B) Hece artıyor ama -is önünde 2+ ünsüz var (urbs/urbis, nox/noctis, mōns/montis, arx/arcis) → Gen. Pl. -ium!',
          'TEST 3 (Nötr -i Gövde → -ī / -ia / -ium): Nom. Sg. -e, -al, -ar ile biten nötrler (mare/maris, animal/animālis, exemplar) → Abl. Sg. -ī, Nom./Acc. Pl. -ia, Gen. Pl. -ium!',
          'AİLE İSTİSNASI (-um!): Hece sayısı artmadığı hâlde pater (patris), mater (matris), frater (fratris), senex (senis), iuvenis (iuvenis), canis (canis) → Gen. Pl. -um alır! (parēns → parentum / parentium).',
        ],
        table: {
          title: '-i Gövdeli & Düzensiz 3. Grup İsimler (Ders 11.2)',
          headers: ['İsim', 'Tekil Kritik Hâller', 'Çoğul Kritik Hâller'],
          rows: [
            { label: 'urbs, urbis, f. (-i)', cells: [{ text: 'Abl. Sg. urbe' }, { text: 'Gen. Pl. urbium', highlight: true }] },
            { label: 'mare, maris, n. (-i)', cells: [{ text: 'Abl. Sg. marī', tip: 'Nötr -e/-al/-ar Abl. Sg. -ī!', highlight: true }, { text: 'Nom./Acc. maria · Gen. marium', highlight: true }] },
            { label: 'vīs, vīs, f. (güç)', labelTip: 'Gen./Dat. Sg. yerine roboris/robori!', cells: [{ text: 'vīs / (rōboris) / (rōborī) / vim / vī', tip: 'Acc. vim, Abl. vī!' }, { text: 'vīrēs / vīrium / vīribus', highlight: true }] },
            { label: 'bōs, bovis, m./f. (öküz)', cells: [{ text: 'bōs / bovis / bovī / bovem / bove' }, { text: 'bovēs · Gen. boum · Dat./Abl. bōbus (būbus)' }] },
            { label: 'Iuppiter, Iovis, m.', cells: [{ text: 'Nom. Iuppiter · Gen. Iovis · Dat. Iovī · Acc. Iovem · Abl. Iove', highlight: true }, { text: '(Özel ad — tekil)' }] },
          ],
        },
      },
      {
        id: 'ld11-3',
        title: '3. Sahiplik Kalıpları: esse + Genetivus & esse + Dativus (Ders 11.2)',
        badge: 'KALIP',
        summary:
          'Ders 11.2’nin sonundaki iki çok şık sözdizimi kalıbı — {{esse_possessivum|esse + Genetivus}} ve {{esse_possessivum|esse + Dativus}} — Latincede “...e aittir / ...in vardır” anlamı kurar:',
        examples: [
          { greek: 'Equus est agricolae. · Casa est Rōmānōrum.', tr: 'At çiftçinindir (esse + Gen.). · Ev Romalılara aittir.' },
          { greek: 'Sunt dōna servō. · Librī erunt puerō.', tr: 'Hediyeler köleye aittir / köle içindir (esse + Dat.). · Kitaplar çocuğun olacak.' },
        ],
      },
    ],
    quickChecks: [
      {
        q: '“mare, maris, n.” (deniz) isminin Ablativus Tekil ve Nominativus Çoğul biçimleri hangisidir?',
        options: ['marī / maria', 'mare / mara', 'mare / marēs'],
        answerIdx: 0,
        explain: '-e, -al, -ar bitişli nötr -i gövdeliler Abl. Sg. -ī, Nom./Acc. Pl. -ia ve Gen. Pl. -ium alır!',
      },
      {
        q: 'Hece sayısı artmadığı hâlde Çoğul Genetivus’u -ium DEĞİL -um olan “aile istisnası” hangisidir?',
        options: ['pater, mater, frater (patrum, matrum, fratrum)', 'urbs, nox, mōns', 'cīvis, hostis, nūbēs'],
        answerIdx: 0,
        explain: 'pater, mater, frater, senex, iuvenis, canis hece artmadığı hâlde ünsüz gövdeli gibi Gen. Pl. -um alır.',
      },
      {
        q: '“Casa est Rōmānōrum” ve “Sunt dōna servō” cümleleri hangi ortak anlamı taşır?',
        options: ['Sahiplik (“...e aittir / ...in vardır”)', 'Yer bildirimi', 'Emir kipi'],
        answerIdx: 0,
        explain: 'Hem esse + Genetivus hem de esse + Dativus Latincede sahiplik bildiren temel kalıplardır.',
      },
    ],
  },

  {
    id: 'lat-d12',
    number: 12,
    examPeriod: 'final',
    title: '4. Grup (-īre) & -io’lu (5. Karma Grup) Fiiller',
    greekTitle: 'Coniugatio IV & Verba in -io',
    subtitle: 'audio (-īre) ve capio (-ere) karşılaştırması: tüm 5 fiil grubunun tek bakışta tam özeti',
    blocks: [
      {
        id: 'ld12-1',
        title: '1. 4. Grup (audīre) vs -io’lu / 5. Grup (capere) Farkları',
        badge: 'Ders 12.1–12.2',
        summary:
          '4. grup (-īre: audiō, veniō, sciō, dormiō) ile -io’lu / 5. grup fiiller (capiō, faciō, fugiō, accipiō, rapiō, incipiō) {{imperfectum|Imperfectum (-iēbam)}} ve {{futurum|Futurum I (-iam, -iēs, -iet)}} çekimlerinde BİREBİR AYNIDIR! Fark sadece mastar (-īre vs -ĕre), Praesens -i- uzunluğu ve {{imperativus|Imperativus}}’tadır.',
        formula: '4. & 5. (-io) Grup:  Imperfectum = -iēbam   ·   Futurum I = -iam / -iēs / -iet / -iēmus / -iētis / -ient',
        table: {
          title: 'Karşılaştırma — audīre (4. Grup) vs capere (-io’lu / 5. Grup)',
          headers: ['Biçim', '4. Grup (audīre · işitmek)', '-io’lu / 5. Grup (capere · almak)'],
          rows: [
            { label: 'Infinitivus', cells: [{ text: 'audīre (uzun -ī-)', highlight: true }, { text: 'capĕre (kısa -ĕ-, 3. grup gibi!)', highlight: true }] },
            { label: 'Praesens', cells: [{ text: 'audiō, audīs, audit, audīmus, audītis, audiunt', tip: '2.sg, 1.pl, 2.pl uzun -ī-!' }, { text: 'capiō, capis, capit, capimus, capitis, capiunt', tip: 'Kısa -ĭ- (ama 3. pl. yine -iunt!)', highlight: true }] },
            { label: 'Imperfectum', cells: [{ text: 'audiēbam, audiēbās, audiēbat … audiēbant' }, { text: 'capiēbam, capiēbās, capiēbat … capiēbant', tip: '4. grupla BİREBİR AYNI!' }] },
            { label: 'Futurum I', cells: [{ text: 'audiam, audiēs, audiet, audiēmus, audiētis, audient', highlight: true }, { text: 'capiam, capiēs, capiet, capiēmus, capiētis, capient', tip: '4. grupla BİREBİR AYNI!', highlight: true }] },
            { label: 'Imperativus', cells: [{ text: 'audī! (sg.) · audīte! (pl.)' }, { text: 'cape! (sg.) · capite! (pl.) · fac!', tip: '3. grup gibi -e / -ite!' }] },
          ],
        },
        watchOut: 'Imperfectum (-ā-) ve Futurum (-ā-/-ē-) eklerindeki uzun ünlüler daima -m, -t ve -nt ünsüzlerinden önce kısalır (audiēba-m, audiēba-t, audia-m, audie-t, audie-nt)!',
      },
      {
        id: 'ld12-2',
        title: '2. Bütün 5 Fiil Grubunun Master Tablosu (1. Dönem Tamamı)',
        badge: '5 GRUP ÖZET',
        summary:
          'Ders 12.2’nin sonunda tüm düzenli Latince fiil gruplarını tamamladın! Sınavda fiil zamanını saniyeler içinde tanımak için bu 3. Tekil özet tablosuna bak:',
        table: {
          title: '5 Fiil Grubu Tek Bakışta (3. Tekil + Mastar)',
          headers: ['Grup', 'Mastar', 'Praes. 3.Sg.', 'Impf. 3.Sg.', 'Fut. I 3.Sg.'],
          rows: [
            { label: '1. Grup', cells: [{ text: 'amāre' }, { text: 'amat' }, { text: 'amābat' }, { text: 'amābit', highlight: true }] },
            { label: '2. Grup', cells: [{ text: 'monēre' }, { text: 'monet' }, { text: 'monēbat' }, { text: 'monēbit', highlight: true }] },
            { label: '3. Grup', cells: [{ text: 'legĕre' }, { text: 'legit' }, { text: 'legēbat' }, { text: 'leget', highlight: true }] },
            { label: '4. Grup', cells: [{ text: 'audīre' }, { text: 'audit' }, { text: 'audiēbat' }, { text: 'audiet', highlight: true }] },
            { label: '5. (-io)', cells: [{ text: 'capĕre' }, { text: 'capit' }, { text: 'capiēbat' }, { text: 'capiet', highlight: true }] },
          ],
        },
      },
    ],
    quickChecks: [
      {
        q: '“capio, capĕre” (-io’lu) fiilinin 2. çoğul Futurum I (“alacaksınız”) çekimi hangisidir?',
        options: ['capiētis', 'capēbitis', 'capitis'],
        answerIdx: 0,
        explain: '4. ve -io’lu fiillerde Futurum I daima -iā-/-iē- alır: capiam, capiēs, capiet, capiēmus, capiētis, capient!',
      },
      {
        q: '4. grup (audīre) ile -io’lu 5. grup (capĕre) fiilleri hangi biçimde BİRBİRİNDEN AYRILIR?',
        options: ['Imperfectum çekiminde', 'Futurum I çekiminde', 'Mastar (-īre vs -ĕre) ve Imperativus’ta (audī/audīte vs cape/capite)'],
        answerIdx: 2,
        explain: 'Imperfectum ve Futurum I birebir aynıdır; fark mastarda (-īre vs -ĕre), Praesens -i- uzunluğunda ve emir kipindedir.',
      },
      {
        q: '“vōs eōs nōn capiētis” cümlesinin doğru çevirisi nedir?',
        options: ['Siz onları yakalamayacaksınız (Futurum I)', 'Siz onları yakalamıyorsunuz', 'Siz onları yakalamıyordunuz'],
        answerIdx: 0,
        explain: 'capiētis = capio fiilinin 2. çoğul Futurum I çekimidir (“yakalamayacaksınız”).',
      },
    ],
  },

  {
    id: 'lat-d13',
    number: 13,
    examPeriod: 'final',
    title: 'Şahıs Zamirleri, is/ea/id & Mülkiyet Sıfatları',
    greekTitle: 'Pronomina Personalia · is, ea, id · Possessiva',
    subtitle: 'ego/tu/nos/vos, 3. şahıs is/ea/id tam tablosu, Gen. Partitivus vs Obiectivus ve meus/tuus vs eius!',
    blocks: [
      {
        id: 'ld13-1',
        title: '1. 1. ve 2. Şahıs Zamirleri (ego, tū, nōs, vōs)',
        badge: 'Ders 13.1',
        summary:
          '1. ve 2. şahıs zamirlerinin cinsiyeti yoktur; Nom. hâlleri yalnızca VURGU için yazılır. {{enclitica|cum edatı}} şahıs zamirlerinin Ablativus’unun SONUNA bitişir: mēcum, tēcum, nōbīscum, vōbīscum!',
        table: {
          title: '1. ve 2. Şahıs Zamirleri Tam Çekimi',
          headers: ['Casus', 'ego (ben)', 'tū (sen)', 'nōs (biz)', 'vōs (siz)'],
          rows: [
            { label: 'Nom.', cells: [{ text: 'ego' }, { text: 'tū' }, { text: 'nōs' }, { text: 'vōs' }] },
            { label: 'Gen.', labelTip: 'Sahiplik DEĞİL! Partitivus / Obiectivus', cells: [{ text: 'meī', highlight: true }, { text: 'tuī', highlight: true }, { text: 'nostrum / nostrī', tip: 'nostrum = Partitivus · nostrī = Obiectivus!', highlight: true }, { text: 'vestrum / vestrī', tip: 'vestrum = Partitivus · vestrī = Obiectivus!', highlight: true }] },
            { label: 'Dat.', cells: [{ text: 'mihi' }, { text: 'tibi' }, { text: 'nōbīs' }, { text: 'vōbīs' }] },
            { label: 'Acc.', cells: [{ text: 'mē' }, { text: 'tē' }, { text: 'nōs' }, { text: 'vōs' }] },
            { label: 'Abl.', cells: [{ text: 'mē (mēcum!)', highlight: true }, { text: 'tē (tēcum!)', highlight: true }, { text: 'nōbīs (nōbīscum!)' }, { text: 'vōbīs (vōbīscum!)' }] },
          ],
        },
        bullets: [
          '{{gen_partitivus|Genetivus Partitivus (kısım/parça)}}: Çoğulda YALNIZCA nostrum / vestrum → uter nostrum (bizden hangimiz?), pars vestrum (sizden bir parça).',
          '{{gen_partitivus|Genetivus Obiectivus (nesne)}}: Çoğulda YALNIZCA nostrī / vestrī → metus vestrī (size duyulan korku), cūra nostrī (bize duyulan kaygı); tekilde meī / tuī her iki görevde kullanılır (timor tuī).',
        ],
      },
      {
        id: 'ld13-2',
        title: '2. 3. Şahıs & İşaret Zamiri: is, ea, id (TAM ÇEKİM TABLOSU)',
        badge: 'Ders 13.1',
        summary:
          'Latincede başlı başına 3. şahıs zamiri yoktur; yerine 3 cinsli {{is_ea_id|is, ea, id}} kullanılır! Tek başına “o / onu / ona”, bir ismin yanında cins-sayı-hâl uyumuyla ise “o / şu” (işaret sıfatı: ea puella, in eō librō) anlamı verir.',
        table: {
          title: 'is, ea, id — Singularis (Tekil) & Pluralis (Çoğul)',
          headers: ['Casus', 'Sg. (m. / f. / n.)', 'Pl. (m. / f. / n.)'],
          rows: [
            { label: 'Nom.', cells: [{ text: 'is / ea / id', highlight: true }, { text: 'eī (iī) / eae / ea' }] },
            { label: 'Gen.', labelTip: 'Tekil eius her 3 cinste ORTAK!', cells: [{ text: 'eius / eius / eius', tip: 'onun (sabit Gen.!)', highlight: true }, { text: 'eōrum / eārum / eōrum', tip: 'onların (eōrum m./n., eārum f.)', highlight: true }] },
            { label: 'Dat.', labelTip: 'Tekil eī her 3 cinste ORTAK!', cells: [{ text: 'eī / eī / eī', highlight: true }, { text: 'eīs (iīs) / eīs / eīs' }] },
            { label: 'Acc.', cells: [{ text: 'eum / eam / id' }, { text: 'eōs / eās / ea' }] },
            { label: 'Abl.', cells: [{ text: 'eō / eā / eō' }, { text: 'eīs (iīs) / eīs / eīs' }] },
          ],
        },
        examples: [
          { greek: 'Eī id ad nōs mittent.', tr: 'Onlar (m. pl.) onu (n. sg.) bize gönderecekler.' },
          { greek: 'Is est bonus. ↔ Is vir est bonus.', tr: 'O iyidir (zamir) ↔ O adam iyidir (işaret sıfatı!).' },
        ],
      },
      {
        id: 'ld13-3',
        title: '3. Mülkiyet Sıfatları (meus, tuus, noster, vester) vs eius / eorum',
        badge: 'SINAV TUZAĞI',
        summary:
          'Sahiplik için 1.–2. şahısta mülkiyet sıfatları (meus, tuus, noster, vester) SAHİP OLUNAN İSİMLE cins-sayı-hâl uyumu kurar! 3. şahısta özne dışındaki birinin sahipliği ise sabit Genetivus eius / eōrum / eārum ile verilir (uyum sağlamaz!).',
        examples: [
          { greek: 'amīcōs meōs · pecūniam tuam · in patriā nostrā', tr: 'Sıfat isimle birebir uyar!' },
          { greek: 'amīcōs eius · pecūniam eius · in casā eius', tr: 'eius sabit Genetivus’tur — isim hangi hâlde olursa olsun DEĞİŞMEZ!' },
          { greek: 'O mī fīlī! · Cornēlī, mī amīce!', tr: 'meus’un eril tekil Vocativus’u düzensizdir: mī!' },
        ],
        watchOut: '“Benim kitabım” = liber meus (ASLA *liber meī değil!). “Sana duyulan korku” = timor tuī (Genetivus Obiectivus!).',
      },
    ],
    quickChecks: [
      {
        q: '“onun evinde” ve “onun arkadaşlarını” ifadeleri doğru nasıl yazılır?',
        options: ['in casā eius · amīcōs eius', 'in casā eiā · amīcōs eiōs', 'in casā eī · amīcōs eum'],
        answerIdx: 0,
        explain: 'eius bir sıfat değil, sabit Genetivus zamirdir — yanındaki isim hangi hâlde olursa olsun hep “eius” kalır!',
      },
      {
        q: '“bizden hangimiz?” (Genetivus Partitivus) için doğru biçim hangisidir?',
        options: ['uter nostrum', 'uter nostrī', 'uter nōbīs'],
        answerIdx: 0,
        explain: 'Çoğulda nostrum / vestrum YALNIZCA Genetivus Partitivus; nostrī / vestrī ise YALNIZCA Genetivus Obiectivus içindir!',
      },
      {
        q: '“bizimle” ifadesinin Latince doğru yazılışı nedir?',
        options: ['cum nōbīs', 'nōbīscum', 'nōscum'],
        answerIdx: 1,
        explain: 'cum edatı şahıs zamirlerinin Ablativus’unun sonuna bitişir: mēcum, tēcum, nōbīscum, vōbīscum!',
      },
    ],
  },

  {
    id: 'lat-d14',
    number: 14,
    examPeriod: 'final',
    title: '1. Dönem Final Master Özeti & Karma Sözdizimi',
    greekTitle: 'Recapitulatio Finalis (D1–14)',
    subtitle: 'Tüm 1–3. isim çekimleri, 1–5. fiil grupları, plenus/satis + Gen. ve final cümle okuma kontrol listesi',
    blocks: [
      {
        id: 'ld14-1',
        title: '1. Final Tek Bakışta 1., 2. ve 3. İsim Çekimleri Özeti',
        badge: 'MASTER TABLO',
        summary:
          'Final metinlerinde aynı cümlede üç isim grubunun tüm hâlleri bir arada geçer. Çoğul hâlleri ve nötr kurallarını tek tabloda karşılaştır:',
        table: {
          title: '1., 2. ve 3. Grup İsimlerin Temel Hâl Ekleri',
          headers: ['Casus', '1. Grup (-ae)', '2. Grup (-ī)', '3. Grup (-is · Ünsüz / -i)'],
          rows: [
            { label: 'Gen. Sg.', cells: [{ text: '-ae' }, { text: '-ī' }, { text: '-is', highlight: true }] },
            { label: 'Dat. Sg.', cells: [{ text: '-ae' }, { text: '-ō' }, { text: '-ī', highlight: true }] },
            { label: 'Acc. Sg.', cells: [{ text: '-am' }, { text: '-um' }, { text: '-em (n. = Nom.)' }] },
            { label: 'Abl. Sg.', cells: [{ text: '-ā' }, { text: '-ō' }, { text: '-e (nötr -i: -ī!)', highlight: true }] },
            { label: 'Gen. Pl.', cells: [{ text: '-ārum' }, { text: '-ōrum' }, { text: '-um / -ium', highlight: true }] },
            { label: 'Dat./Abl. Pl.', cells: [{ text: '-īs (-ābus)' }, { text: '-īs' }, { text: '-ibus', highlight: true }] },
          ],
        },
      },
      {
        id: 'ld14-2',
        title: '2. Ders 14.1–14.2 Karma Sözdizimi Kalıpları ve Final Tuzakları',
        badge: 'FİNAL CHECK',
        summary:
          'Ders 14’teki karma cümlelerde özellikle Genetivus yöneten yapılar (plēnus, satis, Genetivus Qualitatis) ve bitişik ekler yoğunlaşır:',
        bullets: [
          'plēnus, -a, -um + Genetivus (“... ile dolu”): Patria Rōmānōrum erat plēna Graecōrum librōrum statuārumque pulchrārum.',
          'satis + Genetivus (“yeteri kadar ...”): Quandō hominēs satis virtūtis habēbunt?',
          'Genetivus Qualitatis (nitelik bildiren tamlayan): vir magnae sapientiae (büyük bilgelikli adam), Cimon, vir magnae fāmae.',
          'Futurum I altın uyarısı: 1–2. grup -bo/-bi- (dabō, vidēbitis) ↔ 3–4./-io grup -am/-ē- (legam, audiet, capient)!',
          '{{enclitica|-que ve -cum}}: Mōrēs Graecōrum nōn erant sine culpīs vitiīsque (= et vitiīs) · mēcum, tēcum, nōbīscum.',
        ],
        examples: [
          { greek: 'Mōrēs Graecōrum nōn erant sine culpīs vitiīsque.', tr: 'Yunanlıların âdetleri kabahatlerden ve kusurlardan azade değildi.' },
          { greek: 'Quandō hominēs satis virtūtis habēbunt?', tr: 'İnsanlar ne zaman yeteri kadar erdeme sahip olacaklar?' },
        ],
      },
    ],
    quickChecks: [
      {
        q: '“Patria erat plēna Graecōrum librōrum” cümlesinde “librōrum” neden Genetivus hâlindedir?',
        options: ['plēnus (“dolu”) sıfatı daima Genetivus yönetir', 'Öznenin çoğul olduğu için', 'Edat aldığı için'],
        answerIdx: 0,
        explain: 'plēnus, -a, -um ve satis (“yeteri kadar”) yapıları daima Genetivus ile kullanılır.',
      },
      {
        q: '“Quando hominēs satis virtūtis habēbunt?” cümlesinde “habēbunt” hangi fiil grubu ve zamandadır?',
        options: ['2. Grup (-ēre) · Futurum I 3. çoğul (“sahip olacaklar”)', '3. Grup · Imperfectum', '4. Grup · Praesens'],
        answerIdx: 0,
        explain: 'habeō, habēre 2. gruptur; -bunt eki 1–2. grup Futurum I 3. çoğul işaretidir!',
      },
      {
        q: '3. grup isimlerde Dativus Çoğul ve Ablativus Çoğul eki nedir?',
        options: ['-ibus', '-īs', '-um'],
        answerIdx: 0,
        explain: '1. ve 2. grupta Dat./Abl. Pl. -īs, 3. grupta ise her zaman -ibus olur (rēgibus, corporibus, mōribus)!',
      },
    ],
  },
];
