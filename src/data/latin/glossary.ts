import type { GlossaryTerm } from '../types';

export const LATIN_GLOSSARY: Record<string, GlossaryTerm> = {
  paenultima: {
    id: 'paenultima',
    label: 'Paenultima Kuralı (Latince Vurgu)',
    greekOrLatin: 'Antepaenultima · Paenultima · Ultima',
    simple: 'Latincede vurgu ASLA son hecede olmaz: 2 hecelide 1. hece, 3+ hecelide sondan 2. hece uzunsa onda, kısaysa sondan 3. hecededir!',
    detail:
      'Sondan 2. heceye Paenultima denir. Üç veya daha fazla heceli kelimelerde Paenultima iki şekilde UZUN olur:\n• Doğal uzun ünlü / diftong taşıyorsa (amī-cus, mo-nē-mus, pu-el-lae)\n• Ünlüsü 2+ ünsüzle (veya x/z ile) kapalıysa (ma-gis-ter, fe-nes-tra — "konumca uzun").\nKısaysa vurgu bir geri, sondan 3. heceye (Antepaenultima) gider: dŏ-mĭ-nus, phĭ-lo-sŏ-phĭ-a!',
    tip: 'Sondan 2. hece UZUN → vurgu onda (a-MĪ-cus). KISA → sondan 3. hecede (DŎ-mĭ-nus)!',
    examples: [
      { greek: 'a-MĪ-cus · ma-GIS-ter', tr: 'Paenultima uzun → sondan 2. hecede vurgu' },
      { greek: 'DŎ-mĭ-nus · A-grĭ-co-la', tr: 'Paenultima kısa → sondan 3. hecede vurgu' },
    ],
  },
  casus: {
    id: 'casus',
    label: 'Casus (İsim Hâlleri)',
    greekOrLatin: 'Nom · Voc · Gen · Dat · Acc · Abl',
    simple: 'Latincede kelimenin cümledeki görevini sonuna gelen 6 hâl eki belirler.',
    detail:
      'Latincede sözcük dizilişi esnektir; kimin Subiectum (özne), kimin Obiectum directum (nesne) olduğunu sıralama değil kelimenin sonundaki Casus (hâl) eki söyler. Eski Yunancadan farklı olarak Latincede 6. hâl olan Ablativus vardır.',
    tip: 'Bir cümleyi çözerken daima önce Praedicatum’u (fiili), sonra Nominativus (Subiectum) ve Accusativus (Obiectum directum) öğelerini bul!',
    examples: [
      { greek: 'Puella rosam dat.', tr: 'Kız (Subiectum) gülü (Obiectum dir.) veriyor.' },
      { greek: 'Poetae fabulam laudamus.', tr: 'Şairin (Gen.) hikâyesini (Obiectum dir.) övüyoruz.' },
    ],
  },
  nominativus: {
    id: 'nominativus',
    label: 'Nominativus (Subiectum / Özne Hâli)',
    greekOrLatin: 'Subiectum · Kim? Ne?',
    simple: 'Cümlenin Subiectum’u (öznesi) ve “esse” (Verbum copulativum) yükleminin Nomen praedicativum’u bu hâlde olur.',
    detail:
      'Sözlükte isimlerin verdiği ilk biçim her zaman Tekil Nominativus’tur. “esse” (sum, est, sunt) fiili iki tarafını da Nominativus yapar: Vergilius (Subiectum) est (Copula) poeta (Nomen praedicativum).',
    tip: 'Subiectum çoğulsa Praedicatum (fiil) da mutlaka çoğul olur (puellae amant).',
    examples: [{ greek: 'Agricola terram amat.', tr: 'Çiftçi (Subiectum) toprağı sever.' }],
  },
  praedicatum_nominale: {
    id: 'praedicatum_nominale',
    label: 'Praedicatum nominale (İsim Yüklemi)',
    greekOrLatin: 'Verbum copulativum (esse) + Nomen praedicativum',
    simple: '“esse” (olmak) bağ fiili + yüklem ismi/sıfatından oluşan yüklem yapısı — asla Accusativus almaz!',
    detail:
      'Latincede iki yüklem tipi vardır: Praedicatum verbale (çekimli eylem: amat, laudant) ve Praedicatum nominale = Verbum copulativum (sum, es, est / eram / ero) + Nomen praedicativum (poeta, bonus, magna). Nomen praedicativum özneyle Nominativus’ta (ve sıfat ise cins/sayıda!) uyuşur.',
    tip: '“Vita est brevis” → vita (Subiectum, f. sg.) + est (Copula) + brevis (Nomen praedicativum, f. sg.).',
    examples: [
      { greek: 'Vergilius est poeta clarus.', tr: 'Vergilius ünlü bir şairdir (iki taraf da Nom.!).' },
      { greek: 'Pericula sunt magna.', tr: 'Tehlikeler büyüktür (n. pl. uyum!).' },
    ],
  },
  genetivus: {
    id: 'genetivus',
    label: 'Genetivus (İyelik / Tamlayan Hâli)',
    greekOrLatin: 'Kimin? Neyin? (-in)',
    simple: 'Sahiplik kurar ve ismin HANGİ çekim grubuna (Declinatio) ait olduğunu kesin olarak belirler!',
    detail:
      'Latincede bir ismin grubunu asla Nominativus değil, sözlükte verilen Tekil Genetivus eki belirler: 1. Grup -ae, 2. Grup -ī, 3. Grup -is, 4. Grup -ūs, 5. Grup -ēī.',
    tip: 'İsim tamlamasında tamlayan (Genetivus) sabit kalır; sadece tamlanan cümlenin istediği hâle girer!',
    examples: [
      { greek: 'forma puellae', tr: 'kızın güzelliği' },
      { greek: 'gloria belli', tr: 'savaşın şöhreti' },
    ],
  },
  dativus: {
    id: 'dativus',
    label: 'Dativus (Obiectum indirectum)',
    greekOrLatin: 'Kime? Neye? (-e, -a, için)',
    simple: '“Vermek, söylemek, göstermek” gibi eylemlerin yöneldiği dolaylı tümleç (Obiectum indirectum) bu hâldedir.',
    detail:
      'Türkçedeki “-e, -a, için” anlamını verir. 1. çekimde tekil -ae, 2. çekimde -ō, 3. çekimde -ī; çoğulda 1–2. çekim -īs, 3. çekim -ibus alır. Ayrıca “esse + Dativus” sahiplik bildirir (Sunt dona servo).',
    tip: '1. grupta “puellae” hem Gen. Sg., hem Dat. Sg., hem Nom./Voc. Pl. olabilir — bağlamdan ve fiilin sayısından ayırt et!',
    examples: [{ greek: 'Poeta puellae rosas dat.', tr: 'Şair kıza (Obiectum ind.) güller verir.' }],
  },
  accusativus: {
    id: 'accusativus',
    label: 'Accusativus (Obiectum directum)',
    greekOrLatin: 'Kimi? Neyi? (-i) · Hareket yönü',
    simple: 'Geçişli fiilin doğrudan etkilediği düz tümleç (Obiectum directum) ve yön edatlarının (ad, in, propter) istediği hâldir.',
    detail:
      'Tekilde neredeyse tüm eril/dişil çekimlerde -m harfiyle biter (-am, -um, -em)! Nötr (cinssiz) isimlerde ise Nominativus = Vocativus = Accusativus DAİMA aynıdır (çoğulda hep -a / -ia!).',
    tip: '“in + Acc.” içine doğru hareket, “in + Abl.” sabit yer bildirir.',
    examples: [{ greek: 'Poeta puellam amat.', tr: 'Şair kızı (Obiectum dir.) seviyor.' }],
  },
  ablativus: {
    id: 'ablativus',
    label: 'Ablativus (Ayrılma / Araç / Yer Hâli)',
    greekOrLatin: '-den · ile · -de',
    simple: 'Latinceye özgü 6. hâldir: araç/vasıta, birlikte olma, yer ve ayrılma bildirir.',
    detail:
      'Edatlı: in (içinde), de (hakkında / -den aşağı), sine (-sız), cum (ile), a/ab (-den), e/ex (-den dışarı). Edatsız: tek başına çoğunlukla “ile / vasıtasıyla” (Ablativus Instrumenti) veya biçim/neden bildirir.',
    tip: '1. grupta Abl. Sg. uzun -ā (puellā), Nom. Sg. kısa -a’dır!',
    examples: [
      { greek: 'sine philosophia', tr: 'felsefe olmadan (Abl.)' },
      { greek: 'in umbra', tr: 'gölgede (sabit yer · Abl.)' },
    ],
  },
  ablativus_usages: {
    id: 'ablativus_usages',
    label: 'Ablativus’un 4 Temel Kullanımı',
    greekOrLatin: 'Instrumenti · Loci · Separationis · Sociativus',
    simple: 'Ablativus cümlede edatlı ya da edatsız olarak 4 ana görev üstlenir.',
    detail:
      '• Ablativus Instrumenti (edatsız araç): “saevis catenis” = vahşi zincirlerle, “amore caeco” = kör aşkla.\n• Ablativus Loci (yer): “in Graecia” = Yunanistan’da, “in magno periculo” = büyük tehlikede.\n• Ablativus Separationis (ayrılma): “de otio”, “sine curis”, “ex urbe”.\n• Ablativus Sociativus (birliktelik): “cum amicis”, “mecum” (benimle).',
    tip: 'Cümlede edatsız bir Ablativus gördüğünde ilk önce “... ile / ... vasıtasıyla” diye çevirmeyi dene!',
    examples: [
      { greek: 'moribus priscis', tr: 'eski âdetlerle (Abl. Instrumenti)' },
      { greek: 'cum magno gaudio', tr: 'büyük bir sevinçle (Abl. Modi)' },
    ],
  },
  vocativus: {
    id: 'vocativus',
    label: 'Vocativus (Seslenme Hâli)',
    greekOrLatin: 'Ey ...!',
    simple: 'Birine doğrudan hitap ederken kullanılır.',
    detail:
      'Hemen her grupta Nominativus ile aynıdır; tek büyük istisna 2. Grup -us isimleridir: -us → -e olur (amicus → amice!, stultus → stulte!), -ius/-aius/-eius isimleri ve meus ise -ī olur (filius → filī!, Vergilius → Vergilī!, meus → mī!).',
    tip: '“O mi fili!” (Ey oğlum!) ve “Salve, O amice!” klasik sınav örnekleridir.',
    examples: [{ greek: 'Vale, puella!', tr: 'Hoşça kal, ey kız!' }],
  },
  declinatio: {
    id: 'declinatio',
    label: 'Declinatio (İsim Çekim Grupları)',
    greekOrLatin: '1. -ae · 2. -ī · 3. -is · 4. -ūs · 5. -ēī',
    simple: 'Latincede isimler tekil Genetivus eklerine göre 5 gruba ayrılır; 1. dönemde ilk 3 grup işlenir.',
    detail:
      'İsmin gövdesini bulmak için daima Tekil Genetivus’tan hâl ekini at: 1. grup terra, terrae → terr-; 2. grup ager, agri → agr-; 3. grup rex, regis → reg-!',
    tip: 'Gövdeyi asla Nominativus’tan değil, hep Genetivus’tan çıkar (özellikle ager/agri ve rex/regis gibi isimlerde)!',
  },
  coniugatio: {
    id: 'coniugatio',
    label: 'Coniugatio (Fiil Çekim Grupları)',
    greekOrLatin: '1. -āre · 2. -ēre · 3. -ĕre · 4. -īre · 5. (-io)',
    simple: 'Latince fiiller şimdiki zaman mastarının (-re öncesi) seslisine göre 4 ana grup + -io’lu (5. karma) gruba ayrılır.',
    detail:
      'Sözlükte fiiller 4 temel biçimle verilir: 1. tekil Praesens (amo), Mastar (amāre), 1. tekil Perfectum (amāvi), Supinum (amātum). Şimdiki zaman gövdesi mastardan -re atılarak bulunur!',
    tip: '2. grup (-ēre, uzun e, 1. tekil -eo) ile 3. grubu (-ĕre, kısa e, 1. tekil -o) karıştırma!',
  },
  appositio: {
    id: 'appositio',
    label: 'Appositio (Açıklayıcı / Ara İsim)',
    greekOrLatin: 'Hercules, Alcmenae filius',
    simple: 'Bir ismi açıklamak için hemen yanına konan ikinci isim, açıkladığı isimle AYNI HÂLDE olur.',
    detail:
      'Cümlede virgüller arasında gelen tanıtıcı unvan veya isim (ör. “Hercules, Alcmenae filius” veya “Vergilium, poetam clarum”), açıkladığı kelime Nominativus ise Nominativus, Accusativus ise Accusativus olur!',
    tip: 'Virgül içindeki ismin hâline bakarak hangi kelimeyi açıkladığını anında yakalarsın.',
    examples: [
      { greek: 'Hercules, Alcmenae filius, habitabat.', tr: 'Alcmena’nın oğlu Hercules (ikisi de Nom.!).' },
      { greek: 'Vergilium, poetam clarum, laudamus.', tr: 'Ünlü şair Vergilius’u (ikisi de Acc.!).' },
    ],
  },
  enclitica: {
    id: 'enclitica',
    label: 'Bitişik Ekler (-ne, -que, -cum)',
    greekOrLatin: 'Videsne? · filii filiaeque · mecum',
    simple: 'Kelimenin sonuna bitişerek soru, bağlaç veya birliktelik katan 3 temel ek.',
    detail:
      '• -ne: Cümlenin ilk kelimesinin sonuna bitişir ve evet/hayır sorusu kurar (Possumusne? = Yapabilir miyiz?).\n• -que (“ve”): Bağladığı İKİNCİ kelimenin sonuna bitişir (culpis vitiisque = et vitiis).\n• -cum (“ile”): Şahıs zamirlerinin Ablativus’unun SONUNA bitişir (mecum, tecum, nobiscum, vobiscum).',
    tip: 'Kelimenin sonunda -que görürsen onu çıkarıp kelimenin ÖNÜNE “et” (ve) koyarak oku!',
    examples: [
      { greek: 'culpis vitiisque', tr: 'kusurlardan ve kabahatlerden (= et vitiis)' },
      { greek: 'mecum · nobiscum', tr: 'benimle · bizimle' },
    ],
  },
  unus_nauta: {
    id: 'unus_nauta',
    label: 'Zamir Değerli 9 Düzensiz Sıfat (UNUS NAUTA)',
    greekOrLatin: 'Gen. Sg. -īus · Dat. Sg. -ī',
    simple: 'ūnus, nūllus, ūllus, sōlus, neuter, alius, uter, tōtus, alter sıfatları tekil Gen. ve Dat.’ta özel ek alır.',
    detail:
      'Bu 9 sıfat diğer tüm hâllerde normal 1.–2. grup sıfatlar gibi çekilir; ancak her üç cinste (m./f./n.) Tekil Genetivus -īus ve Tekil Dativus -ī ile biter! alius’un nötr Nom./Acc. hâli aliud olur; tekil Genetivus’ta ise alius yerine genelde alterius kullanılır.',
    tip: 'Baş harflerinden ezberle: U-N-U-S N-A-U-T-A!',
    examples: [
      { greek: 'tōtīus orbis · sōlī amico', tr: 'bütün dünyanın (Gen.) · yalnız dosta (Dat.)' },
    ],
  },
  imperfectum: {
    id: 'imperfectum',
    label: 'Imperfectum (Şimdiki Hikâye Zamanı)',
    greekOrLatin: '-bā- (-bam, -bas, -bat, -bamus, -batis, -bant)',
    simple: 'Geçmişte süregelen veya alışkanlık olan eylemleri bildirir: “-yordu, -ardı”.',
    detail:
      '1. grup -āba-, 2. grup -ēba-, 3. grup -ēba-, 4. grup ve -io’lu (5. grup) fiiller -iēba- alır! Ek içindeki uzun -ā ünlüsü -m, -t ve -nt önünde kısalır. 1. tekil şahıs eki -o değil -m olur.',
    tip: 'Fiilin ortasında “-ba-” görüyorsan %100 Imperfectum’dur!',
  },
  futurum: {
    id: 'futurum',
    label: 'Futurum I (Gelecek Zaman)',
    greekOrLatin: '1–2. Grup: -bo/-bi- · 3–4./-io Grup: -am/-e-',
    simple: '“Gelecekte yapacak (-ecek/-acak)” anlamı verir; ama 1–2. grupla 3–5. grubun ekleri FARKLIDIR!',
    detail:
      'Altın kural: “1 ve 2’de BO-BI-BU, 3, 4 ve -io’da A ve E!” — 1–2. grup: amābo, amābis, amābit, amābimus, amābitis, amābunt. 3. grup: legam, legēs, leget, legēmus, legētis, legent. 4./-io: audiam/capiam, -iēs, -iet...',
    tip: '3., 4. ve 5. (-io) grupta -bo/-bi- ASLA olmaz; 1. tekil -am, diğer tüm şahıslar -e- alır!',
  },
  imperativus: {
    id: 'imperativus',
    label: 'Imperativus (Emir Kipi)',
    greekOrLatin: 'Tekil: Gövde · Çoğul: +te (-ite)',
    simple: 'Tekilde mastardan -re atılır; çoğulda -te eklenir (3. grupta -ite)!',
    detail:
      '1. grup: amā / amāte; 2. grup: monē / monēte; 3. grup: lege / legite; 4. grup: audī / audīte; -io: cape / capite. Dört ünlünün tekil emrinde sondaki -e düşer: dic (söyle!), duc (götür!), fac (yap!), fer (taşı!).',
    tip: '“dic, duc, fac, fer” dörtlüsü her Latince sınavının klasiğidir!',
  },
  esse_possessivum: {
    id: 'esse_possessivum',
    label: 'esse + Genetivus & esse + Dativus (Sahiplik)',
    greekOrLatin: 'Equus est agricolae · Sunt dona servo',
    simple: 'Ders 11.2’de işlenen iki klasik sahiplik kalıbı: “...e aittir / ...in vardır”.',
    detail:
      '• esse + Genetivus (Genetivus Possessivus): “Equus est agricolae” = At çiftçinindir / çiftçiye aittir. “Culpa erit pueri” = Suç çocuğun olacak.\n• esse + Dativus (Dativus Possessivus): “Sunt dona servo” = Kölenin hediyeleri vardır / Hediyeler köle içindir. “Libri erunt puero” = Kitaplar çocuğun olacak.',
    tip: 'Cümlede “est/sunt/erat/erit” yanında sahipsiz duran bir Genetivus veya Dativus görürsen hemen “...in / ...e aittir” kalıbını hatırla!',
    examples: [
      { greek: 'Casa est Romanorum.', tr: 'Ev Romalılara aittir (esse + Gen.).' },
      { greek: 'Sunt dona servo.', tr: 'Hediyeler köleye aittir (esse + Dat.).' },
    ],
  },
  is_ea_id: {
    id: 'is_ea_id',
    label: 'is, ea, id (3. Şahıs & İşaret Zamiri)',
    greekOrLatin: 'is (m.) · ea (f.) · id (n.) — o / şu',
    simple: 'Latincede ayrı 3. şahıs zamiri yoktur; yerine 3 cinsli “is, ea, id” işaret zamiri kullanılır.',
    detail:
      'Tek başına kullanıldığında “o / onu / ona” (3. şahıs zamiri), bir ismin yanında cins-sayı-hâl uyumuyla kullanıldığında ise “o / şu” (işaret sıfatı: ea puella = o kız, in eo libro = o kitapta) anlamı verir. Tekil Gen. eius, Dat. eī her 3 cinste ortaktır!',
    tip: '“eius” (onun) ve “eorum/earum” (onların) sıfat DEĞİL Genetivus zamirdir; yanındaki isimle uyum sağlamaz (amicos eius, in casa eius)!',
    examples: [
      { greek: 'Tu ei libros dabis.', tr: 'Sen ona (Dat. sg.) kitapları vereceksin.' },
      { greek: 'in casa eius', tr: 'onun evinde (eius sabit Gen.!)' },
    ],
  },
  gen_partitivus: {
    id: 'gen_partitivus',
    label: 'Genetivus Obiectivus & Partitivus',
    greekOrLatin: 'mei · tui · nostri/nostrum · vestri/vestrum',
    simple: 'Şahıs zamirlerinin Genetivus hâlleri sahiplik değil, nesne (Obiectivus) veya parça (Partitivus) bildirir.',
    detail:
      'Sahiplik için zamirin Genetivus’u (mei liber) DEĞİL mülkiyet sıfatı (meus liber) kullanılır!\n• Tekilde mei / tui her iki görevde de kullanılır (timor tui = sana duyulan korku).\n• Çoğulda ayrım kesindir: nostrum / vestrum YALNIZCA Genetivus Partitivus (uter nostrum = bizden hangimiz), nostri / vestri ise YALNIZCA Genetivus Obiectivus (metus vestri = size duyulan korku)!',
    tip: 'Akılda tut: -um (nostrum/vestrum) = BÖLÜM/PARÇA (Partitivus); -i (nostri/vestri) = NESNE (Obiectivus)!',
    examples: [
      { greek: 'uter nostrum', tr: 'bizden hangimiz (Gen. Partitivus)' },
      { greek: 'metus vestri', tr: 'size duyulan korku (Gen. Obiectivus)' },
    ],
  },
  i_stem: {
    id: 'i_stem',
    label: '3. Grup -i Gövdeli İsimler',
    greekOrLatin: 'Gen. Pl. -ium · Nötr Abl. Sg. -ī, Pl. -ia',
    simple: '3. çekimde gövdesi -i ile biten isimler çoğul Genetivus’ta -ium (nötr -e/-al/-ar ise ayrıca Abl. Sg. -ī ve Pl. -ia) alır.',
    detail:
      'Ders 11.2’deki 3 kesin tanıma testi:\n1) Hece sayısı artmıyor: Nom. -is/-es = Gen. -is (civis/civis, hostis/hostis, nubes/nubis)\n2) Hece artıyor ama Gen. -is önünde 2+ ünsüz var (urbs/urbis, nox/noctis, mons/montis, arx/arcis)\n3) Nötr -e, -al, -ar ile bitenler (mare/maris, animal/animalis, exemplar).\nİstisna: Aile sözcükleri (pater, mater, frater, senex, iuvenis, canis) hece artmasa da -um alır!',
    tip: 'Çoğul Genetivus -ium görüyorsan -i gövdeli bir 3. grup isimle karşı karşıyasın!',
  },
};
