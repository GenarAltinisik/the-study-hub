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
    title: 'Alfabe, Okunuş & Dil Yapısı (6 Hâl)',
    greekTitle: 'Alphabetum & Casus',
    subtitle: '23 harfli Latin alfabesi, çiftsesliler (ae, au, oe…) ve isimlerin 3 temel özelliği',
    blocks: [
      {
        id: 'ld1-1',
        title: 'Alfabe ve Klasik Okunuş',
        badge: 'Ders 1.2',
        summary:
          'Klasik Latin alfabesi 23 harften oluşur (Y ve Z yalnızca Yunanca kökenli sözcükler için sonradan eklenmiştir; J ve W yoktur). 5 sesli harf (a, e, i, o, u) kısa veya uzun okunur.',
        bullets: [
          'ae → “ay” (carae, puellae), au → “av” (laudo), oe → “oy” (poena), ei → “ey” (deinde), eu → “ev” (seu).',
          'c daima “k” okunur (Cicero → Kikero, Caesar → Kaysar); g daima sert “g”dir; v sessiz iken “v/w” okunur.',
          'x (= ks) ve z (= dz) çiftsessiz harflerdir; qu tek ses (“kv”) sayılır (quid, aqua).',
        ],
      },
      {
        id: 'ld1-2',
        title: 'İsmin 3 Özelliği: Hâl, Sayı, Cins',
        badge: 'Temel',
        summary:
          'Latincede her ismin {{casus|6 hâli (Casus)}}, 2 sayısı (Singularis/Pluralis) ve 3 cinsi (Masculinum, Femininum, Neutrum) vardır. Kelimenin görevini sözcük sırası değil, sonundaki hâl eki belirler!',
        table: {
          title: 'Latincenin 6 Hâli (Casus)',
          headers: ['Hâl (Casus)', 'Soru', 'Cümledeki Görevi'],
          rows: [
            { label: 'Nominativus (Nom.)', cells: [{ text: 'Kim? Ne?' }, { text: 'Özne veya esse yüklemi', highlight: true }] },
            { label: 'Vocativus (Voc.)', cells: [{ text: 'Ey ...!' }, { text: 'Doğrudan seslenme / hitap' }] },
            { label: 'Genetivus (Gen.)', cells: [{ text: 'Kimin? Neyin?' }, { text: 'Tamlayan (-in) · Çekim grubunu belirler!', highlight: true }] },
            { label: 'Dativus (Dat.)', cells: [{ text: 'Kime? Neye?' }, { text: 'Dolaylı tümleç (-e, -a, için)' }] },
            { label: 'Accusativus (Acc.)', cells: [{ text: 'Kimi? Neyi?' }, { text: 'Belirtili nesne (-i) + yön edatları (ad, propter)' }] },
            { label: 'Ablativus (Abl.)', cells: [{ text: 'Neyle? Nerede? -den?' }, { text: 'Araç (ile), yer (-de), ayrılma (-den) · sine, de, in, cum', highlight: true }] },
          ],
        },
      },
    ],
  },
  {
    id: 'lat-d2',
    number: 2,
    examPeriod: 'vize',
    title: '1. Grup İsimler (-ae) & 1–2. Grup Fiiller (Praesens)',
    greekTitle: 'Declinatio I · Coniugatio I–II',
    subtitle: 'a-gövdeli isimler, eril istisnalar, fiillerin 4 sözlük biçimi ve Şimdiki Zaman',
    blocks: [
      {
        id: 'ld2-1',
        title: '1. Grup İsimler (Gen. Sg. -ae)',
        badge: 'Ders 2.1.1',
        summary:
          '{{declinatio|1. Grup isimler}} tekil {{genetivus|Genetivus}}’ta -ae ile biter ve büyük çoğunluğu dişildir (f.). Ancak meslek bildiren agricola (çiftçi), nauta (denizci), poeta (şair), auriga (sürücü), incola (sakin) gibi sözcükler ERİLDİR (m.)!',
        table: {
          title: '1. Grup Çekim Tablosu — puella, -ae, f. (kız)',
          headers: ['Hâl', 'Tekil (Sg.)', 'Çoğul (Pl.)'],
          rows: [
            { label: 'Nom.', cells: [{ text: 'puell-a' }, { text: 'puell-ae', highlight: true }] },
            { label: 'Voc.', cells: [{ text: 'puell-a' }, { text: 'puell-ae' }] },
            { label: 'Gen.', cells: [{ text: 'puell-ae', highlight: true }, { text: 'puell-ārum' }] },
            { label: 'Dat.', cells: [{ text: 'puell-ae', highlight: true }, { text: 'puell-īs' }] },
            { label: 'Acc.', cells: [{ text: 'puell-am' }, { text: 'puell-ās' }] },
            { label: 'Abl.', cells: [{ text: 'puell-ā' }, { text: 'puell-īs' }] },
          ],
        },
        watchOut: 'dea (tanrıça) ve filia (kız evlat) Dat./Abl. çoğulda eril deis/filiis ile karışmasın diye deābus ve filiābus olur!',
      },
      {
        id: 'ld2-2',
        title: '1. ve 2. Grup Fiiller — Praesens (Şimdiki Zaman)',
        badge: 'Ders 2.2',
        summary:
          '{{coniugatio|1. Grup (-āre)}} ve 2. Grup (-ēre) fiillerde mastardan -re atılıp şahıs ekleri (-o/-m, -s, -t, -mus, -tis, -nt) eklenir. 1. grupta 1. tekilde a+o birleşip -o olur (amo).',
        table: {
          title: 'Praesens (Şimdiki Zaman) — amo (-āre) & moneo (-ēre)',
          headers: ['Şahıs', '1. Grup (amāre)', '2. Grup (monēre)'],
          rows: [
            { label: '1. Tekil (ben)', cells: [{ text: 'am-ō', highlight: true }, { text: 'mon-eō', highlight: true }] },
            { label: '2. Tekil (sen)', cells: [{ text: 'amā-s' }, { text: 'monē-s' }] },
            { label: '3. Tekil (o)', cells: [{ text: 'ama-t' }, { text: 'mone-t' }] },
            { label: '1. Çoğul (biz)', cells: [{ text: 'amā-mus' }, { text: 'monē-mus' }] },
            { label: '2. Çoğul (siz)', cells: [{ text: 'amā-tis' }, { text: 'monē-tis' }] },
            { label: '3. Çoğul (onlar)', cells: [{ text: 'ama-nt' }, { text: 'mone-nt' }] },
          ],
        },
      },
    ],
  },
  {
    id: 'lat-d3',
    number: 3,
    examPeriod: 'vize',
    title: 'Imperfectum, Futurum, Emir & 2. Grup İsimler (-i)',
    greekTitle: 'Imperfectum · Futurum · Declinatio II',
    subtitle: '-ba- hikâye, -bo/-bi- gelecek, emir kipi ve 2. Grup (-us / -er / -um) isim çekimi',
    blocks: [
      {
        id: 'ld3-1',
        title: '1–2. Grup Fiiller: Imperfectum, Futurum I ve Imperativus',
        badge: 'Ders 3.1',
        summary:
          '{{imperfectum|Imperfectum}} (-yordu) gövdeye -bā- ekler; {{futurum|Futurum I}} (-ecek) 1–2. grupta -bo, -bis, -bit, -bimus, -bitis, -bunt eklerini alır. {{imperativus|Imperativus}} (Emir) ise tekilde -re atılmış çıplak gövdedir!',
        table: {
          title: '1. Grup (amāre) & 2. Grup (monēre) Zaman Özeti',
          headers: ['Zaman / Kip', 'amāre (1. Grup)', 'monēre (2. Grup)'],
          rows: [
            { label: 'Imperfectum (-yordu)', cells: [{ text: 'amābam, amābas, amābat, amābamus, amābatis, amābant', highlight: true }, { text: 'monēbam, monēbas, monēbat, monēbamus, monēbatis, monēbant' }] },
            { label: 'Futurum (-ecek)', cells: [{ text: 'amābo, amābis, amābit, amābimus, amābitis, amābunt', highlight: true }, { text: 'monēbo, monēbis, monēbit, monēbimus, monēbitis, monēbunt' }] },
            { label: 'Imperativus (Emir)', cells: [{ text: 'amā! (sg.) · amāte! (pl.)' }, { text: 'monē! (sg.) · monēte! (pl.)' }] },
          ],
        },
      },
      {
        id: 'ld3-2',
        title: '2. Grup İsimler (Gen. Sg. -ī): -us, -er (m.) ve -um (n.)',
        badge: 'Ders 3.2',
        summary:
          'Tekil Genetivus’u -ī ile biten isimlerdir. -us ve -er (ve vir) genellikle eril, -um ise daima cinssizdir (neutrum). Nötr isimlerde Nom. = Voc. = Acc. her zaman eşittir ve çoğulda -a alır!',
        table: {
          title: '2. Grup Çekimi — amicus (m.) · puer / ager (m.) · donum (n.)',
          headers: ['Hâl', 'amicus (Sg / Pl)', 'ager (Sg / Pl)', 'donum (Sg / Pl)'],
          rows: [
            { label: 'Nom.', cells: [{ text: 'amicus / amici' }, { text: 'ager / agri' }, { text: 'donum / dona', highlight: true }] },
            { label: 'Voc.', cells: [{ text: 'amice! / amici', highlight: true }, { text: 'ager / agri' }, { text: 'donum / dona' }] },
            { label: 'Gen.', cells: [{ text: 'amici / amicorum' }, { text: 'agri / agrorum' }, { text: 'doni / donorum' }] },
            { label: 'Dat.', cells: [{ text: 'amico / amicis' }, { text: 'agro / agris' }, { text: 'dono / donis' }] },
            { label: 'Acc.', cells: [{ text: 'amicum / amicos' }, { text: 'agrum / agros' }, { text: 'donum / dona', highlight: true }] },
            { label: 'Abl.', cells: [{ text: 'amico / amicis' }, { text: 'agro / agris' }, { text: 'dono / donis' }] },
          ],
        },
        watchOut: '2. grupta -us Vocativus’ta -e olur (amice!), -ius isimleri ise -i olur (filius → fili!, Cornelius → Corneli!). puer’de -e düşmez (pueri), ager/liber/magister’de -e düşer (agri, libri, magistri)!',
      },
    ],
  },
  {
    id: 'lat-d4',
    number: 4,
    examPeriod: 'vize',
    title: 'İsim/Sıfat Tamlaması, 1–2. Grup Sıfatlar & Esse',
    greekTitle: 'Adiectiva · Sum, Esse',
    subtitle: 'Sıfat-isim cinsiyet/hâl/sayı uyumu, tamlama çekimi ve “esse” (olmak) fiili',
    blocks: [
      {
        id: 'ld4-1',
        title: 'İsim Tamlaması vs Sıfat Tamlaması',
        badge: 'Ders 4.1–4.2',
        summary:
          'İsim tamlamasında tamlayan daima {{genetivus|Genetivus}} olarak SABİT kalır (forma puellae → formam puellae). Sıfat tamlamasında ise sıfat, nitelediği isimle CİNSİYET, SAYI ve HÂL bakımından eşleşmek zorundadır (ekler farklı gruptan olsa bile: agricola bonus!).',
        bullets: [
          '1.–2. Grup sıfatlar sözlükte 3 cinsle verilir: bonus, -a, -um (eril 2. grup, dişil 1. grup, nötr 2. grup).',
          'Dikkat! agricola 1. grup ama ERİL (m.) olduğu için sıfatı eril 2. gruptan alır: agricola bonus, agricolae boni, agricolam bonum!',
          'pulcher, pulchra, pulchrum (-e düşer) vs liber, libera, liberum (-e düşmez).',
        ],
        examples: [
          { greek: 'nauta magnus · nautae magni', tr: 'büyük denizci (eril 1. grup isim + eril 2. grup sıfat!)' },
          { greek: 'magna pericula', tr: 'büyük tehlikeler (nötr çoğul -a!)' },
        ],
      },
      {
        id: 'ld4-2',
        title: 'Esse (Olmak) Fiili — Şimdiki Zaman',
        badge: 'Ders 4.2',
        summary:
          'Düzensiz “olmak” fiili (sum, esse, fui) asla Accusativus nesne almaz; iki tarafını da {{nominativus|Nominativus}} yapar (Vergilius est poeta).',
        table: {
          title: 'sum, esse — Praesens',
          headers: ['Tekil', 'Anlam', 'Çoğul', 'Anlam'],
          rows: [
            { label: '1.', cells: [{ text: 'sum', highlight: true }, { text: 'ben -im / varım' }, { text: 'sumus', highlight: true }, { text: 'biz -iz / varız' }] },
            { label: '2.', cells: [{ text: 'es' }, { text: 'sen -sin' }, { text: 'estis' }, { text: 'siz -siniz' }] },
            { label: '3.', cells: [{ text: 'est' }, { text: 'o -dir / vardır' }, { text: 'sunt' }, { text: 'onlar -dirler / vardır' }] },
          ],
        },
      },
    ],
  },
  {
    id: 'lat-d5',
    number: 5,
    examPeriod: 'vize',
    title: 'Appositio, Temel Edatlar & Vize Kelime Hazinesi',
    greekTitle: 'Appositio · Praepositiones',
    subtitle: 'Ara açıklayıcı isim kuralı, Ablativus edatları ve 5.3 toplu Vize kelime listesi',
    blocks: [
      {
        id: 'ld5-1',
        title: 'Appositio (Açıklayıcı İsim) Kuralı',
        badge: 'Ders 5.2',
        summary:
          '{{appositio|Appositio}}, bir ismin kimliğini/unvanını açıklamak için yanına gelen ikinci isimdir ve açıkladığı isimle DAİMA aynı hâlde olur.',
        examples: [
          { greek: 'Vergilium, poetam clarum, laudamus.', tr: 'Ünlü şair Vergilius’u övüyoruz (ikisi de Acc. Sg.!).' },
          { greek: 'Leonidas, rex Lacedaemoniorum, exclamat.', tr: 'Lakedaimonialıların kralı Leonidas haykırır (ikisi de Nom. Sg.!).' },
        ],
      },
      {
        id: 'ld5-2',
        title: 'Vize Edatları, Bağlaçlar ve Soru/Bağlaç Ekleri',
        badge: 'Ders 5.3',
        summary:
          '{{ablativus|Ablativus}} isteyen edatlar: in (içinde), de (hakkında / -den aşağı), sine (-sız), cum (ile), a/ab (-den), e/ex (-den dışarı). Accusativus isteyenler: ad (-e doğru), in (içine doğru), propter (-den ötürü).',
        bullets: [
          '-ne (soru eki) ilk kelimenin sonuna bitişir: Videsne? (Görüyor musun?).',
          '-que (“ve” eki) bağladığı İKİNCİ kelimenin sonuna bitişir: filii filiaeque (oğullar ve kızlar)!',
          'et … et = “hem … hem de”; quoque = “de, dahi” (vurguladığı kelimeden sonra gelir).',
        ],
      },
    ],
  },
  {
    id: 'lat-d6',
    number: 6,
    examPeriod: 'vize',
    title: 'Vize Çeviri Stratejisi (Lat ↔ Tr)',
    greekTitle: 'Exercitia (Vize Tekrarı)',
    subtitle: 'Vize öncesi Latince↔Türkçe cümle kurma ve çözümleme refleksleri',
    blocks: [
      {
        id: 'ld6-1',
        title: 'Latince Cümle Çözümleme 4 Adımı',
        badge: 'Ders 6.1–6.2',
        summary:
          'Latincede yüklem çoğunlukla cümlenin SONUNDA durur. Türkçeye çevirirken (1) Önce yüklemin şahıs ve zamanını oku, (2) Nominativus özneyi bul, (3) Accusativus nesneyi bağla, (4) Genetivus/Dativus/Ablativus tümleçleri yerleştir!',
        bullets: [
          'Özne açıkça yazılmadıysa fiilin son ekine bak: laudamus → “biz övüyoruz”, dant → “onlar veriyor”.',
          'debeo + mastar: “-mem gerekir / zorundayım” (Non debes laudare me = Beni övmemelisin).',
          'Sıfat tek başına isim gibi kullanılabilir: multi = “pek çok kişi”, mala (n. pl.) = “kötü şeyler”.',
        ],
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
    title: '3. Grup Fiiller (-ere): Tüm Zamanlar & Emir',
    greekTitle: 'Coniugatio III (-ere)',
    subtitle: 'Kısa -e gövdeli fiillerde Praesens (-i-/-u-), Imperfectum (-ēbā-), Futurum (-am/-e-)!',
    blocks: [
      {
        id: 'ld9-1',
        title: '3. Grup Fiil Çekimi (lego, legere — okumak)',
        badge: 'Ders 9.1–9.2',
        summary:
          '3. grupta mastar kısa -ĕre ile biter! Şimdiki zamanda kısa e, -i- ve 3. çoğulda -u- olur. En büyük sınav tuzağı {{futurum|Futurum I}}’dir: 3. grupta ASLA -bo/-bi- gelmez; 1. tekil -am, diğerleri -e- alır!',
        table: {
          title: '3. Grup — lego, legere (okumak)',
          headers: ['Şahıs', 'Praesens', 'Imperfectum', 'Futurum I'],
          rows: [
            { label: '1. Sg.', cells: [{ text: 'leg-ō' }, { text: 'leg-ēbam' }, { text: 'leg-am', highlight: true }] },
            { label: '2. Sg.', cells: [{ text: 'leg-is', highlight: true }, { text: 'leg-ēbas' }, { text: 'leg-ēs', highlight: true }] },
            { label: '3. Sg.', cells: [{ text: 'leg-it' }, { text: 'leg-ēbat' }, { text: 'leg-et' }] },
            { label: '1. Pl.', cells: [{ text: 'leg-imus' }, { text: 'leg-ēbamus' }, { text: 'leg-ēmus' }] },
            { label: '2. Pl.', cells: [{ text: 'leg-itis' }, { text: 'leg-ēbatis' }, { text: 'leg-ētis' }] },
            { label: '3. Pl.', cells: [{ text: 'leg-unt', highlight: true }, { text: 'leg-ēbant' }, { text: 'leg-ent' }] },
          ],
        },
        watchOut: '3. Grup Emir Kipi: tekil lege!, çoğul legite! (-ite!). Ve meşhur 4 istisna: dic! (dico), duc! (duco), fac! (facio), fer! (fero)!',
      },
    ],
  },
  {
    id: 'lat-d10',
    number: 10,
    examPeriod: 'final',
    title: 'Düzensiz Fiiller (Esse / Posse) & UNUS NAUTA Sıfatları',
    greekTitle: 'Esse · Posse · Adiectiva Pronominalia',
    subtitle: 'esse ve posse’nin 3 zamanı + Gen. -īus / Dat. -ī alan 9 düzensiz sıfat',
    blocks: [
      {
        id: 'ld10-1',
        title: 'Düzensiz Fiiller: sum (esse) ve possum (posse)',
        badge: 'Ders 10.1',
        summary:
          'possum = potis + sum (“muktedir olmak, -ebilmek”) daima bir MASTAR ile kullanılır (possumus valere = iyi durumda olabiliriz). s önünde t → s olur (possum, possumus, possunt); ünlü önünde pot- kalır (potes, poterat, poterit)!',
        table: {
          title: 'esse & posse — Praesens · Imperfectum · Futurum',
          headers: ['Zaman', 'esse (olmak)', 'posse (-ebilmek)'],
          rows: [
            { label: 'Praesens', cells: [{ text: 'sum, es, est, sumus, estis, sunt' }, { text: 'possum, potes, potest, possumus, potestis, possunt', highlight: true }] },
            { label: 'Imperfectum', cells: [{ text: 'eram, eras, erat, eramus, eratis, erant', highlight: true }, { text: 'poteram, poteras, poterat, poteramus, poteratis, poterant' }] },
            { label: 'Futurum', cells: [{ text: 'ero, eris, erit, erimus, eritis, erunt', highlight: true }, { text: 'potero, poteris, poterit, poterimus, poteritis, poterunt' }] },
          ],
        },
      },
      {
        id: 'ld10-2',
        title: 'Zamir Değerli 9 Düzensiz Sıfat (UNUS NAUTA)',
        badge: 'Ders 10.2',
        summary:
          '{{unus_nauta|UNUS NAUTA}} sıfatları (ūnus, nūllus, ūllus, sōlus, neuter, alius, uter, tōtus, alter) her üç cinste Tekil Genetivus’ta -īus, Tekil Dativus’ta -ī alır! alius’un nötr yalın/acc. hâli aliud olur.',
        table: {
          title: 'Tekil Çekim Farkı — tōtus, -a, -um (bütün)',
          headers: ['Hâl', 'Masculinum', 'Femininum', 'Neutrum'],
          rows: [
            { label: 'Nom.', cells: [{ text: 'tōtus' }, { text: 'tōta' }, { text: 'tōtum' }] },
            { label: 'Gen.', cells: [{ text: 'tōtīus', highlight: true }, { text: 'tōtīus', highlight: true }, { text: 'tōtīus', highlight: true }] },
            { label: 'Dat.', cells: [{ text: 'tōtī', highlight: true }, { text: 'tōtī', highlight: true }, { text: 'tōtī', highlight: true }] },
            { label: 'Acc.', cells: [{ text: 'tōtum' }, { text: 'tōtam' }, { text: 'tōtum' }] },
            { label: 'Abl.', cells: [{ text: 'tōtō' }, { text: 'tōtā' }, { text: 'tōtō' }] },
          ],
        },
      },
    ],
  },
  {
    id: 'lat-d11',
    number: 11,
    examPeriod: 'final',
    title: '3. Grup İsimler (-is): Ünsüz & -i Gövdeliler',
    greekTitle: 'Declinatio III (-is)',
    subtitle: 'Her 3 cinsi barındıran en geniş grup: gövde bulma, ünsüz gövdeliler ve -i gövdeliler (-ium / -ia)',
    blocks: [
      {
        id: 'ld11-1',
        title: 'Ünsüz Gövdeli 3. Grup İsimler (rex, regis & corpus, corporis)',
        badge: 'Ders 11.1',
        summary:
          '3. grupta Tekil Nominativus çok çeşitli biter (-o, -or, -s, -x, -us, -en…); bu yüzden gövdeyi DAİMA Tekil Genetivus’tan -is atarak bul (rex/regis → reg-; virtus/virtutis → virtut-; corpus/corporis → corpor-)! Eril ve dişil çekimi tamamen aynıdır.',
        table: {
          title: 'Ünsüz Gövdeli 3. Grup — rex (m./f.) & corpus (n.)',
          headers: ['Hâl', 'rex, regis (m.) Sg / Pl', 'corpus, corporis (n.) Sg / Pl'],
          rows: [
            { label: 'Nom./Voc.', cells: [{ text: 'rex / regēs' }, { text: 'corpus / corpora', highlight: true }] },
            { label: 'Gen.', cells: [{ text: 'regis / regum', highlight: true }, { text: 'corporis / corporum' }] },
            { label: 'Dat.', cells: [{ text: 'regī / regibus' }, { text: 'corporī / corporibus' }] },
            { label: 'Acc.', cells: [{ text: 'regem / regēs' }, { text: 'corpus / corpora', highlight: true }] },
            { label: 'Abl.', cells: [{ text: 'rege / regibus' }, { text: 'corpore / corporibus' }] },
          ],
        },
      },
      {
        id: 'ld11-2',
        title: '-i Gövdeli 3. Grup İsimler (civis, urbs, mare, animal)',
        badge: 'Ders 11.2',
        summary:
          '{{i_stem|-i gövdeli}} 3. grup isimler (eşit heceli -is/-es, çift ünsüz gövdeli -s/-x ve nötr -e/-al/-ar) Gen. Pl.’de -ium alır; nötr -e/-al/-ar olanlar ayrıca Abl. Sg.’de -ī ve Nom./Acc. Pl.’de -ia alır!',
        table: {
          title: '-i Gövdeli Farklar — urbs (f.) & mare (n.)',
          headers: ['Hâl', 'urbs, urbis (f.)', 'mare, maris (n.)'],
          rows: [
            { label: 'Abl. Sg.', cells: [{ text: 'urbe' }, { text: 'marī', highlight: true }] },
            { label: 'Nom./Acc. Pl.', cells: [{ text: 'urbēs' }, { text: 'maria', highlight: true }] },
            { label: 'Gen. Pl.', cells: [{ text: 'urbium', highlight: true }, { text: 'marium', highlight: true }] },
          ],
        },
      },
    ],
  },
  {
    id: 'lat-d12',
    number: 12,
    examPeriod: 'final',
    title: '4. Grup (-īre) & -io’lu (Karma / 5. Grup) Fiiller',
    greekTitle: 'Coniugatio IV & Verba in -io',
    subtitle: 'audio (-īre) ve capio (-ere) karşılaştırması: Praesens, Imperfectum (-iēba-), Futurum (-iam/-iē-)',
    blocks: [
      {
        id: 'ld12-1',
        title: '4. Grup (audio, audīre) & -io’lu Fiiller (capio, capere)',
        badge: 'Ders 12.1–12.2',
        summary:
          '4. grup (-īre) ile -io’lu fiiller (capio, facio, fugio, accipio, rapio) Imperfectum (-iēbam) ve Futurum (-iam, -iēs, -iet…) çekimlerinde BİREBİR AYNIDIR! Fark sadece Praesens mastar (-īre vs -ere), 2. tekil/çoğul uzun-kısa i ve emir kipindedir.',
        table: {
          title: 'Karşılaştırma — audīre (4. Grup) vs capere (-io’lu)',
          headers: ['Biçim', '4. Grup (audīre)', '-io’lu (capere)'],
          rows: [
            { label: 'Praesens', cells: [{ text: 'audio, audīs, audit, audīmus, audītis, audiunt' }, { text: 'capio, capis, capit, capimus, capitis, capiunt', highlight: true }] },
            { label: 'Imperfectum', cells: [{ text: 'audiēbam, audiēbas, audiēbat … audiēbant' }, { text: 'capiēbam, capiēbas, capiēbat … capiēbant' }] },
            { label: 'Futurum I', cells: [{ text: 'audiam, audiēs, audiet, audiēmus, audiētis, audient', highlight: true }, { text: 'capiam, capiēs, capiet, capiēmus, capiētis, capient', highlight: true }] },
            { label: 'Imperativus', cells: [{ text: 'audī! (sg.) · audīte! (pl.)' }, { text: 'cape! (sg.) · capite! (pl.) · fac!' }] },
          ],
        },
      },
    ],
  },
  {
    id: 'lat-d13',
    number: 13,
    examPeriod: 'final',
    title: 'Şahıs Zamirleri & Mülkiyet Sıfatları',
    greekTitle: 'Pronomina Personalia · Possessiva',
    subtitle: 'ego, tu, nos, vos, is/ea/id çekimi, Gen. Obiectivus/Partitivus ve meus/tuus/noster/vester',
    blocks: [
      {
        id: 'ld13-1',
        title: 'Şahıs Zamirleri (ego, tu, nos, vos)',
        badge: 'Ders 13.1',
        summary:
          'Latincede özne zamirleri (ego, tu…) yalnızca VURGU için kullanılır; yoksa fiilin şahıs eki yeterlidir. {{gen_partitivus|Genetivus hâlleri (mei, tui, nostri/nostrum)}} asla sahiplik (“benim kitabım”) için kullanılmaz!',
        table: {
          title: '1. ve 2. Şahıs Zamirleri',
          headers: ['Hâl', 'ego (ben)', 'tu (sen)', 'nos (biz)', 'vos (siz)'],
          rows: [
            { label: 'Nom.', cells: [{ text: 'ego' }, { text: 'tu' }, { text: 'nos' }, { text: 'vos' }] },
            { label: 'Gen.', cells: [{ text: 'mei', highlight: true }, { text: 'tui', highlight: true }, { text: 'nostri / nostrum' }, { text: 'vestri / vestrum' }] },
            { label: 'Dat.', cells: [{ text: 'mihi' }, { text: 'tibi' }, { text: 'nobis' }, { text: 'vobis' }] },
            { label: 'Acc.', cells: [{ text: 'me' }, { text: 'te' }, { text: 'nos' }, { text: 'vos' }] },
            { label: 'Abl.', cells: [{ text: 'me (mecum!)' }, { text: 'te (tecum!)' }, { text: 'nobis (nobiscum!)' }, { text: 'vobis (vobiscum!)' }] },
          ],
        },
        watchOut: 'cum edatı şahıs zamirlerinin SONUNA bitişir: mecum (benimle), tecum (seninle), nobiscum (bizimle), vobiscum (sizinle)!',
      },
      {
        id: 'ld13-2',
        title: 'Mülkiyet Sıfatları (meus, tuus, noster, vester, suus)',
        badge: 'Ders 13.1',
        summary:
          'Sahiplik bildirmek için zamir değil 1.–2. grup mülkiyet sıfatları kullanılır ve SAHİP OLUNAN İSİMLE cinsiyet, sayı ve hâl uyumu kurarlar: puella mea, libros meos, officia nostra!',
        examples: [
          { greek: 'O mi fili! / Corneli, mi amice!', tr: 'meus’un eril tekil Vocativus’u düzensizdir: mi!' },
          { greek: 'timor tui (Gen. Ob.) vs liber tuus (Sahiplik)', tr: '“sana duyulan korku” (tui) ile “senin kitabın” (tuus) farkına dikkat!' },
        ],
      },
    ],
  },
  {
    id: 'lat-d14',
    number: 14,
    examPeriod: 'final',
    title: '1. Dönem Final Genel Tekrar & Karma Sözdizimi',
    greekTitle: 'Recapitulatio Finalis',
    subtitle: 'Tüm 1–3. isim çekimleri, 1–4. & -io fiil zamanları ve karma cümle okuma rehberi',
    blocks: [
      {
        id: 'ld14-1',
        title: 'Final Sınavı Hızlı Kontrol Listesi',
        badge: 'Ders 14.1–14.2',
        summary:
          'Final cümlelerinde tek bir cümlede 3. grup isimler, Imperfectum/Futurum, Appositio, UNUS NAUTA ve şahıs zamirleri bir arada gelir. Her kelimenin kök+ek kırılımına bakarak karışıklıkları saniyeler içinde çöz:',
        bullets: [
          'Futurum tuzağı: 1–2. grup -bo/-bi- (dabo, videbitis, pugnabimus) ↔ 3–4./-io grup -am/-e- (legam, audiet, capient)!',
          'Nötr altın kuralı: 2. grupta da 3. grupta da nötr Nom. = Acc. ve çoğul her zaman -a/-ia (dona, pericula, officia, corpora, maria)!',
          '-que ve -cum bitişikleri: animosque = et animos; mecum = cum me!',
          'Genetivus Qualitatis & plenus + Gen.: vir magnae sapientiae (büyük bilgelikli adam), plena malorum (kötülüklerle dolu).',
        ],
      },
    ],
  },
];
