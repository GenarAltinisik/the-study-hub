import { LATIN_DICTIONARY } from './dictionary';
import { shuffleArray } from '../prosodyGenerator';
import type { LatinExamPeriod } from './types';

/* ============================================================
   LATİNCE HECELEME & PAENULTIMA VURGU MOTORU
   ============================================================ */

const LAT_VOWELS = new Set(['a', 'e', 'i', 'o', 'u', 'y', 'ā', 'ē', 'ī', 'ō', 'ū', 'ă', 'ĕ', 'ĭ', 'ŏ', 'ŭ']);
const LAT_DIPHTHONGS = new Set(['ae', 'oe', 'au', 'eu', 'ui']);
const MUTA_LIQUIDA = new Set(['pl', 'pr', 'bl', 'br', 'tl', 'tr', 'dl', 'dr', 'cl', 'cr', 'gl', 'gr', 'fl', 'fr', 'ch', 'ph', 'th']);

export function stripLatinMacrons(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .normalize('NFC');
}

function isLatVowel(ch: string): boolean {
  return LAT_VOWELS.has(ch.toLowerCase());
}

/** Klasik Latince kurallı heceleme: diftong (ae,oe,au,eu,ui), qu/gu tek ses, muta cum liquida, çift ünsüz bölünür */
export function syllabifyLatin(word: string): { syllables: string[]; ruleTip: string } {
  const chars = [...word];
  const n = chars.length;
  const nuclei: { start: number; end: number; isDiph: boolean }[] = [];

  let i = 0;
  while (i < n) {
    const low = stripLatinMacrons(chars[i]).toLowerCase();
    // qu / gu + ünlüde u sessiz (labial) sayılır
    if (
      (low === 'u') &&
      i > 0 &&
      (chars[i - 1].toLowerCase() === 'q' || (chars[i - 1].toLowerCase() === 'g' && i + 1 < n && isLatVowel(chars[i + 1]))) &&
      i + 1 < n &&
      isLatVowel(chars[i + 1])
    ) {
      i++;
      continue;
    }
    if (!isLatVowel(chars[i])) {
      i++;
      continue;
    }
    if (i + 1 < n && isLatVowel(chars[i + 1])) {
      const pair = stripLatinMacrons(chars[i] + chars[i + 1]).toLowerCase();
      if (LAT_DIPHTHONGS.has(pair) && !/[\u0304\u0306]/.test((chars[i] + chars[i + 1]).normalize('NFD'))) {
        nuclei.push({ start: i, end: i + 1, isDiph: true });
        i += 2;
        continue;
      }
    }
    nuclei.push({ start: i, end: i, isDiph: false });
    i++;
  }

  if (nuclei.length <= 1) {
    return { syllables: [word], ruleTip: 'Tek heceli Latince sözcük.' };
  }

  const cuts: number[] = [];
  const tips: string[] = [];

  for (let k = 0; k < nuclei.length - 1; k++) {
    const cStart = nuclei[k].end + 1;
    const cEnd = nuclei[k + 1].start - 1;
    const cCount = cEnd - cStart + 1;

    if (cCount <= 0) {
      cuts.push(nuclei[k + 1].start);
      tips.push('Diftong oluşturmayan iki sesli yan yana bölünür (ör. pu-el-la, fi-li-us).');
      continue;
    }
    if (cCount === 1) {
      cuts.push(cStart);
      continue;
    }
    const cluster = chars.slice(cStart, cEnd + 1).join('').toLowerCase();
    if (cluster === 'qu' || cluster === 'gu') {
      cuts.push(cStart);
      tips.push(`${cluster} tek ses sayıldığı için bölünmeden sonraki heceye geçer.`);
      continue;
    }
    if (cCount === 2 && cluster[0] === cluster[1]) {
      cuts.push(cStart + 1);
      tips.push(`Çift ünsüz (${cluster}) daima ortadan bölünür.`);
      continue;
    }
    if (cCount === 2 && MUTA_LIQUIDA.has(cluster)) {
      cuts.push(cStart);
      tips.push(`Muta cum liquida (${cluster}) bölünmeden sonraki heceye geçer.`);
      continue;
    }
    if (cCount >= 3 && (MUTA_LIQUIDA.has(cluster.slice(-2)) || cluster.endsWith('qu') || cluster.endsWith('gu'))) {
      cuts.push(cEnd - 1);
      tips.push(`${cluster} kümesinde ilk ünsüz solda kalır, ${cluster.slice(-2)} birlikte sağa geçer.`);
      continue;
    }
    cuts.push(cEnd);
    tips.push(`${cluster} kümesinde son ünsüz sağa geçer, öncekiler solda kalır.`);
  }

  const syllables: string[] = [];
  let prev = 0;
  for (const c of cuts) {
    syllables.push(chars.slice(prev, c).join(''));
    prev = c;
  }
  syllables.push(chars.slice(prev).join(''));

  return {
    syllables,
    ruleTip: [...new Set(tips)].slice(0, 2).join(' ') || 'Tekil ünsüzler daima sonraki heceyi başlatır; çiftsesliler (ae, au, oe) bölünmez.',
  };
}

/* ============================================================
   TÜM LATİNCE KELİMELERİN ÇEKİM ÇEŞİTLERİ ÜRETİCİSİ (RANDOMIZE!)
   ============================================================ */

