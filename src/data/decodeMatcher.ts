import { DICTIONARY } from './dictionary';
import { LATIN_DICT_BY_ID } from './latin/dictionary';
import type { SyntaxToken } from './types';

export type DecodeVerdict = 'correct' | 'close' | 'wrong' | 'empty';

export interface DecodeCheckResult {
  verdict: DecodeVerdict;
  expected: string;
  userGuess: string;
}

/**
 * Türkçe metni küçük harf, aksansız ve noktalama temiz hâle getirir.
 */
export function normTr(raw: string): string {
  return raw
    .replace(/İ/g, 'i')
    .replace(/I/g, 'ı')
    .toLowerCase()
    .replace(/[.,;·:!?“”"'()[\]—–\-]/g, ' ')
    .replace(/â/g, 'a')
    .replace(/î/g, 'i')
    .replace(/û/g, 'u')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Türkçe karakterleri ASCII karşılıklarına katlar (ufak klavye hatalarını hoş görmek için) */
function foldTr(s: string): string {
  return normTr(s)
    .replace(/ğ/g, 'g')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/ç/g, 'c');
}

/** Türkçe yaygın fiil ve isim çekim eklerini soyarak çekirdek köke iner */
function stemTrWord(word: string): string {
  let w = foldTr(word);
  if (w.length <= 3) return w;
  const suffixes = [
    'iyorlar', 'iyorum', 'iyorsun', 'iyoruz', 'iyorsunuz', 'iyor',
    'uyorlar', 'uyorum', 'uyorsun', 'uyoruz', 'uyorsunuz', 'uyor',
    'yorlar', 'yorum', 'yorsun', 'yoruz', 'yorsunuz', 'yor',
    'mekte', 'makta', 'mek', 'mak',
    'ebilir', 'abilir', 'mez', 'maz',
    'lerim', 'larim', 'lerin', 'larin', 'leri', 'lari', 'lere', 'lara', 'lerden', 'lardan', 'lerde', 'larda',
    'ler', 'lar', 'imiz', 'imiz', 'iniz', 'iniz',
    'dir', 'tir', 'dur', 'tur', 'sin', 'sun', 'im', 'um',
    'den', 'dan', 'ten', 'tan', 'de', 'da', 'te', 'ta',
    'nin', 'nin', 'in', 'un', 'yi', 'yu', 'ye', 'ya',
    'er', 'ar', 'ir', 'ur', 'i', 'u', 'e', 'a',
  ];
  for (const suf of suffixes) {
    if (w.length > suf.length + 2 && w.endsWith(suf)) {
      w = w.slice(0, -suf.length);
      break;
    }
  }
  return w;
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const tmp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = tmp;
    }
  }
  return dp[n];
}

/**
 * Athenaze kelimeleri için öğrencilerin sıklıkla yazdığı doğal Türkçe eş anlamlılar
 */
