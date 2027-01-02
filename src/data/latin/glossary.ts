import type { GlossaryTerm } from '../types';

export const LATIN_GLOSSARY: Record<string, GlossaryTerm> = {
  casus: {
    id: 'casus',
    label: 'Casus (İsim Hâlleri)',
    greekOrLatin: 'Nom · Voc · Gen · Dat · Acc · Abl',
    simple: 'Latincede kelimenin cümledeki görevini sonuna gelen 6 hâl eki belirler.',
    detail:
      'Latincede sözcük dizilişi Türkçe gibi oldukça esnektir; çünkü kimin özne, kimin nesne olduğunu sıralama değil kelimenin sonundaki Casus (hâl) eki söyler. Eski Yunancadan farklı olarak Latincede 6. hâl olan Ablativus vardır.',
    tip: 'Bir cümleyi çözerken daima önce fiili (yüklemi), sonra Nominativus özneyi, ardından Accusativus nesneyi bul!',
    examples: [
      { greek: 'Puella rosam dat.', tr: 'Kız (nom.) gülü (acc.) veriyor.' },
      { greek: 'Poetae fabulam laudamus.', tr: 'Şairin (gen.) hikâyesini (acc.) övüyoruz.' },
    ],
  },
  nominativus: {
    id: 'nominativus',
    label: 'Nominativus (Yalın / Özne Hâli)',
    greekOrLatin: 'Kim? Ne?',
    simple: 'Cümlenin öznesi veya “esse” (olmak) fiilinin yüklem ismi bu hâlde olur.',
    detail:
      'Bir sözlükte isimlerin verdiği ilk biçim her zaman Tekil Nominativus’tur. “esse” (sum, est, sunt) fiili iki tarafını da Nominativus yapar: Vergilius est poeta.',
    tip: 'Özne çoğulsa fiil de mutlaka çoğul olur (puellae amant).',
    examples: [{ greek: 'Agricola terram amat.', tr: 'Çiftçi toprağı sever.' }],
  },
  genetivus: {
    id: 'genetivus',
    label: 'Genetivus (İyelik / Tamlayan Hâli)',
    greekOrLatin: 'Kimin? Neyin? (-in)',
    simple: 'Sahiplik kurar ve ismin HANGİ çekim grubuna ait olduğunu belirler!',
    detail:
      'Latincede bir ismin grubunu asla Nominativus değil, sözlükte verilen Tekil Genetivus eki belirler: 1. Grup -ae, 2. Grup -ī, 3. Grup -is, 4. Grup -ūs, 5. Grup -ēī.',
    tip: 'İsim tamlamasında tamlayan (genetivus) sabit kalır; sadece tamlanan cümlenin istediği hâle girer!',
    examples: [
      { greek: 'forma puellae', tr: 'kızın güzelliği' },
      { greek: 'gloria belli', tr: 'savaşın şöhreti' },
    ],
  },
  dativus: {
    id: 'dativus',
    label: 'Dativus (Yönelme / Dolaylı Tümleç)',
    greekOrLatin: 'Kime? Neye? (-e, -a)',
    simple: '“Vermek, söylemek, göstermek” gibi eylemlerin yöneldiği kişiyi gösterir.',
    detail:
      'Türkçedeki “-e, -a, için” anlamını verir. 1. çekimde tekil -ae, 2. çekimde -ō, 3. çekimde -ī; çoğulda 1–2. çekim -īs, 3. çekim -ibus alır.',
    tip: '1. grupta “puellae” hem Gen. Sg. hem Dat. Sg. hem Nom. Pl. olabilir — bağlamdan ve fiilin sayısından ayırt et!',
    examples: [{ greek: 'Poeta puellae rosas dat.', tr: 'Şair kıza (dat.) güller (acc.) verir.' }],
  },
  accusativus: {
    id: 'accusativus',
    label: 'Accusativus (Belirtme / Nesne Hâli)',
    greekOrLatin: 'Kimi? Neyi? (-i)',
    simple: 'Geçişli fiilin doğrudan etkilediği belirtili nesne ve bazı edatların (ad, propter, apud) istediği hâldir.',
    detail:
      'Tekilde neredeyse tüm eril/dişil çekimlerde -m harfiyle biter (-am, -um, -em)! Nötr (cinssiz) isimlerde ise Nominativus ile Accusativus DAİMA aynıdır (çoğulda hep -a!).',
    tip: '“in + acc.” hareket/içine doğru yönelme, “in + abl.” sabit yer bildirir.',
    examples: [{ greek: 'Poeta puellam amat.', tr: 'Şair kızı (acc.) seviyor.' }],
  },
  ablativus: {
    id: 'ablativus',
    label: 'Ablativus (Ayrılma / Araç / Yer Hâli)',
    greekOrLatin: '-den · ile · -de',
    simple: 'Latinceye özgü 6. hâldir: araç/vasıta, birlikte olma, yer ve sebep bildirir.',
    detail:
      'Tek başına kullanıldığında çoğu zaman “ile / vasıtasıyla” (Ablativus Instrumenti: saevis catenis = vahşi zincirlerle) anlamı verir. Edatlarla: in (içinde), de (hakkında/-den aşağı), sine (-siz), cum (ile), a/ab (-den), e/ex (-den dışarı).',
    tip: '1. grupta Abl. Sg. uzun -ā (puellā), Nom. Sg. kısa -a’dır!',
    examples: [
      { greek: 'sine philosophia', tr: 'felsefe olmadan' },
      { greek: 'in umbra', tr: 'gölgede' },
    ],
  },
  vocativus: {
    id: 'vocativus',
    label: 'Vocativus (Seslenme Hâli)',
    greekOrLatin: 'Ey ...!',
    simple: 'Birine doğrudan hitap ederken kullanılır.',
    detail:
      'Hemen her grupta Nominativus ile aynıdır; tek büyük istisna 2. Grup -us isimleridir: -us → -e olur (amicus → amice!, stultus → stulte!), -ius isimleri ve meus ise -i olur (filius → fili!, Cornelius → Corneli!, meus → mi!).',
    tip: '“O mi fili!” (Ey oğlum!) ve “Corneli, mi amice!” klasik sınav örnekleridir.',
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
    greekOrLatin: '1. -āre · 2. -ēre · 3. -ere · 4. -īre · -io',
    simple: 'Latince fiiller şimdiki zaman mastarının (-re öncesi) seslisine göre 4 ana grup + -io’lu karma gruba ayrılır.',
    detail:
      'Sözlükte fiiller 4 temel biçimle verilir: 1. tekil Praesens (amo), Mastar (amāre), 1. tekil Perfectum (amāvi), Supinum (amātum). Şimdiki zaman gövdesi mastardan -re atılarak bulunur!',
    tip: '2. grup (-ēre, uzun e, 1. tekil -eo) ile 3. grubu (-ere, kısa e, 1. tekil -o) karıştırma!',
  },
  appositio: {
    id: 'appositio',
    label: 'Appositio (Açıklayıcı / Ara İsim)',
    greekOrLatin: 'Leonidas, rex Lacedaemoniorum',
    simple: 'Bir ismi açıklamak için hemen yanına konan ikinci isim, açıkladığı isimle AYNI HÂLDE olur.',
    detail:
      'Cümlede virgüller arasında gelen tanıtıcı unvan veya isim (ör. “Iuppiter Epimetheo bellam feminam, Pandoram, dat” veya “Cornelio, viro magno”), açıkladığı kelime Accusativus ise Accusativus, Dativus ise Dativus olur!',
    tip: 'Virgül içindeki ismin hâline bakarak hangi kelimeyi açıkladığını anında yakalarsın.',
    examples: [
      { greek: 'Sextus Lucretiam, uxorem Collatini, rapuit.', tr: 'Sextus, Collatinus’un eşi Lucretia’yı kaçırdı.' },
    ],
  },
  unus_nauta: {
    id: 'unus_nauta',
    label: 'Zamir Değerli 9 Düzensiz Sıfat (UNUS NAUTA)',
    greekOrLatin: 'Gen. Sg. -īus · Dat. Sg. -ī',
    simple: 'ūnus, nūllus, ūllus, sōlus, neuter, alius, uter, tōtus, alter sıfatları tekil Gen. ve Dat.’ta özel ek alır.',
    detail:
      'Bu 9 sıfat diğer tüm hâllerde normal 1.–2. grup sıfatlar gibi çekilir; ancak her üç cinste (m./f./n.) Tekil Genetivus -īus ve Tekil Dativus -ī ile biter! (alius’un nötr yalını da aliud olur.)',
    tip: 'Baş harflerinden akılda tut: U-N-U-S N-A-U-T-A (ūnus, nūllus, ūllus, sōlus, neuter, alius, uter, tōtus, alter)!',
  },
  imperfectum: {
    id: 'imperfectum',
    label: 'Imperfectum (Şimdiki Zamanın Hikâyesi)',
    greekOrLatin: '-bā- (-bam, -bas, -bat, -bamus, -batis, -bant)',
    simple: 'Geçmişte süregelen veya alışkanlık olan eylemleri bildirir: “-yordu, -ardı”.',
    detail:
      '1. grup -āba-, 2. grup -ēba-, 3. grup -ēba-, 4. grup ve -io’lu fiiller -iēba- alır! 1. tekil şahıs eki -o değil -m olur (amabam, monebam, legebam, audiebam).',
    tip: 'Fiilin ortasında “-ba-” görüyorsan %100 Imperfectum’dur!',
  },
  futurum: {
    id: 'futurum',
    label: 'Futurum I (Gelecek Zaman)',
    greekOrLatin: '1–2. Grup: -bo/-bi- · 3–4./-io Grup: -am/-e-',
    simple: '“Gelecekte yapacak (-ecek/-acak)” anlamı verir; ama 1–2. grupla 3–4. grubun ekleri FARKLIDIR!',
    detail:
      'Altın kural: “1 ve 2’de BO-BI-BU, 3 ve 4’te A ve E!” — 1–2. grup: amābo, amābis, amābit, amābimus, amābitis, amābunt. 3. grup: legam, leges, leget, legemus, legetis, legent. 4./-io: audiam, audies, audiet...',
    tip: '3. ve 4. grupta -bo/-bi- ASLA olmaz; 1. tekil -am, diğer tüm şahıslar -e- alır!',
  },
  imperativus: {
    id: 'imperativus',
    label: 'Imperativus (Emir Kipi)',
    greekOrLatin: 'Tekil: Gövde · Çoğul: +te',
    simple: 'Tekilde mastardan -re atılır; çoğulda -te eklenir (3. grupta -ite)!',
    detail:
      '1. grup: ama / amāte; 2. grup: mone / monēte; 3. grup: lege / legite; 4. grup: audi / audīte. Dört ünlünün tekil emrinde sondaki -e düşer: dic (söyle!), duc (götür!), fac (yap!), fer (taşı!).',
    tip: '“dic, duc, fac, fer” dörtlüsü her Latince sınavının klasiğidir!',
  },
  gen_partitivus: {
    id: 'gen_partitivus',
    label: 'Genetivus Obiectivus & Partitivus',
    greekOrLatin: 'mei · tui · nostri/nostrum · vestri/vestrum',
    simple: 'Şahıs zamirlerinin Genetivus hâlleri sahiplik değil, nesne veya parça bildirir.',
    detail:
      'Sahiplik için zamirin Genetivus’u (mei liber) DEĞİL mülkiyet sıfatı (meus liber) kullanılır! mei/tui/nostri/vestri “sana duyulan korku” (timor tui = Gen. Obiectivus), nostrum/vestrum ise “bizden biri / bir parça” (pars nostrum = Gen. Partitivus) bildirir.',
    tip: '“Benim kitabım” = liber meus (asla liber mei değil!).',
  },
  i_stem: {
    id: 'i_stem',
    label: '3. Grup -i Gövdeli İsimler',
    greekOrLatin: 'Gen. Pl. -ium · Nötr Nom./Acc. Pl. -ia',
    simple: '3. çekimde bazı isimlerin gövdesi ünsüz değil -i ile biter ve çoğulda fazladan -i- alır.',
    detail:
      'Üç tanıma testi: (1) Nom. Sg. -is/-es olup Gen. Sg. ile eşit heceli olanlar (civis/civis, nubes/nubis), (2) Nom. -s/-x olup gövdesi çift ünsüzle bitenler (urbs/urbis, ars/artis), (3) Nötr -e, -al, -ar ile bitenler (mare, animal, exemplar — bunların Abl. Sg.’si de -ī olur!).',
    tip: 'Çoğul Genetivus -ium görüyorsan -i gövdeli bir 3. grup isimle karşı karşıyasın!',
  },
};