export type LatinInflectionCategory = 'all' | 'nouns' | 'verbs' | 'adjs' | 'pronouns';

export interface LatinInflectionExercise {
  id: string;
  /** Çekimli Latince hedef biçim (ör. "puellarum", "amabamus", "videbitis", "regibus") */
  targetForm: string;
  /** Sözlük maddesi (kontrol sonrası gösterilir) */
  lemma: string;
  /** Yalın ana kelime (kök ipucu) */
  headword: string;
  /** Türkçe anlamı */
  meaningTr: string;
  /** İstenen gramer biçimi (ör. "Gen. Pl. (-lerin)", "Futurum I · 2. Çoğul") */
  formPrompt: string;
  /** Kısa gramer etiketi */
  groupTag: string;
  category: Exclude<LatinInflectionCategory, 'all'>;
  examPeriod: LatinExamPeriod;
  /** Çoktan seçmeli + yazma kontrolü için çeldiriciler */
  distractors: string[];
  ruleExplanation: string;
}

export interface LatinStressExercise {
  id: string;
  /** Gösterilen saf Latince kelime (vurgusuz, makronsuz) */
  plainWord: string;
  /** Hecelere bölünmüş hâli */
  syllables: string[];
  /** Vurgulanması gereken harf indeksi (plainWord içinde) */
  stressCharIdx: number;
  /** Vurgulanan hece indeksi (0-indexed) */
  stressSylIdx: number;
  /** Uzunluk ipucu (paenultima ağır mı hafif mi) */
  clue: string;
  meaningTr: string;
  ruleExplanation: string;
  examPeriod: LatinExamPeriod;
}

export interface LatinSyllableExercise {
  id: string;
  word: string;
  syllables: string[];
  meaningTr: string;
  examPeriod: LatinExamPeriod;
  ruleTip: string;
}

function buildDistractors(correct: string, pool: string[]): string[] {
  const uniq = [...new Set(pool.filter((x) => x.toLowerCase() !== correct.toLowerCase()))];
  return shuffleArray(uniq).slice(0, 3);
}

let cachedInflections: LatinInflectionExercise[] | null = null;