const EXTRA_SYNONYMS: Record<string, string[]> = {
  'δέ': ['ama', 'fakat', 'ancak', 'ise', 'oysa', 'öte yandan', 've'],
  'μέν': ['bir yandan', 'ise', 'gerçi', 'karşılaştırma', 'men', 'çevrilmez'],
  'οὖν': ['bu yüzden', 'bunun üzerine', 'o halde', 'öyleyse', 'dolayısıyla', 'bundan dolayı', 'demek ki'],
  'γάρ': ['çünkü', 'zira'],
  'ἀλλά': ['ama', 'fakat', 'ancak', 'aksine', 'tersine'],
  'καί': ['ve', 'de', 'da', 'hem', 'ayrıca'],
  'τέ': ['hem', 've'],
  'οὐ': ['değil', 'hayır', 'olumsuz', 'yok', 'mez', 'maz'],
  'μή': ['değil', 'yapma', 'me', 'ma', 'olumsuz'],
  'οὐκέτι': ['artık değil', 'artık', 'daha fazla değil'],
  'μηκέτι': ['artık yapma', 'artık', 'daha fazla değil'],
  'εἰμί': ['dir', 'dır', 'var', 'vardır', 'olmak', 'ol', 'im', 'sin', 'dirler'],
  'πάρειμι': ['orada', 'burada', 'yanında', 'mevcut', 'var', 'hazır'],
  'ἄπειμι': ['yok', 'uzakta', 'orada değil'],
  'αὐτουργός, ὁ': ['çiftçi', 'köylü', 'toprak işçisi'],
  'κλῆρος, ὁ': ['çiftlik', 'arazi', 'tarla', 'toprak', 'pay'],
  'πόνος, ὁ': ['iş', 'emek', 'zahmet', 'çaba', 'yorgunluk'],
  'ἀγρός, ὁ': ['tarla', 'kır', 'arazi', 'çiftlik'],
  'δοῦλος, ὁ': ['köle', 'uşak', 'hizmetçi'],
  'δεσπότης, ὁ': ['efendi', 'sahip', 'bey', 'efendim'],
  'βοῦς, ὁ': ['öküz', 'öküzler', 'öküzleri', 'sığır'],
  'ἄροτρον, τό': ['saban', 'sabanı', 'pulluk'],
  'λίθος, ὁ': ['taş', 'kaya', 'taşı', 'taşlar'],
  'οἶκος, ὁ': ['ev', 'hane', 'yuva', 'evi', 'eve'],
  'οἰκίᾱ, ἡ': ['ev', 'hane', 'evi'],
  'δένδρον, τό': ['ağaç', 'ağacın'],
  'σπέρμα, τό': ['tohum', 'tohumu', 'ekin'],
  'δεῖπνον, τό': ['yemek', 'öğün', 'akşam yemeği', 'yemeği'],
  'ὑδρίᾱ, ἡ': ['testi', 'su testisi', 'testiyi', 'testiler'],
  'κρήνη, ἡ': ['çeşme', 'pınar', 'kaynak'],
  'γυνή, ἡ': ['kadın', 'karı', 'eş', 'hanım', 'karısı', 'karıcığım'],
  'ἀνήρ, ὁ': ['adam', 'erkek', 'koca', 'bey', 'kocası'],
  'πατήρ, ὁ': ['baba', 'babam', 'babası'],
  'μήτηρ, ἡ': ['anne', 'ana', 'annesi'],
  'θυγάτηρ, ἡ': ['kız', 'kızı', 'kız evlat'],
  'υἱός, ὁ': ['oğul', 'oğlu', 'erkek evlat'],
  'παῖς, ὁ': ['çocuk', 'oğlan', 'oğlum', 'evlat'],
  'πάππος, ὁ': ['dede', 'büyükbaba'],
  'κύων, ὁ': ['köpek', 'it', 'köpeği'],
  'λαγώς, ὁ': ['tavşan', 'yabani tavşan'],
  'πρόβατα, τά': ['koyun', 'koyunlar', 'koyunları', 'sürü'],
  'πλοῖον, τό': ['gemi', 'tekne', 'gemiye'],
  'ἄστυ, τό': ['kent', 'şehir', 'kentten'],
  'ἑορτή, ἡ': ['bayram', 'şenlik', 'festival'],
  'ὁδός, ἡ': ['yol', 'yolda', 'yolu'],
  'γῆ, ἡ': ['yer', 'toprak', 'kara', 'yeryüzü'],
  'ἥλιος, ὁ': ['güneş'],
  'ὄρος, τό': ['dağ', 'tepe', 'dağlar'],
  'πούς, ὁ': ['ayak', 'ayağı', 'ayağım'],
  'ἄγγελος, ὁ': ['haberci', 'ulak', 'elçi'],
  'ἐλαύνω': ['sürmek', 'sürüyor', 'sürer', 'itiyor', 'gütmek'],
  'βαδίζω': ['yürümek', 'yürüyor', 'yürür', 'yürü', 'gitmek'],
  'βαίνω': ['yürümek', 'gitmek', 'adım atmak', 'yürüyor', 'gidiyor'],
  'φέρω': ['taşımak', 'getirmek', 'taşıyor', 'getiriyor', 'getir', 'taşı'],
  'ἄγω': ['götürmek', 'getirmek', 'sürmek', 'götürüyor'],
  'εἰσάγω': ['içeri götürmek', 'sokmak', 'içeri sokuyor', 'içeri götürüyor'],
  'βλέπω': ['bakmak', 'görmek', 'bakıyor'],
  'καλέω': ['çağırmak', 'seslenmek', 'çağırıyor'],
  'λέγω': ['söylemek', 'demek', 'konuşmak', 'diyor', 'söylüyor'],
  'φημί': ['demek', 'söylemek', 'diyor', 'der'],
  'σπεύδω': ['acele etmek', 'koşmak', 'acele et', 'acele ediyor', 'hızlanmak'],
  'καθεύδω': ['uyumak', 'uyuyor', 'uyu', 'uyuma'],
  'συλλαμβάνω': ['yardım etmek', 'yardım et', 'destek olmak', 'el atmak'],
  'λαμβάνω': ['almak', 'tutmak', 'kavramak', 'alıyor', 'al'],
  'αἴρω': ['kaldırmak', 'kaldırıyor', 'kaldır'],
  'ἐπαίρω': ['kaldırmak', 'kalkmak', 'kalk', 'ayağa kalkmak'],
  'μένω': ['kalmak', 'durmak', 'beklemek', 'duruyor', 'bekliyor', 'kal'],
  'πονέω': ['çalışmak', 'emek vermek', 'yorulmak', 'çalış', 'çalışıyor'],
  'κάμνω': ['yorulmak', 'bitkin düşmek', 'yoruluyor', 'yorgun'],
  'χαίρω': ['sevinmek', 'mutlu olmak', 'seviniyor', 'selam', 'merhaba'],
  'ἐθέλω': ['istemek', 'istiyor', 'istiyorum', 'arzu etmek'],
  'ὁράω': ['görmek', 'bakmak', 'görüyor', 'görüyorlar'],
  'ἀκούω': ['duymak', 'dinlemek', 'dinle', 'duyuyor'],
  'πείθω': ['ikna etmek', 'inandırmak', 'kandırmak'],
  'πληρόω': ['doldurmak', 'doldur', 'dolduruyor'],
  'ποιέω': ['yapmak', 'kutlamak', 'etmek', 'yapıyor'],
  'θεωρέω': ['izlemek', 'seyretmek', 'bakmak'],
  'τρέχω': ['koşmak', 'koşuyor', 'koşan'],
  'διώκω': ['kovalamak', 'takip etmek', 'peşine düşmek', 'kovala'],
  'φεύγω': ['kaçmak', 'kaçıyor'],
  'βοάω': ['bağırmak', 'haykırmak', 'seslenmek', 'bağırıyor'],
  'λύω': ['çözmek', 'salmak', 'serbest bırakmak', 'çözüyor'],
  'λείπω': ['bırakmak', 'terk etmek', 'bırakıyor'],
  'πίπτω': ['düşmek', 'düşüyor'],
  'καταβάλλω': ['düşürmek', 'yere atmak', 'devirmek', 'düşürüyor'],
  'πταίω': ['tökezlemek', 'ayağı takılmak', 'sendelemek'],
  'στενάζω': ['inlemek', 'sızlanmak', 'ah çekmek'],
  'φλυαρέω': ['saçmalamak', 'boş konuşmak', 'gevezelik etmek'],
  'γεωργέω': ['çiftçilik yapmak', 'ekip biçmek', 'toprağı işlemek', 'işliyor'],
  'ὀκνέω': ['tembellik etmek', 'üşenmek', 'çekinmek', 'tereddüt etmek'],
  'παρέχω': ['sağlamak', 'vermek', 'sunmak'],
  'προσχωρέω': ['yaklaşmak', 'yanına gelmek', 'ilerlemek'],
  'ἥκω': ['gelmek', 'geldi', 'geliyor', 'varmak'],
  'πλέω': ['yelken açmak', 'yüzmek', 'denizde gitmek', 'yol almak'],
  'σπείρω': ['ekmek', 'saçmak', 'tohum ekmek', 'ekiyor'],
  'ἕλκω': ['çekmek', 'sürüklemek', 'çekiyor', 'çekin'],
  'ἀρόω': ['sürmek', 'toprağı sürmek', 'çift sürmek'],
  'θραύω': ['kırmak', 'parçalamak', 'kırıyor'],
  'φυλάττω': ['korumak', 'gözetmek', 'beklemek', 'koruyor'],
  'εἰς': ['içine', 'e', 'a', 'doğru', 'içeri'],
  'πρός': ['e doğru', 'doğru', 'yanına', 'karşı', 'üstüne'],
  'ἐν': ['de', 'da', 'içinde'],
  'ὑπό': ['altında', 'altına', 'alt'],
  'ἐκ': ['den', 'dan', 'dışarı', 'den dışarı'],
  'ἀπό': ['den', 'dan', 'uzak'],
  'μετά': ['sonra', 'den sonra', 'peşinden', 'ardından', 'ile'],
  'ἀνά': ['boyunca', 'yukarı', 'yukarı doğru'],
  'ἀεί': ['her zaman', 'daima', 'hep', 'sürekli'],
  'ἤδη': ['şimdiden', 'zaten', 'artık', 'çoktan', 'hemen'],
  'βραδέως': ['yavaşça', 'yavaş', 'ağır ağır'],
  'ταχέως': ['hızla', 'hızlıca', 'çabuk', 'çabucak', 'hızlı'],
  'μάλα': ['çok', 'pek', 'oldukça'],
  'μάλιστα': ['en çok', 'özellikle', 'çok'],
  'μόλις': ['güçlükle', 'zar zor', 'zorla', 'zoraki'],
  'ἔπειτα': ['sonra', 'ardından', 'daha sonra'],
  'τέλος': ['sonunda', 'nihayet', 'en sonunda'],
  'ἔτι': ['hâlâ', 'hala', 'daha'],
  'αὖθις': ['tekrar', 'yeniden', 'yine'],
  'δεῦρο': ['buraya', 'buraya doğru'],
  'οἴκαδε': ['eve', 'eve doğru'],
  'ἐκεῖσε': ['oraya', 'oraya doğru'],
  'οὕτω': ['böyle', 'bu kadar', 'öyle'],
  'πολλάκις': ['sık sık', 'çoğu kez', 'çoğu zaman'],
  'ὄπισθεν': ['arkadan', 'geriden', 'arkada', 'arkasından'],
  'μέγας, μεγάλη, μέγα': ['büyük', 'iri', 'kocaman', 'dev'],
  'μῑκρός, -ά, -όν': ['küçük', 'ufak', 'minik'],
  'μακρός, -ά, -όν': ['uzun', 'büyük'],
  'χαλεπός, -ή, -όν': ['zor', 'çetin', 'sert', 'kızgın', 'huysuz', 'güç'],
  'καλός, -ή, -όν': ['güzel', 'iyi', 'hoş'],
  'πολύς, πολλή, πολύ': ['çok', 'bol', 'birçok', 'pek çok'],
  'ἰσχῡρός, -ά, -όν': ['güçlü', 'kuvvetli', 'sağlam'],
  'ἀργός, -όν': ['tembel', 'işsiz', 'miskin'],
  'δυνατός, -ή, -όν': ['mümkün', 'olanaklı', 'güçlü'],
  'ῥᾴδιος, -ᾱ, -ον': ['kolay', 'basit'],
  'αἴτιος, -ᾱ, -ον': ['suçlu', 'sorumlu', 'sebep'],
  'ἄλλος, -η, -ο': ['başka', 'diğer', 'öteki'],
  'φίλος, -η, -ον': ['dost', 'arkadaş', 'sevgili'],
  'αὐτός': ['o', 'onu', 'onları', 'kendisi', 'kendileri', 'bizzat'],
  'ἐγώ': ['ben', 'bana', 'beni'],
  'σύ': ['sen', 'sana', 'seni'],
  'ἡμεῖς': ['biz'],
  'ὑμεῖς': ['siz', 'sizi'],
  'ἰδού': ['bak', 'işte', 'baksana'],
};

