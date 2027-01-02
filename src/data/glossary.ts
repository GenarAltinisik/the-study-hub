import type { GlossaryTerm } from './types';

export const GLOSSARY: Record<string, GlossaryTerm> = {
  accentus: {
    id: 'accentus',
    label: 'Accentus (Tonlama)',
    greekOrLatin: 'τόνος / accentus',
    simple: 'Kelimenin hangi hecesinde ses perdesinin yükselip alçalacağını gösteren işaret.',
    detail:
      'Eski Yunancada vurgu şiddet değil müzikal bir ton değişikliğidir. Üç işareti vardır: acutus (´), gravis (`) ve circumflexus (῀). Yalnızca ünlü harflerin üzerine konur ve bir kelimenin en fazla son 3 hecesinde bulunabilir.',
    tip: 'Aynı yazılan kelimeleri sadece tonlama ayırır: θερμός (sıcak) vs θέρμος (bakla).',
    examples: [
      { greek: 'εἶμι vs εἰμί', tr: 'gideceğim vs varım' },
      { greek: 'ἐν vs ἕν', tr: 'içinde vs bir (sayı)' },
    ],
  },
  acutus: {
    id: 'acutus',
    label: 'Accentus Acutus (´)',
    greekOrLatin: 'ὀξεῖα (´)',
    simple: 'Yüksek ton işareti. Kısa veya uzun ünlü üzerinde, en fazla sondan 3. hecede olabilir.',
    detail:
      'Sesin yükseldiğini gösterir. Sondan 3. hecede kalabilmesi için son hecenin KISA olması şarttır. Son hece çekimde uzarsa, acutus mecburen bir hece sağa (sondan 2. heceye) kayar.',
    tip: 'Son hece uzayınca acutus sağa kaçar!',
    examples: [
      { greek: 'ἄν-θρω-πος → ἀν-θρώ-που', tr: 'insan → insanın (-ου uzun olduğu için kaydı)' },
    ],
  },
  gravis: {
    id: 'gravis',
    label: 'Accentus Gravis (`)',
    greekOrLatin: 'βαρεῖα (`)',
    simple: 'Alçak ton. Yalnızca son hecedeki acutus’un, arkadan başka kelime gelince yumuşamış hâlidir.',
    detail:
      'Ayrı bir vurgu çeşidi gibi düşünme: Son hecesi acutus (´) ile biten bir kelimeden hemen sonra (arada noktalama yoksa) başka bir kelime gelirse, acutus sola yatıp gravis (`) olur. Nokta/virgülden veya enklitikten önce asla gravis olmaz.',
    tip: 'Tek başına ποταμός, ama cümle içinde ποταμὸς καλός.',
    examples: [
      { greek: 'ποταμός → ποταμὸς καλός', tr: 'ırmak → güzel ırmak' },
      { greek: 'ἀλλά → ἀλλὰ καλός', tr: 'ama → ama güzel' },
    ],
  },
  circumflexus: {
    id: 'circumflexus',
    label: 'Accentus Circumflexus (῀)',
    greekOrLatin: 'περισπωμένη (῀)',
    simple: 'Yükselip alçalan ton. Sadece UZUN ünlü üzerinde ve en fazla sondan 2. hecede bulunur.',
    detail:
      'İki kısa ünlü süresi istediği için yalnızca uzun ünlülerde (η, ω, ᾱ, ῑ, ῡ veya diftong) olabilir. Sondan 2. hecede durabilmesi için son hecenin KISA olması gerekir; son hece uzarsa yer değiştirmeden acutus’a dönüşür.',
    tip: 'Son hece uzarsa ῀ → ´ olur (yerinden kıpırdamaz!).',
    examples: [
      { greek: 'Κῦ-ρος → Κύ-ρου', tr: 'Kyros → Kyros’un' },
      { greek: 'δῆ-μος → δή-μου', tr: 'halk → halkın' },
    ],
  },
  spiritus: {
    id: 'spiritus',
    label: 'Spiritus (Nefes İşareti)',
    greekOrLatin: '῾ (asper) · ᾿ (lenis)',
    simple: 'Ünlüyle veya ρ (rho) ile başlayan her kelimenin başında bulunan nefes işareti.',
    detail:
      'İki çeşidi vardır: Spiritus asper (῾ — sağa açık, "h" sesi verir: Ὅμηρος → Homēros) ve Spiritus lenis (᾿ — sola açık, sessizdir: ἄνθρωπος → anthrōpos). Gerçek diftonglarda ikinci ünlünün üzerine konur (Αἴγυπτος).',
    tip: 'Harf çevirisinde (transliterasyon) spiritus asper varsa başına mutlaka "h" koy!',
    examples: [
      { greek: 'ὕπνος (῾)', tr: 'hypnos (uyku · h okunur)' },
      { greek: 'οἶκος (᾿)', tr: 'oikos (ev · h yok)' },
    ],
  },
  diftong: {
    id: 'diftong',
    label: 'Gerçek & Sahte Diftong',
    greekOrLatin: 'δίφθογγος',
    simple: 'Tek hece gibi okunan iki ünlü birleşimi.',
    detail:
      'Gerçek diftonglar: αι, ει, οι, αυ, ευ, ου, υι, ηυ. Bunlarda spiritus ve accentus 2. harfe konur (οἶκος). Sahte diftonglar ise uzun ünlü + altta küçük iota (ᾳ, ῃ, ῳ — iota subscriptum) ile yazılır; okunurken iota söylenmez, harf çevirisinde āi, ēi, ōi diye yazılır.',
    tip: 'Kelime sonundaki -αι ve -οι, vurgu hesabında KISA sayılır (οἱ ἄνθρωποι, αἱ χῶραι)!',
    examples: [
      { greek: 'οἶκος (gerçek)', tr: 'oikos (işaret 2. ünlüde)' },
      { greek: 'ποταμῷ (sahte)', tr: 'potamōi (altta iota subscriptum)' },
    ],
  },
  contractio: {
    id: 'contractio',
    label: 'Contractio (Ünlü Kaynaşması)',
    greekOrLatin: 'συναίρεσις / contractio',
    simple: 'Yan yana gelen iki ünlünün birleşip tek bir uzun ünlü/diftong oluşturması.',
    detail:
      'Attike Yunancası iki ünlünün peş peşe gelmesini (hiatus) sevmez, onları kaynaştırır. Özellikle -έω fiillerinde çok karşımıza çıkar: ε+ε → ει, ε+ο → ου, ε+ω → ω. İlk ünlüde acutus varsa sonuç circumflexus (῀) alır!',
    tip: 'Sözlükte ποιέω yazar ama metinde hep ποιῶ / ποιεῖ / ποιοῦσι görürsün!',
    examples: [
      { greek: 'ποιέ-ω → ποιῶ', tr: 'yapıyorum' },
      { greek: 'πονέ-ει → πονεῖ', tr: 'çalışıyor' },
      { greek: 'πληρό-ουσι → πληροῦσι', tr: 'dolduruyorlar' },
    ],
  },
  enklitik: {
    id: 'enklitik',
    label: 'Enklitik Sözcükler',
    greekOrLatin: 'ἐγκλιτικά (arkaya yaslanan)',
    simple: 'Kendi vurgusunu atıp bir önceki kelimeye yaslanan küçük kelimeler (ἐστί, εἰσί, φησί, τέ, μοι, σοι).',
    detail:
      'Türkçedeki vurgusuz "de/da" gibi düşün. Bir önceki kelimenin vurgusu çok gerideyse (sondan 3. hecede acutus veya sondan 2. hecede circumflexus), önceki kelime son hecesine EK BİR ACUTUS alır: ἄνθρωπός ἐστι, δοῦλοί εἰσι!',
    tip: 'Cümlede çift vurgulu bir kelime görürsen (ἄνθρωπός) hemen ardından bir enklitik geliyor demektir!',
    examples: [
      { greek: 'ἄνθρωπός ἐστι', tr: 'bir insandır (çift vurgu!)' },
      { greek: 'καλός ἐστι', tr: 'güzeldir (gravis olmaz!)' },
    ],
  },
  proklitik: {
    id: 'proklitik',
    label: 'Aton / Proklitik Sözcükler',
    greekOrLatin: 'ἄτονα / προκλιτικά (öne yaslanan)',
    simple: 'Hiç vurgu işareti almayan, sonraki kelimeye yaslanan tam 10 küçük kelime.',
    detail:
      'Bunlar 4 artikel (ὁ, ἡ, οἱ, αἱ), 3 edat (ἐν, εἰς, ἐκ/ἐξ), 2 bağlaç (εἰ, ὡς) ve 1 olumsuzluk (οὐ/οὐκ/οὐχ). Normalde accentsuz yazılırlar; yalnızca arkalarından enklitik gelirse (οὔ φημι) acutus alırlar. İstisna: οὐκ ἔστιν!',
    tip: 'ὁ, ἡ, οἱ, αἱ · ἐν, εἰς, ἐκ · εἰ, ὡς · οὐ — sadece bu 10 kelime tonsuzdur.',
    examples: [
      { greek: 'ἐν τῷ ἀγρῷ', tr: 'tarlada (ἐν tonsuz)' },
      { greek: 'οὐκ ἔστιν', tr: 'değildir / yoktur (istisna: ἔστιν başa çeker)' },
    ],
  },
  elisio: {
    id: 'elisio',
    label: 'Elisio (Ünlü Düşmesi)',
    greekOrLatin: 'ἔκθλιψις / elisio',
    simple: 'Kısa ünlüyle biten kelimenin, ünlüyle başlayan kelimeden önce son ünlüsünü düşürüp kesme (’) alması.',
    detail:
      'Türkçedeki "n’oldu?" veya "ne + için → niçin" gibidir. ἀλλά + ἐγώ → ἀλλ’ ἐγώ, δέ + οὖν → δ’ οὖν, μετά + αὐτούς → μετ’ αὐτούς olur. Sonraki kelime sert nefesli (῾) ise τ→θ, π→φ değişimi yaşanır (ὑπ’ → ὑφ’, μετ’ → μεθ’).',
    tip: 'Metinde ἀλλ’, δ’, ἆρ’, δι’ görünce kesmenin yerinde düşmüş bir kısa ünlü olduğunu hatırla.',
    examples: [
      { greek: 'ἀλλὰ ἀεί → ἀλλ’ ἀεί', tr: 'ama daima' },
      { greek: 'διὰ ὀλίγου → δι’ ὀλίγου', tr: 'kısa süre sonra' },
    ],
  },
  postpositivum: {
    id: 'postpositivum',
    label: 'Postpositivum (2. Sıra Kelimesi)',
    greekOrLatin: 'γάρ · δέ · μέν · οὖν · τέ',
    simple: 'Cümlede ASLA ilk kelime olamayan, hep 2. (bazen 3.) sırada gelen bağlaç/zarflar.',
    detail:
      'Türkçede "Çünkü tarla küçüktür" derken "çünkü" başa gelir. Ama Yunancada γάρ, δέ, μέν, οὖν başa gelemez; 2. sıraya geçer: "μικρὸς γάρ ἐστιν ὁ ἀγρός". Çevirirken bunları Türkçede cümlenin başına alıp çevirirsin!',
    tip: 'Çeviri altın kuralı: 2. sıradaki γάρ / δέ / οὖν’u önce cümlenin başına çekip oku!',
    examples: [
      { greek: 'ὁ δὲ δοῦλος καθεύδει', tr: 'Köle ise uyuyor / Ama köle uyuyor' },
      { greek: 'μέγας γάρ ἐστιν', tr: 'Çünkü (o) büyüktür' },
    ],
  },
  articulus: {
    id: 'articulus',
    label: 'Articulus (Tanımlık: ὁ, ἡ, τό)',
    greekOrLatin: 'ὁ (eril) · ἡ (dişil) · τό (nötr)',
    simple: 'İsmin hem cinsini (eril/dişil/nötr), hem sayısını (tekil/çoğul) hem de hâlini gösteren küçük rehber kelime.',
    detail:
      'İngilizcedeki "the" gibidir ama çok daha faydalıdır: tek bakışta ismin cümledeki görevini (özne mi, nesne mi, -in mi, -e mi) ele verir! Çoğu zaman Türkçeye "o/bu" diye veya iyelik ekiyle ("onun/benim atım") çevrilir; bazen çevrilmez.',
    tip: 'İsmin sonunu karıştırsan bile başındaki articulus sana hâlini %100 söyler! Örn. τόν görüyorsan o kelime kesinlikle -i hâlinde (nesne).',
    examples: [
      { greek: 'ὁ ἄνθρωπος (nom.)', tr: 'adam (özne)' },
      { greek: 'τὸν ἄνθρωπον (acc.)', tr: 'adamı (nesne)' },
    ],
  },
  nominativus: {
    id: 'nominativus',
    label: 'Nominativus (Subiectum / Özne Hâli)',
    greekOrLatin: 'Subiectum · Kim? / Ne?',
    simple: 'Cümlenin Subiectum’u (öznesi) ve isim cümlesindeki Nomen praedicativum bu hâldedir.',
    detail:
      'Yükleme "Kim?" veya "Ne?" sorusunu sorduğunda aldığın cevap Nominativus olur (Subiectum). Ayrıca "ὁ Δικαιόπολις αὐτουργός ἐστι" gibi Praedicatum nominale yapılarında yüklem ismi/sıfatı (Nomen praedicativum) da Nominativus’tur.',
    tip: 'Articulus işaretleri: ὁ / ἡ / τό (tekil) · οἱ / αἱ / τά (çoğul).',
    examples: [{ greek: 'ὁ Δικαιόπολις πονεῖ', tr: 'Dikaiopolis (Subiectum) çalışıyor' }],
  },
  genitivus: {
    id: 'genitivus',
    label: 'Genitivus (-in / -den Hâli)',
    greekOrLatin: 'Kimin? / Neyin? / Nereden?',
    simple: 'Sahiplik ("tarlanın", "Dikaiopolis’in") ve ἐκ / ἀπό edatlarıyla ayrılma ("tarladan") bildirir.',
    detail:
      'İsim tamlamalarında tamlayan genitivus olur (τοῦ Δικαιοπόλιδος υἱός = Dikaiopolis’in oğlu). Önüne ἐκ veya ἀπό gelirse "dışından / -den" anlamı katar.',
    tip: 'Articulus işaretleri: τοῦ / τῆς / τοῦ (tekil) · τῶν (bütün cinsler çoğul!).',
    examples: [
      { greek: 'ἐκ τοῦ ἀγροῦ', tr: 'tarladan (dışarı)' },
      { greek: 'ὁ τοῦ Δικαιοπόλιδος υἱός', tr: 'Dikaiopolis’in oğlu' },
    ],
  },
  dativus: {
    id: 'dativus',
    label: 'Dativus (Obiectum ind. / Dat. locativus)',
    greekOrLatin: 'Kime? / Nerede? / Ne ile?',
    simple: 'Dolaylı tümleç (Obiectum indirectum: "sana"), ἐν/πρός/ὑπό ile sabit yer (Dativus locativus) veya zaman (Dativus temporis) bildirir.',
    detail:
      'Dikkat: Yönelme hareketi ("tarlaya doğru gitmek") Dativus DEĞİL, εἰς/πρός + Accusativus’tur! Dativus "kime söylüyorum/veriyorum" (Obiectum indirectum), sabit yer (ἐν τῷ ἀγρῷ = Dativus locativus) ve birliktelik (ἅμα τῷ παιδί) için kullanılır.',
    tip: 'Altta iota subscriptum (τῷ, τῇ) veya -οις / -αις görüyorsan o kelime Dativus’tur!',
    examples: [
      { greek: 'ἐν τῷ ἀγρῷ', tr: 'tarlada (Dativus locativus)' },
      { greek: 'τῇ ὑστεραίᾳ', tr: 'ertesi gün (Dativus temporis)' },
    ],
  },
  accusativus: {
    id: 'accusativus',
    label: 'Accusativus (Obiectum directum)',
    greekOrLatin: 'Kimi? / Neyi? / Nereye? / Ne kadar süre?',
    simple: 'Geçişli fiilin düz tümleci (Obiectum directum), εἰς/πρός ile yön ve süre (Accusativus temporis) bildirir.',
    detail:
      'Geçişli fiillerin düz tümleci (Obiectum directum) her zaman Accusativus’tur. Ayrıca zaman kelimeleriyle yalın kullanılınca süreyi (πολὺν χρόνον = Accusativus temporis), sıfatın nötr hâliyle kullanılınca zarfı (μέγα = yüksek sesle) ifade eder.',
    tip: 'Articulus işaretleri: τόν / τήν / τό (tekil) · τούς / τάς / τά (çoğul).',
    examples: [
      { greek: 'αἴρει τὸν λίθον', tr: 'taşı (Obiectum directum) kaldırıyor' },
      { greek: 'εἰς τὸν ἀγρόν', tr: 'tarlaya / tarlanın içine (Nereye?)' },
    ],
  },
  vocativus: {
    id: 'vocativus',
    label: 'Vocativus (Seslenme Hâli)',
    greekOrLatin: 'ὦ ...! (Ey ...!)',
    simple: 'Birine doğrudan hitap ederken / seslenirken kullanılan hâl.',
    detail:
      'Articulus’un vocativus’u yoktur; onun yerine ὦ ünlemi gelir (çevirirken her zaman "Ey" demek gerekmez, "Ksanthias!", "Baba!" diye çevirebilirsin). O-gövdeli erillerde son ek -ος → -ε olur (δοῦλος → ὦ δοῦλε).',
    tip: 'ὦ görüyorsan biri birine sesleniyor! (-ος → -ε, -της → -τα: ὦ δέσποτα!).',
    examples: [
      { greek: 'ὦ δοῦλε ἀργέ', tr: 'tembel köle!' },
      { greek: 'ὦ δέσποτα', tr: 'efendim!' },
    ],
  },
  alpha_privativum: {
    id: 'alpha_privativum',
    label: 'Alpha Privativum (ἀ- / ἀν-)',
    greekOrLatin: 'ἀ- (ünlü önünde ἀν-)',
    simple: 'Kelimenin başına gelip anlamını olumsuz yapan önek (Türkçedeki -siz/-sız gibi).',
    detail:
      'Bir kelimenin başına ἀ- (ünlüyle başlıyorsa ἀν-) gelince "olmayan, -sız" anlamı verir. Türkçede ve İngilizcede çok tanıdık kelimeler üretir: a-politik, an-onim, a-teist.',
    tip: 'ἀ- + ἔργον (iş) → ἀργός (işsiz, tembel)! ἀ- + θάνατος (ölüm) → ἀθάνατος (ölümsüz)!',
    examples: [
      { greek: 'ἀργός (< ἀ-εργος)', tr: 'işsiz, tembel' },
      { greek: 'ἀνόητος (< ἀν-οητος)', tr: 'akılsız' },
    ],
  },
  alpha_purum: {
    id: 'alpha_purum',
    label: 'Alpha Purum vs Impurum (1. Çekim)',
    greekOrLatin: 'ε, ι, ρ sonrası α korunur!',
    simple: '1. çekim dişil isimlerde -α harfinin η’ya dönüşüp dönüşmeyeceğini belirleyen basit kural.',
    detail:
      'İsmin sonundaki -α harfinden hemen önce ε, ι veya ρ varsa α tekil çekim boyunca "saf" (purum) kalır: ἡμέρα → ἡμέρας → ἡμέρᾳ. Başka bir harften sonra geliyorsa tekilde η olur (λύπη) veya gen./dat.’ta η’ya döner (θάλαττα → θαλάττης: impurum).',
    tip: 'Sadece 3 harfi ezberle: E - İ - R (ε, ι, ρ)! Bunlardan sonra α bozulmaz!',
    examples: [
      { greek: 'ὑδρίᾱ → τῆς ὑδρίᾱς', tr: 'ι sonrası: α korundu (purum)' },
      { greek: 'θάλαττα → τῆς θαλάττης', tr: 'τ sonrası: η oldu (impurum)' },
    ],
  },
  neutrum_cogul: {
    id: 'neutrum_cogul',
    label: 'Nötr Çoğul Özne İstisnası',
    greekOrLatin: 'τὰ ζῷα τρέχει',
    simple: 'Özne NÖTR ÇOĞUL (τά ... -α) ise, fiil ÇOĞUL DEĞİL, 3. TEKİL çekilir!',
    detail:
      'Eski Yunancanın en ünlü (ve sınavda en sevilen!) kuralı: Nötr çoğul özneler tek bir bütün gibi algılandığı için yüklem fiili tekil olur. Tıpkı Türkçede "Hayvanlar koşuyor" (koşuyorlar değil) dememiz gibi!',
    tip: 'τὰ δένδρα ἐστὶ καλά (Ağaçlar güzeldir) → sıfat çoğul (καλά), ama ἐστί tekil!',
    examples: [
      { greek: 'τὰ ζῷα τρέχει', tr: 'Hayvanlar koşuyor (fiil tekil!)' },
      { greek: 'τὰ ἔργα ἐστὶ πόνοι', tr: 'Bu işler yorgunluktur' },
    ],
  },
  iki_bitimli: {
    id: 'iki_bitimli',
    label: 'İki Bitimli Sıfatlar (-ος, -ον)',
    greekOrLatin: 'ἀργός, -όν · ἄδικος, -ον',
    simple: 'Ayrı dişil (-η/-ᾱ) biçimi olmayan sıfatlar: -ος biçimi hem eril hem dişil için kullanılır.',
    detail:
      'Özellikle bileşik sıfatlar (ἀ- + ἔργον = ἀργός, ἀ- + δίκη = ἄδικος, παρά + νόμος = παράνομος) ayrı bir dişil şekil almaz. Bu yüzden ἡ ἄδικος γυνή ("haksız kadın") derken sıfat -ος ile biter, bu bir hata değildir!',
    tip: 'Kadın özneyi (ἡ γυνή) niteleyen -ος’lu sıfat görünce şaşırma — bileşik sıfattır!',
    examples: [
      { greek: 'ἡ ἄδικος γυνή', tr: 'haksız kadın' },
      { greek: 'ἡ ἀργὸς κόρη', tr: 'tembel kız' },
    ],
  },
  imperativus: {
    id: 'imperativus',
    label: 'Imperativus (Emir Kipi)',
    greekOrLatin: 'σπεῦδε! · σπεύδετε!',
    simple: 'Birine bir şey yapmasını (veya μή ile yapmamasını) söyleyen emir biçimi.',
    detail:
      'Tekil kişiye (sen): -ε (σπεῦδε = acele et!), kaynaşmalıda -ει (πόνει = çalış!), εἰμί’de ἴσθι (ol!). Çoğul kişiye (siz): -ετε (σπεύδετε = acele edin!), kaynaşmalıda -εῖτε (ποιεῖτε = yapın!). Olumsuz emirde ASLA οὐ değil, daima μή kullanılır!',
    tip: 'Olumsuz emir = μή + imperativus! (Μὴ καθεῦδε = Uyuma! · Μὴ ἀργὸς ἴσθι = Tembel olma!)',
    examples: [
      { greek: 'σπεῦδε, ὦ Ξανθίᾱ', tr: 'Acele et, Ksanthias!' },
      { greek: 'μὴ μένετε, ὦ βόες', tr: 'Durmayın, öküzler!' },
    ],
  },
  infinitivus: {
    id: 'infinitivus',
    label: 'Infinitivus (Mastar: -ειν)',
    greekOrLatin: 'παιδεύ-ειν · ποιεῖν · εἶναι',
    simple: 'Fiilin "-mek / -mak" hâli ("yürümek, kaldırmak, olmak").',
    detail:
      'Normal -ω fiillerinde -ειν, -έω kaynaşmalılarda -εῖν, εἰμί fiilinde εἶναι olur. Genellikle ἐθέλω (istiyorum), δυνατόν ἐστι (mümkündür), καιρός ἐστι (zamanıdır), ἐν νῷ ἔχω (niyetliyim) gibi yapılarla kullanılır. Olumsuzluğu μή ile yapılır.',
    tip: 'Cümlede δυνατὸν / ἐθέλω / καιρός görüyorsan yakınında bir -ειν mastarı ara!',
    examples: [
      { greek: 'οὐ δυνατόν ἐστιν αἴρειν', tr: 'kaldırmak mümkün değildir' },
      { greek: 'ἐθέλω θεωρεῖν', tr: 'izlemek istiyorum' },
    ],
  },
  men_de: {
    id: 'men_de',
    label: 'μὲν ... δέ Yapısı',
    greekOrLatin: 'bir yandan ... öte yandan',
    simple: 'İki şeyi, iki kişiyi veya iki durumu karşılaştıran denge kalıbı.',
    detail:
      'Yunanca cümlelerde çok sık görülür. İlk parçaya μέν konur ("kuşkusuz / bir yandan" — Türkçede çoğu zaman hiç çevrilmez!), ikinci parçaya δέ konur ("ise / ama / öte yandan"). Karşıtlık veya sıralama verir.',
    tip: 'İlk yarıda μέν görünce gözün hemen cümlenin ikinci yarısındaki δέ’yi arasın!',
    examples: [
      { greek: 'ὁ μὲν Δικαιόπολις ἐλαύνει, ὁ δὲ δοῦλος φέρει', tr: 'Dikaiopolis sürüyor, köle ise taşıyor.' },
    ],
  },
  sifat_konumu: {
    id: 'sifat_konumu',
    label: 'Sıfatın Yeri (Tamlama mı, Yüklem mi?)',
    greekOrLatin: 'ὁ καλὸς ἀγρός vs καλὸς ὁ ἀγρός',
    simple: 'Sıfat artikel ile ismin ARASINDAYSA tamlama ("güzel tarla"), DIŞINDAYSA tam cümle ("tarla güzeldir")!',
    detail:
      'Eski Yunancada ἐστί ("-dir") çoğu zaman yazılmadan düşer. Bu yüzden sıfatın yeri her şeyi değiştirir:\n• Artikel + SIFAT + İsim (ὁ μικρὸς οἶκος) = "küçük ev" (tamlama)\n• SIFAT + Artikel + İsim (μικρὸς ὁ οἶκος) veya Artikel + İsim + SIFAT (ὁ οἶκος μικρός) = "Ev küçüktür!" (tam cümle!)',
    tip: 'Araya girdi = sıfat tamlaması. Dışarıda kaldı = "-dir"li yüklem!',
    examples: [
      { greek: 'ὁ μικρὸς οἶκος', tr: 'küçük ev (tamlama)' },
      { greek: 'μικρὸς ὁ οἶκος', tr: 'Ev küçüktür (cümle!)' },
    ],
  },
  nu_efelkistikon: {
    id: 'nu_efelkistikon',
    label: 'Hareketli -ν (ἐστί / ἐστίν)',
    greekOrLatin: 'ἐστί(ν) · εἰσί(ν) · φησί(ν) · -ουσι(ν)',
    simple: 'Sonraki kelime ünlüyle başlıyorsa veya cümle sonundaysa fiilin sonuna eklenen kaynaştırma -ν harfi.',
    detail:
      'ἐστί, εἰσί, φησί ve 3. çoğul -ουσι biçimlerinin sonundaki (ν) sabit değildir. Hemen ardından ünlüyle başlayan bir kelime gelirse veya nokta/virgül/noktalı virgül önündeyse -ν yazılır; ünsüzden önce düşer.',
    tip: 'Anlamı hiç değiştirmez! Sadece akıcı okunuş içindir.',
    examples: [
      { greek: 'καλός ἐστιν ὁ ἀγρός', tr: 'ὁ ünlüyle başladığı için ἐστίν' },
      { greek: 'καλός ἐστι δοῦλος', tr: 'δ ünsüz olduğu için ἐστί' },
    ],
  },
  praedicatum_nominale: {
    id: 'praedicatum_nominale',
    label: 'Praedicatum nominale (İsim Yüklemi)',
    greekOrLatin: 'Verbum copulativum + Nomen praedicativum',
    simple: '“εἰμί (olmak)” bağ fiili ile yüklem olan isim/sıfattan oluşan yüklem yapısı.',
    detail:
      'Ders notlarımızda iki tür yüklem ayrılır: Praedicatum verbale (çekimli eylem fiili: πονεῖ, φέρει) ve Praedicatum nominale = Verbum copulativum (εἰμί / ἐστί) + Nomen praedicativum (yüklem ismi/sıfatı: αὐτουργός, μικρός). Nomen praedicativum daima artikelsiz ve Nominativus’tur!',
    tip: 'εἰμί asla Accusativus almaz; iki tarafı da Nominativus (Subiectum + Nomen praedicativum) yapar!',
    examples: [
      { greek: 'ὁ Δικαιόπολις αὐτουργός ἐστιν.', tr: 'Subiectum + Nomen praedicativum + Copula' },
      { greek: 'μακρός ἐστιν ὁ πόνος.', tr: 'Nomen praedicativum (artikelsiz!) + Copula + Subiectum' },
    ],
  },
  obiectum: {
    id: 'obiectum',
    label: 'Obiectum directum & indirectum',
    greekOrLatin: 'Düz Tümleç (Acc.) · Dolaylı Tümleç (Dat.)',
    simple: 'Eylemin doğrudan etkilediği öğe Obiectum directum (Acc.), yöneldiği kişi ise Obiectum indirectum (Dat.) olur.',
    detail:
      'Geçişli fiilin "Kimi / Neyi?" sorusuna verdiği yanıt Obiectum directum (Casus Accusativus: τὸν λίθον) olur. "Kime / Neye?" sorusuna verdiği yanıt ise Obiectum indirectum (Casus Dativus: τῷ δεσπότῃ) olur.',
    tip: 'προσχωρέω (yaklaşmak) gibi bazı fiiller doğrudan Dativus (τῇ κρήνῃ) ister.',
    examples: [
      { greek: 'αἴρει τὸν λίθον', tr: 'taşı (Obiectum directum · Acc.) kaldırıyor' },
      { greek: 'τῇ κρήνῃ προσχωροῦσιν', tr: 'çeşmeye (Obiectum indirectum · Dat.) yaklaşıyorlar' },
    ],
  },
  contractio_alpha: {
    id: 'contractio_alpha',
    label: '-άω Kaynaşmalı Fiiller (α-Contracta)',
    greekOrLatin: 'ὁράω → ὁρῶ · ὁρᾷ · ὁρᾶν',
    simple: 'Gövdesi -α ile biten fiillerde α + e-sesleri ᾱ/ᾷ, α + o-sesleri ise ω olur!',
    detail:
      '5. derste karşımıza çıkan ὁράω (görmek) ve βοάω (bağırmak) fiilleri α-gövdeli kaynaşmalıdır. Tek altın kural:\n• α + o/ω/ου → ω (o sesi her zaman kazanır!): ὁρά-ομεν → ὁρῶμεν, ὁρά-ουσι → ὁρῶσι\n• α + ε/ει → ᾱ / ᾷ (ι varsa alta iner!): ὁρά-ει → ὁρᾷ, ὁρά-ετε → ὁρᾶτε, ὁρά-ειν → ὁρᾶν!',
    tip: 'Mastar ὁρᾶν’da iota alta İNMEZ (çünkü mastar -εν’den gelir), ama 3. tekil ὁρᾷ’da iota ALTA İNER!',
    examples: [
      { greek: 'ὁρά-ει → ὁρᾷ', tr: 'görüyor (3. tekil · altta iota!)' },
      { greek: 'ὁρά-ειν → ὁρᾶν', tr: 'görmek (Infinitivus · iota yok!)' },
      { greek: 'βοά-ομεν → βοῶμεν', tr: 'bağırıyoruz (α+ο→ω)' },
    ],
  },
  autos: {
    id: 'autos',
    label: 'αὐτός, αὐτή, αὐτό (3 Farklı Anlam!)',
    greekOrLatin: 'bizzat · onu · aynı',
    simple: 'Cümledeki yeri ve hâline göre 3 tamamen farklı anlam taşıyan sınav favorisi zamir/sıfat!',
    detail:
      '1) Yalın/vurgulu veya artikel DIŞINDA (οἱ ἄνδρες αὐτοί): "bizzat kendisi / kendileri" (vurgulayıcı)\n2) Nominativus DIŞI hâllerde tek başına (αὐτόν, αὐτήν, αὐτοῦ, αὐτῷ): 3. şahıs zamiri "onu, ona, onun"\n3) ARTİKEL + αὐτός + İSİM (ὁ αὐτὸς ἀνήρ): "AYNI adam"!',
    tip: 'Hemen bak: Artikelin hemen arkasındaysa = AYNI. Tek başına Acc./Dat./Gen. ise = ONU/ONA/ONUN. Özne yanındaysa = BİZZAT!',
    examples: [
      { greek: 'οἱ ἄνδρες αὐτοὶ ἐθέλουσιν', tr: 'adamların BİZZAT KENDİLERİ istiyor' },
      { greek: 'ὁρᾷ αὐτόν', tr: 'ONU görüyor (3. şahıs zamiri)' },
      { greek: 'ὁ αὐτὸς ἀνήρ', tr: 'AYNI adam (artikelin içinde!)' },
    ],
  },
  participium: {
    id: 'participium',
    label: 'Participium (Ortaç / Fiil-Sıfat)',
    greekOrLatin: 'τρέχων · τρέχοντα (koşan)',
    simple: 'Hem fiil gibi anlam/nesne taşır hem sıfat gibi isme cins, sayı ve hâl bakımından uyar.',
    detail:
      '5α metnindeki "λαγὼν ὁρᾷ ἐν τῷ ἀγρῷ τρέχοντα" cümlesinde τρέχοντα ("koşan"), λαγών (Acc. Sg. m.) nesnesini niteleyen şimdiki zaman etken ortacıdır (Participium praesentis). "Tarlada koşan bir tavşan görüyor" diye çevrilir.',
    tip: 'Gövde + -ων (Nom. m.) / -οντα (Acc. m.) gördüğünde "-en / -an" diye çevir!',
    examples: [
      { greek: 'λαγὼν τρέχοντα ὁρᾷ', tr: 'koşan (Acc. m.) bir tavşan görüyor' },
    ],
  },
  linear_b: {
    id: 'linear_b',
    label: 'Linear A & Linear B (İlk Yunan Yazısı)',
    greekOrLatin: 'Miken Tabletleri · Ventris & Chadwick (1952)',
    simple: 'Giritlilerin çözülmemiş yazısı Linear A (Yunanca değil); Mikenlerin uyarladığı hece yazısı Linear B ise Yunan dilinin en eski yazılı biçimidir!',
    detail:
      'Mikenler (Akhalar / Mykēnaioi), Girit Linear A yazısını uyarlayarak yaklaşık 90 hece/ünlü işaretinden oluşan Linear B’yi kurdular (Knossos, Pylos, Mykēnai tabletleri). İngiliz mimar Michael G. Ventris ve Eski Yunan lehçeleri uzmanı John Chadwick 1952’de çözüp Yunanca olduğunu saptadı. Miken uygarlığı M.Ö. ~1200’de çökünce Linear B de yok oldu.',
    tip: 'Sınav ayrımı: Linear A = Girit (çözülmedi, Yunanca değil) · Linear B = Miken (1952’de çözüldü, Homeros’a yakın çok eski Yunanca!).',
  },
  lehceler: {
    id: 'lehceler',
    label: 'Eski Yunan Lehçeleri (Aiol · Dor · İon · Attika · Koinē)',
    greekOrLatin: 'M.Ö. 700’ler → Attika → Koinē',
    simple: 'Yunanlar M.Ö. 700’lerde üç ana kavme/lehçeye ayrılıyordu: Aioller, Dorlar ve İonlar; klasik öğretim Atina’nın Attika lehçesiyle başlar.',
    detail:
      '• Aiol: Aiolis (Manisa), Lesbos, Boiotia, Thessalia.\n• Dor: Doris, Güney/Doğu Peloponnesos, Girit, Karia, Güney İtalya, Sicilya.\n• İon: Eski İon (Homeros), Yeni İon (M.Ö. 5. yy, Herodotos) ve Attika (M.Ö. 500–300, Sophokles, Thukydides, Platon).\n• Arkadia–Kıbrıs: Edebî eser yoktur.\n• Koinē (Ortak Lehçe): Büyük İskender fetihleri + M.Ö. 285’te II. Ptolemaios & İskenderiye sonrası doğdu; ardından Bizans lehçesi ve Romaikē (Rumca) geldi.',
    tip: 'Aiol ve Dor lehçeleri birbirine İon lehçesinden daha yakındır; Attika ise İon’dan doğmuştur!',
  },
  phoinikeia: {
    id: 'phoinikeia',
    label: 'Phoinikeia Grammata (Fenike Harfleri)',
    greekOrLatin: 'Herodotos 5.58.2 · M.Ö. 8. yy',
    simple: 'Yunanların M.Ö. 8. yüzyılda Fenikelilerden alıp sesli harfleri icat ederek ekledikleri yeni alfabe.',
    detail:
      'Herodotos (5.58.2) Yunanların alfabeyi Fenikelilerden alıp kendi dillerine uyarladıklarını ve buna "Fenike harfleri" (phoinikeia grammata) dediklerini aktarır. Fenike alfabesi 22 harften oluşuyordu ve hepsi ünsüzdü; Hellenler kendi ihtiyaçlarına göre sesli harfleri (vocalis) icat edip eklediler.',
    tip: 'Fenike = 22 ünsüz → Klasik Yunan = 24 harf (17 ünsüz consonans + 7 ünlü vocalis)!',
  },
  digamma: {
    id: 'digamma',
    label: 'Kaybolan 4 Eski Harf (28 → 24 Harf)',
    greekOrLatin: 'Ϝ digamma · Ϙ koppa · Ϡ sampi · j/y jod',
    simple: 'Daha eski Yunan alfabesi 28 harfliydi; Klasik Devir’de 4 harf yazıdan düşüp rakam işareti olarak kaldı.',
    detail:
      'Alfabe.pdf Dipnot 2’deki sınav bilgisi: Klasik 24 harften önce 4 harf daha vardı:\n• Ϝ (digamma): rakam işareti olarak Ϛ (stigma) biçiminde korundu.\n• Ϙ (koppa) ve Ϡ (sampi): yalnızca rakam işareti olarak kaldı.\n• j / y (jod / yod): erkenden kayboldu ama bazı kelimelerde eski varlığını hissettirir.',
    tip: 'Sınav sorusu: “Klasik alfabede 24 harf vardır, eskiden kaçtı ve düşenler hangileridir?” → 28 harf (digamma, koppa, sampi, jod)!',
  },
  polis_asty: {
    id: 'polis_asty',
    label: 'Polis (πόλις) vs Asty (ἄστυ)',
    greekOrLatin: 'πόλις = ἀκρόπολις + ἄστυ + χώρα',
    simple: 'Polis tüm bağımsız kent devletini ve yurttaş topluluğunu; Asty ise surların içindeki maddi kent merkezini ifade eder.',
    detail:
      'Polis toprak bütünlüğü olan, ekonomik olarak kendine yeten, içte/dışta bağımsız politik, askerî ve dinsel birliktir (elçilik kurumu: proksenia). Mekânsal olarak 3 parçayı kapsar: ἀκρόπολις (en tepedeki dinsel/korunaklı merkez) + ἄστυ (surlu kent merkezi) + χώρα (sur dışı kırsal tarım alanı). ἄστυ ile πόλις birlikte kullanılırsa ἄστυ maddi/binalı kenti, πόλις ise yurttaş topluluğunu gösterir (Romalıların urbs kullanımı gibi).',
    tip: 'M.Ö. 5. yüzyılda nüfusu 300.000’i aşan yalnızca iki polis vardı: Atina ve Sparta!',
  },
  agora_khora: {
    id: 'agora_khora',
    label: 'Akropolis · Agora · Tholos · Khora',
    greekOrLatin: 'ἀκρόπολις · ἀγορά · θόλος · χώρα',
    simple: 'Polis’in dört temel mekânsal kurumu: tepe tapınağı, kent meydanı, meclis binası ve kırsal tarlalar.',
    detail:
      '• ἀκρόπολις (ἄκρος + πόλις): Surlarla çevrili tepe, dinsel yaşam merkezi ve savaşta son sığınak.\n• ἀγορά (agora): Asty içindeki "kent meydanı / çarşı" — yurttaş buluşması, ticaret, politik konuşma, kamu gösterileri ve dükkânlar.\n• θόλος (tholos): Prytaneis’in çalışmalarını yürüttüğü yuvarlak kamu binası.\n• χώρα (khōra): Surların dışındaki, içinde ἀγρός’ların (tarlaların) bulunduğu kırsal alan — sur içi kadar önemlidir!',
    tip: 'Agora = asty’nin kalbi; khōra = sur dışı tarım alanı (ἀγρός’lar).',
  },
  panhellenizm: {
    id: 'panhellenizm',
    label: 'Panhellenizm (5 Birleştirici Unsur)',
    greekOrLatin: 'Panhellēnes · Hellēnes ↔ barbaroi',
    simple: 'Bağımsız polis’leri tek devlet olmadan "Hellen" ortak kimliğinde birleştiren 5 temel kültürel bağ.',
    detail:
      'M.Ö. 8. yüzyıldan itibaren Yunanlar kendilerine Hellēnes, Yunanca konuşmayanlara barbaroi ("bar bar") dedi. Polis’leri birleştiren 5 temel Panhellenik unsur:\n1) Ortak dil ve yazı\n2) Olympia Zeus’u onuruna oyunlar (agōn’lar)\n3) Delphoi kehanet merkezi\n4) Mystērion’lar (gizem kültleri)\n5) Homeros şiirleri (Ilias & Odysseia) ile tanrılar ve kahramanlar.\nAralarında savaş olsa bile Panhellenik festivallerde "kutsal ateşkes" ilan edilirdi!',
    tip: 'Diğer epikler yerel kalırken Ilias ve Odysseia Panhelleniktir; Solon veya Peisistratos’un Ilias’a Atina eklemeleri yaptığı aktarılır.',
  },
  eu_zen: {
    id: 'eu_zen',
    label: 'Eu Zēn (İyi Bir Yaşam · Aristoteles)',
    greekOrLatin: 'Arist. Pol. 1252b.30; 1280a.31–32',
    simple: 'Aristoteles’e göre polis yalnızca biyolojik yaşam için değil, "iyi bir yaşam" (eu zēn) uğruna vardır.',
    detail:
      'Yunan polis’lerinin Panhellenik bağlara rağmen tek bir devlette birleşmek istememesinin temel nedeni polis anlayışıydı: Polis, yurttaşların kendilerini geliştirmelerine olanak sağlayan bir okuldu ve "iyi bir yaşam" (εὖ ζῆν / eu zēn) yalnızca polis’te mümkündü.',
    tip: 'Sınav anahtar kelimesi: Aristoteles · Politika → polis = sadece yaşam değil, "iyi bir yaşam" (eu zēn) için!',
  },
};