export function getAllLatinInflectionExercises(): LatinInflectionExercise[] {
  if (cachedInflections) return cachedInflections;

  const list: LatinInflectionExercise[] = [];
  const seen = new Set<string>();
  let idSeq = 1;

  const pushEx = (
    targetForm: string,
    lemma: string,
    headword: string,
    meaningTr: string,
    formPrompt: string,
    groupTag: string,
    category: Exclude<LatinInflectionCategory, 'all'>,
    examPeriod: LatinExamPeriod,
    allFormsInParadigm: string[],
    ruleExplanation: string
  ) => {
    const cleanTarget = stripLatinMacrons(targetForm);
    const key = `${cleanTarget.toLowerCase()}|${formPrompt}`;
    if (seen.has(key) || cleanTarget.length < 2) return;
    seen.add(key);
    const distractors = buildDistractors(cleanTarget, allFormsInParadigm.map(stripLatinMacrons));
    if (distractors.length < 3) return;
    list.push({
      id: `linf_${idSeq++}`,
      targetForm: cleanTarget,
      lemma,
      headword: stripLatinMacrons(headword),
      meaningTr: meaningTr.split(';')[0].trim().slice(0, 65),
      formPrompt,
      groupTag,
      category,
      examPeriod,
      distractors,
      ruleExplanation,
    });
  };

  for (const d of LATIN_DICTIONARY) {
    const hw = stripLatinMacrons(d.headword);
    const citPlain = stripLatinMacrons(d.latin);
    const ep = d.examPeriod;

    // 1) 1. GRUP İSİMLER (-a, -ae)
    if (d.group === '1. Grup İsim (-ae)' && hw.endsWith('a') && !citPlain.includes('pl.')) {
      const stem = hw.slice(0, -1);
      const isDeaFilia = hw === 'dea' || hw === 'filia';
      const datAblPl = isDeaFilia ? stem + 'abus' : stem + 'is';
      const forms: [string, string, string][] = [
        [stem + 'ae', 'Gen. Sg. (-in)', `1. grup tekil Genetivus -ae ekini alır: ${stem}ae.`],
        [stem + 'am', 'Acc. Sg. (-i · nesne)', `1. grup tekil Accusativus -am alır: ${stem}am.`],
        [stem + 'arum', 'Gen. Pl. (-lerin)', `1. grup çoğul Genetivus -ārum alır: ${stem}arum.`],
        [datAblPl, 'Dat./Abl. Pl. (-lere/-lerde)', isDeaFilia ? `İstisna! ${hw} çoğul Dat./Abl.’de ${datAblPl} olur.` : `1. grup çoğul Dat./Abl. -īs alır: ${stem}is.`],
        [stem + 'as', 'Acc. Pl. (-leri)', `1. grup çoğul Accusativus -ās alır: ${stem}as.`],
      ];
      const allF = [hw, ...forms.map((f) => f[0]), stem + 'ae', stem + 'is'];
      for (const [f, pr, exp] of forms) {
        pushEx(f, d.latin, hw, d.meaningTr, pr, '1. Grup İsim', 'nouns', ep, allF, exp);
      }
      continue;
    }

    // 2) 2. GRUP İSİMLER (-us / -um / -er)
    if (d.group === '2. Grup İsim (-i)' && !citPlain.includes('pl.')) {
      let stem = '';
      const isNeut = d.gender === 'n' || hw.endsWith('um');
      const isUs = hw.endsWith('us');
      const isIus = hw.endsWith('ius');
      if (isUs || isNeut) {
        stem = hw.slice(0, -2);
      } else if (hw.endsWith('er') || hw === 'vir') {
        const genPart = (citPlain.split(',')[1] || '').trim();
        if (genPart.startsWith('-')) {
          const suf = genPart.slice(1).replace(/i$/, '');
          if (suf && hw.includes(suf[0])) {
            const idx = hw.lastIndexOf(suf[0]);
            stem = hw.slice(0, idx) + suf;
          } else {
            stem = hw;
          }
        } else if (genPart.endsWith('i') && genPart.length >= 3) {
          stem = genPart.slice(0, -1);
        } else {
          stem = hw;
        }
      }
      if (stem.length >= 2) {
        const forms: [string, string, string][] = isNeut
          ? [
              [stem + 'i', 'Gen. Sg. (-in)', `2. grup nötr tekil Genetivus -ī alır: ${stem}i.`],
              [stem + 'o', 'Dat./Abl. Sg. (-e/-de)', `2. grup tekil Dat./Abl. -ō alır: ${stem}o.`],
              [stem + 'a', 'Nom./Acc. Pl. (nötr çoğul!)', `Nötr isimlerin çoğul Nom. ve Acc. hâli DAİMA -a alır: ${stem}a!`],
              [stem + 'orum', 'Gen. Pl. (-lerin)', `2. grup çoğul Genetivus -ōrum alır: ${stem}orum.`],
              [stem + 'is', 'Dat./Abl. Pl. (-lere/-lerde)', `2. grup çoğul Dat./Abl. -īs alır: ${stem}is.`],
            ]
          : [
              [stem + 'i', 'Gen. Sg. / Nom. Pl.', `2. grup eril Gen. Sg. ve Nom. Pl. -ī alır: ${stem}i.`],
              [stem + 'o', 'Dat./Abl. Sg. (-e/-de)', `2. grup tekil Dat./Abl. -ō alır: ${stem}o.`],
              [stem + 'um', 'Acc. Sg. (-i · nesne)', `2. grup tekil Accusativus -um alır: ${stem}um.`],
              [stem + 'orum', 'Gen. Pl. (-lerin)', `2. grup çoğul Genetivus -ōrum alır: ${stem}orum.`],
              [stem + 'is', 'Dat./Abl. Pl.', `2. grup çoğul Dat./Abl. -īs alır: ${stem}is.`],
              [stem + 'os', 'Acc. Pl. (-leri)', `2. grup eril çoğul Accusativus -ōs alır: ${stem}os.`],
            ];
        if (isUs && !isIus && hw !== 'deus') {
          forms.push([stem + 'e', 'Voc. Sg. (seslenme!)', `2. grup -us isimlerinde tekil Vocativus -e olur: ${stem}e!`]);
        } else if (isIus) {
          forms.push([hw.slice(0, -2), 'Voc. Sg. (-ius istisnası!)', `-ius ile biten 2. grup isimlerde Vocativus -i olur: ${hw.slice(0, -2)}!`]);
        }
        const allF = [hw, ...forms.map((f) => f[0])];
        for (const [f, pr, exp] of forms) {
          pushEx(f, d.latin, hw, d.meaningTr, pr, '2. Grup İsim', 'nouns', ep, allF, exp);
        }
        continue;
      }
    }

    // 3) 3. GRUP İSİMLER (-is) — gövdeyi tekil Genetivus'tan çıkar!
    if (d.group === '3. Grup İsim (-is)' && !citPlain.includes('pl.')) {
      const genPart = (citPlain.split(',')[1] || '').trim().split(/\s+/)[0];
      let stem = '';
      if (genPart.endsWith('is') && !genPart.startsWith('-') && genPart.length >= 4) {
        stem = genPart.slice(0, -2);
      } else if (genPart.startsWith('-') && genPart.endsWith('is')) {
        // ör. "amor, -oris" -> amor- ; "virtus, -utis" -> virtut- ; "origo, -inis" -> origin-
        const tail = genPart.slice(1, -2);
        if (hw.endsWith('or') && tail === 'or') stem = hw;
        else if (hw.endsWith('us') && tail === 'ut') stem = hw.slice(0, -2) + 'ut';
        else if (hw.endsWith('o') && tail === 'in') stem = hw.slice(0, -1) + 'in';
        else if (hw.endsWith('o') && tail === 'on') stem = hw.slice(0, -1) + 'on';
        else if (hw.endsWith('as') && tail === 'at') stem = hw.slice(0, -2) + 'at';
        else if (hw.endsWith('x') && tail === 'c') stem = hw.slice(0, -1) + 'c';
        else if (hw.endsWith('x') && tail === 'g') stem = hw.slice(0, -1) + 'g';
      }
      if (stem.length >= 2) {
        const isNeut = d.gender === 'n';
        const isIStemNeut = isNeut && (hw.endsWith('e') || hw.endsWith('al') || hw.endsWith('ar'));
        const forms: [string, string, string][] = isNeut
          ? [
              [stem + 'is', 'Gen. Sg. (-in)', `3. grup tekil Genetivus gövde + -is: ${stem}is.`],
              [stem + 'i', 'Dat. Sg. (-e)', `3. grup tekil Dativus gövde + -ī: ${stem}i.`],
              [stem + (isIStemNeut ? 'i' : 'e'), 'Abl. Sg. (-de/-den)', isIStemNeut ? `-e/-al/-ar nötr -i gövdeli isimlerde Abl. Sg. -ī olur: ${stem}i!` : `3. grup ünsüz gövde Abl. Sg. -e alır: ${stem}e.`],
              [stem + (isIStemNeut ? 'ia' : 'a'), 'Nom./Acc. Pl. (nötr çoğul)', isIStemNeut ? `-i gövdeli nötr çoğul -ia alır: ${stem}ia!` : `3. grup nötr çoğul gövde + -a: ${stem}a.`],
              [stem + (isIStemNeut ? 'ium' : 'um'), 'Gen. Pl. (-lerin)', isIStemNeut ? `-i gövdeli 3. grup Gen. Pl. -ium alır: ${stem}ium!` : `3. grup ünsüz gövde Gen. Pl. -um: ${stem}um.`],
              [stem + 'ibus', 'Dat./Abl. Pl.', `3. grup çoğul Dat./Abl. daima -ibus alır: ${stem}ibus.`],
            ]
          : [
              [stem + 'is', 'Gen. Sg. (-in)', `3. grup tekil Genetivus gövde + -is: ${stem}is.`],
              [stem + 'i', 'Dat. Sg. (-e)', `3. grup tekil Dativus gövde + -ī: ${stem}i.`],
              [stem + 'em', 'Acc. Sg. (-i · nesne)', `3. grup eril/dişil tekil Accusativus -em alır: ${stem}em.`],
              [stem + 'e', 'Abl. Sg. (-de/-den)', `3. grup tekil Ablativus -e alır: ${stem}e.`],
              [stem + 'es', 'Nom./Acc. Pl.', `3. grup eril/dişil çoğul Nom. ve Acc. -ēs alır: ${stem}es.`],
              [stem + 'ibus', 'Dat./Abl. Pl.', `3. grup çoğul Dat./Abl. -ibus alır: ${stem}ibus.`],
            ];
        const allF = [hw, ...forms.map((f) => f[0])];
        for (const [f, pr, exp] of forms) {
          pushEx(f, d.latin, hw, d.meaningTr, pr, '3. Grup İsim', 'nouns', ep, allF, exp);
        }
        continue;
      }
    }

    // 4) 1.–2. GRUP SIFATLAR (-us, -a, -um)
    if ((d.group === '1.–2. Grup Sıfat' || d.group === 'Mülkiyet Sıfatı') && hw.endsWith('us')) {
      const stem = hw.slice(0, -2);
      const forms: [string, string, string][] = [
        [stem + 'a', 'Dişil Nom. Sg. / Nötr Pl.', `1.–2. grup sıfat dişil tekil ve nötr çoğulda -a alır: ${stem}a.`],
        [stem + 'um', 'Nötr Nom./Acc. Sg. (veya Eril Acc.)', `2. grup -um eki: ${stem}um.`],
        [stem + 'am', 'Dişil Acc. Sg.', `Dişil tekil Accusativus -am alır: ${stem}am.`],
        [stem + 'ae', 'Dişil Gen./Dat. Sg. / Nom. Pl.', `Dişil 1. grup eki -ae: ${stem}ae.`],
        [stem + 'i', 'Eril Gen. Sg. / Nom. Pl.', `Eril 2. grup eki -ī: ${stem}i.`],
        [stem + 'orum', 'Eril/Nötr Gen. Pl.', `Çoğul Genetivus -ōrum: ${stem}orum.`],
        [stem + 'arum', 'Dişil Gen. Pl.', `Dişil çoğul Genetivus -ārum: ${stem}arum.`],
        [stem + 'os', 'Eril Acc. Pl.', `Eril çoğul Accusativus -ōs: ${stem}os.`],
      ];
      const allF = [hw, ...forms.map((f) => f[0])];
      for (const [f, pr, exp] of forms) {
        pushEx(f, d.latin, hw, d.meaningTr, pr, d.group, 'adjs', ep, allF, exp);
      }
      continue;
    }

    // 5) FİİLLER: 1., 2., 3., 4. ve -io’lu Fiiller (Praesens + Imperfectum + Futurum + Imperativus!)
    if (d.pos === 'fiil' && d.group !== 'Düzensiz Fiil' && hw.endsWith('o')) {
      let forms: [string, string, string][] = [];
      if (d.group === '1. Grup Fiil (-āre)' && hw !== 'do') {
        const s = hw.slice(0, -1);
        forms = [
          [s + 'as', 'Praesens · 2. Tekil', `1. grup şimdiki zaman 2. tekil: ${s}ās.`],
          [s + 'at', 'Praesens · 3. Tekil', `1. grup şimdiki zaman 3. tekil: ${s}at.`],
          [s + 'amus', 'Praesens · 1. Çoğul', `1. grup şimdiki zaman 1. çoğul: ${s}āmus.`],
          [s + 'ant', 'Praesens · 3. Çoğul', `1. grup şimdiki zaman 3. çoğul: ${s}ant.`],
          [s + 'abam', 'Imperfectum · 1. Tekil (-yordum)', `1. grup Imperfectum gövde + -bā- + -m: ${s}ābam.`],
          [s + 'abat', 'Imperfectum · 3. Tekil (-yordu)', `1. grup Imperfectum 3. tekil: ${s}ābat.`],
          [s + 'abamus', 'Imperfectum · 1. Çoğul (-yorduk)', `1. grup Imperfectum 1. çoğul: ${s}ābamus.`],
          [s + 'abo', 'Futurum I · 1. Tekil (-eceğim)', `1. grup Futurum I (-bo/-bi-): ${s}ābo.`],
          [s + 'abit', 'Futurum I · 3. Tekil (-ecek)', `1. grup Futurum I 3. tekil: ${s}ābit.`],
          [s + 'abunt', 'Futurum I · 3. Çoğul (-ecekler)', `1. grup Futurum I 3. çoğul (-bunt): ${s}ābunt.`],
          [s + 'ate', 'Imperativus · 2. Çoğul (Emir!)', `1. grup çoğul emir gövde + -te: ${s}āte!`],
        ];
      } else if (d.group === '2. Grup Fiil (-ēre)' && hw.endsWith('eo')) {
        const s = hw.slice(0, -2);
        forms = [
          [s + 'es', 'Praesens · 2. Tekil', `2. grup şimdiki zaman 2. tekil: ${s}ēs.`],
          [s + 'et', 'Praesens · 3. Tekil', `2. grup şimdiki zaman 3. tekil: ${s}et.`],
          [s + 'emus', 'Praesens · 1. Çoğul', `2. grup şimdiki zaman 1. çoğul: ${s}ēmus.`],
          [s + 'ent', 'Praesens · 3. Çoğul', `2. grup şimdiki zaman 3. çoğul: ${s}ent.`],
          [s + 'ebat', 'Imperfectum · 3. Tekil (-yordu)', `2. grup Imperfectum (-ēbā-): ${s}ēbat.`],
          [s + 'ebamus', 'Imperfectum · 1. Çoğul (-yorduk)', `2. grup Imperfectum 1. çoğul: ${s}ēbamus.`],
          [s + 'ebo', 'Futurum I · 1. Tekil (-eceğim)', `2. grup Futurum I (-bo/-bi-): ${s}ēbo.`],
          [s + 'ebitis', 'Futurum I · 2. Çoğul (-eceksiniz)', `2. grup Futurum I 2. çoğul: ${s}ēbitis.`],
          [s + 'ebunt', 'Futurum I · 3. Çoğul (-ecekler)', `2. grup Futurum I 3. çoğul: ${s}ēbunt.`],
          [s + 'ete', 'Imperativus · 2. Çoğul (Emir!)', `2. grup çoğul emir: ${s}ēte!`],
        ];
      } else if (d.group === '3. Grup Fiil (-ere)') {
        const s = hw.slice(0, -1);
        forms = [
          [s + 'is', 'Praesens · 2. Tekil', `3. grup şimdiki zamanda kısa e → i olur: ${s}is.`],
          [s + 'it', 'Praesens · 3. Tekil', `3. grup şimdiki zaman 3. tekil: ${s}it.`],
          [s + 'imus', 'Praesens · 1. Çoğul', `3. grup şimdiki zaman 1. çoğul: ${s}imus.`],
          [s + 'unt', 'Praesens · 3. Çoğul', `3. grup şimdiki zaman 3. çoğul -unt alır: ${s}unt.`],
          [s + 'ebat', 'Imperfectum · 3. Tekil (-yordu)', `3. grup Imperfectum -ēbā- alır: ${s}ēbat.`],
          [s + 'am', 'Futurum I · 1. Tekil (-eceğim!)', `DİKKAT! 3. grup Futurum I’de -bo değil -am gelir: ${s}am!`],
          [s + 'et', 'Futurum I · 3. Tekil (-ecek!)', `3. grup Futurum I (-am, -ēs, -et): ${s}et!`],
          [s + 'ent', 'Futurum I · 3. Çoğul (-ecekler!)', `3. grup Futurum I 3. çoğul: ${s}ent!`],
          [s + 'ite', 'Imperativus · 2. Çoğul (Emir!)', `3. grup çoğul emir -ite alır: ${s}ite!`],
        ];
      } else if (d.group === '4. Grup Fiil (-īre)' && hw.endsWith('io')) {
        const s = hw.slice(0, -2);
        forms = [
          [s + 'is', 'Praesens · 2. Tekil', `4. grup şimdiki zaman 2. tekil: ${s}īs.`],
          [s + 'it', 'Praesens · 3. Tekil', `4. grup şimdiki zaman 3. tekil: ${s}it.`],
          [s + 'imus', 'Praesens · 1. Çoğul', `4. grup şimdiki zaman 1. çoğul: ${s}īmus.`],
          [s + 'iunt', 'Praesens · 3. Çoğul', `4. grup 3. çoğul -iunt alır: ${s}iunt.`],
          [s + 'iebat', 'Imperfectum · 3. Tekil (-yordu)', `4. grup Imperfectum -iēbā- alır: ${s}iēbat.`],
          [s + 'iam', 'Futurum I · 1. Tekil (-eceğim)', `4. grup Futurum I -iam/-iēs/-iet alır: ${s}iam!`],
          [s + 'iet', 'Futurum I · 3. Tekil (-ecek)', `4. grup Futurum I 3. tekil: ${s}iet.`],
          [s + 'ient', 'Futurum I · 3. Çoğul (-ecekler)', `4. grup Futurum I 3. çoğul: ${s}ient.`],
          [s + 'ite', 'Imperativus · 2. Çoğul (Emir!)', `4. grup çoğul emir: ${s}īte!`],
        ];
      } else if (d.group === '-io’lu Fiil (3. Karma)' && hw.endsWith('io')) {
        const s = hw.slice(0, -2);
        forms = [
          [s + 'is', 'Praesens · 2. Tekil', `-io’lu fiil Praesens 2. tekil: ${s}is.`],
          [s + 'it', 'Praesens · 3. Tekil', `-io’lu fiil Praesens 3. tekil: ${s}it.`],
          [s + 'iunt', 'Praesens · 3. Çoğul', `-io’lu fiil 3. çoğul -iunt alır: ${s}iunt!`],
          [s + 'iebat', 'Imperfectum · 3. Tekil (-yordu)', `-io’lu fiil Imperfectum -iēbā- alır: ${s}iēbat.`],
          [s + 'iam', 'Futurum I · 1. Tekil (-eceğim)', `-io’lu fiil Futurum I -iam/-iēs/-iet alır: ${s}iam!`],
          [s + 'iet', 'Futurum I · 3. Tekil (-ecek)', `-io’lu fiil Futurum I 3. tekil: ${s}iet.`],
          [s + 'ient', 'Futurum I · 3. Çoğul (-ecekler)', `-io’lu fiil Futurum I 3. çoğul: ${s}ient.`],
          [s + 'ite', 'Imperativus · 2. Çoğul (Emir!)', `-io’lu fiil çoğul emir: ${s}ite!`],
        ];
      }

      if (forms.length > 0) {
        const allF = [hw, ...forms.map((f) => f[0])];
        for (const [f, pr, exp] of forms) {
          pushEx(f, d.latin, hw, d.meaningTr, pr, d.group, 'verbs', ep, allF, exp);
        }
      }
    }
  }

  // 6) Düzensiz Fiiller (esse, posse) + Şahıs Zamirleri + UNUS NAUTA
  const specialSpecs: [string, string, string, string, string, Exclude<LatinInflectionCategory, 'all'>, LatinExamPeriod, string[], string][] = [
    ['sumus', 'sum, esse', 'sum', 'olmak', 'Praesens · 1. Çoğul', 'verbs', 'vize', ['sum', 'es', 'est', 'estis', 'sunt', 'eramus'], 'esse şimdiki zaman 1. çoğul: sumus.'],
    ['eram', 'sum, esse', 'sum', 'olmak', 'Imperfectum · 1. Tekil (idim)', 'verbs', 'final', ['sum', 'ero', 'erat', 'erant', 'fui'], 'esse Imperfectum: eram, eras, erat…'],
    ['erat', 'sum, esse', 'sum', 'olmak', 'Imperfectum · 3. Tekil (idi)', 'verbs', 'final', ['est', 'erit', 'erant', 'eram', 'sunt'], 'esse Imperfectum 3. tekil: erat.'],
    ['erit', 'sum, esse', 'sum', 'olmak', 'Futurum I · 3. Tekil (olacak)', 'verbs', 'final', ['est', 'erat', 'erunt', 'ero', 'eris'], 'esse Futurum I: ero, eris, erit, erimus, eritis, erunt.'],
    ['erunt', 'sum, esse', 'sum', 'olmak', 'Futurum I · 3. Çoğul (olacaklar)', 'verbs', 'final', ['sunt', 'erant', 'erit', 'erimus'], 'esse Futurum I 3. çoğul: erunt!'],
    ['potest', 'possum, posse', 'possum', '-ebilmek', 'Praesens · 3. Tekil', 'verbs', 'final', ['possum', 'potes', 'possunt', 'poterat', 'poterit'], 'Ünlü önünde pot- kalır: potest!'],
    ['possumus', 'possum, posse', 'possum', '-ebilmek', 'Praesens · 1. Çoğul', 'verbs', 'final', ['potestis', 'possunt', 'poteramus', 'possum'], 's önünde t → s benzeşir: possumus!'],
    ['poterat', 'possum, posse', 'possum', '-ebilmek', 'Imperfectum · 3. Tekil (-ebiliyordu)', 'verbs', 'final', ['potest', 'poterit', 'poterant', 'possunt'], 'posse Imperfectum = pot + eram/erat!'],
    ['poterit', 'possum, posse', 'possum', '-ebilmek', 'Futurum I · 3. Tekil (-ebilecek)', 'verbs', 'final', ['potest', 'poterat', 'poterunt', 'potero'], 'posse Futurum = pot + ero/erit!'],
    ['unius', 'ūnus, -a, -um', 'unus', 'bir, tek', 'Gen. Sg. (UNUS NAUTA!)', 'adjs', 'final', ['uni', 'unum', 'unae', 'uno'], 'UNUS NAUTA kuralı: her 3 cinste Gen. Sg. -īus!'],
    ['totius', 'tōtus, -a, -um', 'totus', 'bütün, tüm', 'Gen. Sg. (UNUS NAUTA!)', 'adjs', 'final', ['toti', 'totae', 'totum', 'toto'], 'UNUS NAUTA: bütün 3 cinste Gen. Sg. tōtīus!'],
    ['nulli', 'nūllus, -a, -um', 'nullus', 'hiçbir', 'Dat. Sg. (UNUS NAUTA!)', 'adjs', 'final', ['nullius', 'nullo', 'nullae', 'nullum'], 'UNUS NAUTA: her 3 cinste Dat. Sg. -ī (nūllī)!'],
    ['aliud', 'alius, alia, aliud', 'alius', 'başka, diğeri', 'Nötr Nom./Acc. Sg. (İstisna!)', 'adjs', 'final', ['alium', 'alia', 'alii', 'alio'], 'alius’un nötr yalın/nesne hâli -um değil aliud olur!'],
    ['mihi', 'ego', 'ego', 'ben', 'Dat. Sg. (bana)', 'pronouns', 'final', ['mei', 'me', 'tibi', 'nobis'], 'ego zamirinin Dativus hâli: mihi (bana).'],
    ['tibi', 'tu', 'tu', 'sen', 'Dat. Sg. (sana)', 'pronouns', 'final', ['tui', 'te', 'mihi', 'vobis'], 'tu zamirinin Dativus hâli: tibi (sana).'],
    ['nobis', 'nos', 'nos', 'biz', 'Dat./Abl. Pl. (bize / bizden)', 'pronouns', 'final', ['nostri', 'nostrum', 'vobis', 'nos'], 'nos zamirinin Dat./Abl. çoğul hâli: nobis (nobiscum!).'],
    ['vobis', 'vos', 'vos', 'siz', 'Dat./Abl. Pl. (size / sizden)', 'pronouns', 'final', ['vestri', 'vestrum', 'nobis', 'vos'], 'vos zamirinin Dat./Abl. çoğul hâli: vobis (vobiscum!).'],
    ['mecum', 'cum + ego', 'ego', 'benimle', 'Abl. Sg. + cum (bitişik!)', 'pronouns', 'final', ['cum me', 'mihi', 'tecum', 'nobiscum'], 'cum edatı şahıs zamirlerinin SONUNA bitişir: mecum!'],
    ['tecum', 'cum + tu', 'tu', 'seninle', 'Abl. Sg. + cum (bitişik!)', 'pronouns', 'final', ['cum te', 'tibi', 'mecum', 'vobiscum'], 'cum edatı şahıs zamirlerinin SONUNA bitişir: tecum!'],
  ];

  for (const [f, lem, hw, tr, pr, cat, ep, pool, exp] of specialSpecs) {
    pushEx(f, lem, hw, tr, pr, cat === 'pronouns' ? 'Şahıs Zamiri' : 'Düzensiz', cat, ep, pool, exp);
  }

  cachedInflections = list;
  return list;
}