const DICT_MAP = new Map(DICTIONARY.map((d) => [d.id, d]));

/**
 * Bir kelimenin çözümleme modunda zorunlu hedef olup olmadığını belirler.
 * Saf tanımlıklar (artikel) ve ὦ seslenme işareti isteğe bağlıdır;
 * öğrenciyi 6 kez "o" yazmaya zorlamadan gerçek anlamlı kelimelere odaklanır.
 */
export function isCoreDecodeTarget(tok: SyntaxToken): boolean {
  if (tok.role === 'artikel' && (tok.roleLabel === 'ARTICULUS' || tok.roleLabel === 'ARTİKEL')) return false;
  if (tok.lemma === 'ὦ' || tok.lemma === 'O') return false;
  return true;
}

function extractAcceptedPhrases(tok: SyntaxToken): string[] {
  const rawList: string[] = [tok.meaningTr];
  if (tok.dictId) {
    const dict = DICT_MAP.get(tok.dictId);
    if (dict) rawList.push(dict.meaningTr);
    const latDict = LATIN_DICT_BY_ID[tok.dictId];
    if (latDict) rawList.push(latDict.meaningTr);
  }
  const extra = EXTRA_SYNONYMS[tok.lemma];
  if (extra) rawList.push(...extra);

  // Özel isimler (Dikaiopolis, Ksanthias, Philippos, Zeus vb.)
  if (tok.lemma.match(/^[Α-ΩἈ-Ὧ]/)) {
    rawList.push(tok.meaningTr.split('(')[0].trim());
  }

  const phrases = new Set<string>();
  for (const item of rawList) {
    // Parantez içini temizle ve virgül/bölü/noktalı virgülle böl
    const noParens = item.replace(/\([^)]*\)/g, ' ');
    const pieces = [...item.split(/[,/;·=]/), ...noParens.split(/[,/;·=]/)];
    for (const piece of pieces) {
      const cleaned = normTr(piece);
      if (cleaned.length >= 1) phrases.add(cleaned);
    }
  }
  return Array.from(phrases);
}