/* ============================================================
   LATİNCE PAENULTIMA VURGU HAVUZU (100% KESİN UZUNLUKLU KELİMELER)
   ============================================================ */

function findVowelCharIndexInSyl(plainWord: string, syllables: string[], sylIdx: number): number {
  let offset = 0;
  for (let i = 0; i < sylIdx; i++) offset += syllables[i].length;
  const syl = syllables[sylIdx];
  for (let j = 0; j < syl.length; j++) {
    const ch = syl[j].toLowerCase();
    // qu/gu içindeki u'yu atla
    if (ch === 'u' && j > 0 && (syl[j - 1].toLowerCase() === 'q' || syl[j - 1].toLowerCase() === 'g') && j + 1 < syl.length && isLatVowel(syl[j + 1])) {
      continue;
    }
    if (isLatVowel(syl[j])) return offset + j;
  }
  return offset;
}

let cachedStress: LatinStressExercise[] | null = null;

export function getAllLatinStressExercises(): LatinStressExercise[] {
  if (cachedStress) return cachedStress;

  const list: LatinStressExercise[] = [];
  const seen = new Set<string>();
  let sid = 1;

  const addWord = (word: string, meaningTr: string, ep: LatinExamPeriod, forcedFromEnd?: 2 | 3, reason?: string) => {
    const plain = stripLatinMacrons(word);
    const key = plain.toLowerCase();
    if (seen.has(key) || plain.length < 3 || !/^[a-zA-Z]+$/.test(plain)) return;
    const { syllables } = syllabifyLatin(plain);
    if (syllables.length < 2) return;

    let fromEnd: 2 | 3;
    let expl: string;
    let clueNote: string;

    if (syllables.length === 2) {
      fromEnd = 2;
      clueNote = '2 heceli sözcük';
      expl = `2 heceli tüm Latince sözcüklerde vurgu DAİMA ilk hecededir (paenultima): ${syllables.join('-')}.`;
    } else if (forcedFromEnd && reason) {
      fromEnd = forcedFromEnd;
      clueNote = fromEnd === 2 ? 'paenultima UZUN / kapalı' : 'paenultima KISA ve açık';
      expl = `${syllables.join('-')} — ${reason}`;
    } else {
      // 3+ hecelide paenultima hecesi ünsüzle bitiyorsa (KAPALI) veya diftong içeriyorsa KESİNLİKLE AĞIR → paenultima vurgulu!
      const pen = syllables[syllables.length - 2].toLowerCase();
      const endsWithConsonant = !isLatVowel(pen[pen.length - 1]);
      const hasDiph = ['ae', 'oe', 'au', 'eu', 'ui'].some((dp) => pen.includes(dp));
      if (endsWithConsonant || hasDiph) {
        fromEnd = 2;
        clueNote = hasDiph ? 'paenultima çiftsesli (uzun)' : 'paenultima kapalı hece (ağır)';
        expl = `${syllables.join('-')} — Sondan 2. hece (“${pen}”) ${hasDiph ? 'çiftsesli taşıdığı' : 'ünsüzle kapanıp ağır olduğu'} için vurgu paenultima’dadır!`;
      } else {
        // Açık paenultima: yalnızca açıkça makronlu/kısalığı kesin morfolojik ekleri al!
        const wLow = plain.toLowerCase();
        if (/(arum|orum|abam|abas|abat|ebam|ebas|ebat|iebam|iebas|iebat|amus|atis|emus|etis|imus|itis)$/.test(wLow)) {
          // -ĭmus/-ĭtis 3. grupta kısa olabileceği için hariç tut, sadece 100% uzun -ārum/-ōrum/-ābam/-ēbam/-āmus/-ēmus!
          if (/(arum|orum|abam|abas|abat|ebam|ebas|ebat|amus|atis|emus|etis)$/.test(wLow)) {
            fromEnd = 2;
            clueNote = 'paenultima uzun çekim eki';
            expl = `${syllables.join('-')} — Sondan 2. hecedeki uzun ek (-ā-/-ē-/-ō-) yüzünden vurgu paenultima’dadır!`;
          } else {
            return;
          }
        } else if (/(tia|nia|ria|lia|cia|ium|ius|culus|culum|cula|tudo|bimus|bitis|bamus|batis|ibus)$/.test(wLow)) {
          if (/(bamus|batis)$/.test(wLow)) {
            fromEnd = 2;
            clueNote = '-bā- eki uzun';
            expl = `${syllables.join('-')} — Imperfectum -bā- eki uzun olduğu için vurgu paenultima’dadır!`;
          } else {
            fromEnd = 3;
            clueNote = 'paenultima kısa ve açık';
            expl = `${syllables.join('-')} — Sondan 2. hece (“${pen}”) kısa ve açık olduğu için vurgu sondan 3. heceye (antepaenultima) gider!`;
          }
        } else {
          return;
        }
      }
    }

    const stressSylIdx = syllables.length - fromEnd;
    const stressCharIdx = findVowelCharIndexInSyl(plain, syllables, stressSylIdx);
    seen.add(key);

    list.push({
      id: `lstr_${sid++}`,
      plainWord: plain,
      syllables,
      stressCharIdx,
      stressSylIdx,
      clue: `${meaningTr.split(';')[0].trim().slice(0, 52)} · ${clueNote}`,
      meaningTr: meaningTr.split(';')[0].trim().slice(0, 58),
      ruleExplanation: expl,
      examPeriod: ep,
    });
  };

  // Önce tüm 497 sözlük başlığını ve ardından tüm çekim çeşitlerini tara
  for (const d of LATIN_DICTIONARY) {
    addWord(d.headword, d.meaningTr, d.examPeriod);
  }
  for (const inf of getAllLatinInflectionExercises()) {
    addWord(inf.targetForm, `${inf.meaningTr} (${inf.formPrompt})`, inf.examPeriod);
  }

  cachedStress = list;
  return list;
}