/**
 * Öğrencinin yazdığı Türkçe anlamı akıllıca (kök + eş anlamlı + ufak yazım toleransı) değerlendirir.
 */
export function checkDecodeGuess(tok: SyntaxToken, rawGuess: string): DecodeCheckResult {
  const userNorm = normTr(rawGuess);
  const expected = tok.meaningTr;
  if (!userNorm) {
    return { verdict: 'empty', expected, userGuess: '' };
  }

  const userFold = foldTr(userNorm);
  const userWords = userFold.split(' ').filter((w) => w.length >= 2);
  const userStems = userWords.map(stemTrWord);
  const accepted = extractAcceptedPhrases(tok);

  // 1) Tam / kapsayıcı / kök eşleşmesi -> DOĞRU
  for (const acc of accepted) {
    const accFold = foldTr(acc);
    if (!accFold) continue;
    if (userFold === accFold) {
      return { verdict: 'correct', expected, userGuess: rawGuess.trim() };
    }
    // Biri diğerini tam kelime olarak kapsıyorsa (ör. "saban" vs "sabanı", "acele et" vs "acele ediyor")
    if (userFold.length >= 3 && (accFold.includes(userFold) || userFold.includes(accFold))) {
      // Çok kısa anlamsız tesadüf eşleşmelerini engelle
      if (Math.min(userFold.length, accFold.length) >= 3) {
        return { verdict: 'correct', expected, userGuess: rawGuess.trim() };
      }
    }

    // Kelime kökleri karşılaştırması (ör. "sürmek" <-> "sürüyor", "öküzler" <-> "öküzleri")
    const accWords = accFold.split(' ').filter((w) => w.length >= 2);
    const accStems = accWords.map(stemTrWord);
    for (const us of userStems) {
      if (us.length < 2) continue;
      for (const as of accStems) {
        if (as.length < 2) continue;
        if (us === as) {
          return { verdict: 'correct', expected, userGuess: rawGuess.trim() };
        }
        // En az 4 harfli köklerde başlangıç eşleşmesi (ör. "yuruy" vs "yuru")
        const minLen = Math.min(us.length, as.length);
        if (minLen >= 4 && (us.startsWith(as) || as.startsWith(us))) {
          return { verdict: 'correct', expected, userGuess: rawGuess.trim() };
        }
      }
    }
  }

  // 2) Ufak yazım hatası toleransı (Levenshtein) -> YAKIN
  for (const acc of accepted) {
    const accFold = foldTr(acc);
    const maxDist = Math.max(userFold.length, accFold.length) >= 7 ? 2 : 1;
    if (userFold.length >= 4 && accFold.length >= 4 && levenshtein(userFold, accFold) <= maxDist) {
      return { verdict: 'close', expected, userGuess: rawGuess.trim() };
    }
    for (const us of userStems) {
      for (const aw of accFold.split(' ')) {
        const as = stemTrWord(aw);
        if (us.length >= 4 && as.length >= 4 && levenshtein(us, as) <= 1) {
          return { verdict: 'close', expected, userGuess: rawGuess.trim() };
        }
      }
    }
  }

  return { verdict: 'wrong', expected, userGuess: rawGuess.trim() };
}