/* ============================================================
   LATİNCE HECELEME HAVUZU (TÜM ÇOK HECELİ KELİME & ÇEŞİTLER)
   ============================================================ */

let cachedLatinSyls: LatinSyllableExercise[] | null = null;

export function getAllLatinSyllableExercises(): LatinSyllableExercise[] {
  if (cachedLatinSyls) return cachedLatinSyls;

  const list: LatinSyllableExercise[] = [];
  const seen = new Set<string>();
  let sid = 1;

  const add = (w: string, meaningTr: string, ep: LatinExamPeriod) => {
    const plain = stripLatinMacrons(w);
    const key = plain.toLowerCase();
    if (seen.has(key) || !/^[a-zA-Z]+$/.test(plain) || plain.length < 3) return;
    const res = syllabifyLatin(plain);
    if (res.syllables.length < 2) return;
    seen.add(key);
    list.push({
      id: `lsyl_${sid++}`,
      word: plain,
      syllables: res.syllables,
      meaningTr: meaningTr.split(';')[0].trim().slice(0, 62),
      examPeriod: ep,
      ruleTip: res.ruleTip,
    });
  };

  for (const d of LATIN_DICTIONARY) {
    add(d.headword, d.meaningTr, d.examPeriod);
  }
  for (const inf of getAllLatinInflectionExercises()) {
    add(inf.targetForm, `${inf.meaningTr} (${inf.formPrompt})`, inf.examPeriod);
  }

  cachedLatinSyls = list;
  return list;
}
