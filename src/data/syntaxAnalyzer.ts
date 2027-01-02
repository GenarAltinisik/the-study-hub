import { DICTIONARY, normalizeGreek } from './dictionary';
import {
  EXACT_LEXICON,
  NORM_LEXICON,
  cleanSurface,
  stripDiacritics,
  type GramCase,
  type GramGender,
  type GramNum,
  type LexFormInfo,
} from './syntaxLexicon';
import type {
  AnalyzedSentence,
  ClauseRole,
  DictEntry,
  ReadingSentence,
  SyntaxLink,
  SyntaxToken,
} from './types';

export const ROLE_META: Record<
  ClauseRole,
  { label: string; short: string; color: string; desc: string }
> = {
  ozne: { label: 'Subiectum (Özne)', short: 'SUBIECTUM', color: '#34d399', desc: 'Eylemi yapan kişi veya nesne (Casus Nominativus)' },
  yuklem: { label: 'Praedicatum (Yüklem)', short: 'PRAEDICATUM', color: '#fb7185', desc: 'Praedicatum verbale (fiil), Verbum copulativum (bağ fiil) veya Infinitivus' },
  nesne: { label: 'Obiectum directum (Düz Tümleç)', short: 'OBIECTUM DIR.', color: '#f472b6', desc: 'Geçişli fiilin doğrudan nesnesi (Casus Accusativus)' },
  artikel: { label: 'Articulus (Tanımlık)', short: 'ARTICULUS', color: '#c084fc', desc: 'İsmin genus, numerus ve casus’unu gösteren tanımlık' },
  sifat: { label: 'Adiectivum / Nomen praed.', short: 'ADIECTIVUM', color: '#e879f9', desc: 'İsmi niteleyen sıfat (Adiectivum) veya isim yüklemi (Nomen praedicativum)' },
  kalip: { label: 'Coniunctio (Bağlaç / Kalıp)', short: 'CONIUNCTIO', color: '#2dd4bf', desc: 'Cümleleri veya çift yapıları (μὲν…δέ, τὲ…καί, et…et) bağlar' },
  edat: { label: 'Praepositio (Edat)', short: 'PRAEPOSITIO', color: '#86efac', desc: 'Önüne geldiği isme belirli bir casus vererek yer/yön/ilişki kurar' },
  yer_yon: { label: 'Obiectum ind. / Complementum', short: 'COMPLEMENTUM', color: '#a78bfa', desc: 'Dolaylı tümleç (Obiectum indirectum), Genetivus veya yer/araç tümleci' },
  zarf: { label: 'Adverbium / Negatio', short: 'ADVERBIUM', color: '#a3e635', desc: 'Zarf (Adverbium) veya olumsuzluk edatı (Negatio)' },
  seslenme: { label: 'Vocativus (Seslenme)', short: 'VOCATIVUS', color: '#fda4af', desc: 'Doğrudan hitap (Casus Vocativus)' },
};

const CASE_TR: Record<GramCase, string> = {
  nom: 'Nominativus',
  gen: 'Genetivus',
  dat: 'Dativus',
  acc: 'Accusativus',
  voc: 'Vocativus',
};
const GENDER_TR: Record<GramGender, string> = { m: 'masc.', f: 'fem.', n: 'neut.' };
const NUM_TR: Record<GramNum, string> = { sg: 'sg.', pl: 'pl.' };

const POSTPOSITIVES = new Set(['μεν', 'δε', 'δ’', 'ουν', 'γαρ', 'τε', 'τ’']);
const COPULA_VERBS = new Set(['εστι', 'εστιν', 'ειμι', 'ει', 'εισιν', 'ισθι']);
const NEGATIONS = new Set(['ου', 'ουκ', 'ουχ', 'ουκετι', 'μη', 'μηκετι']);
const INTRANSITIVE_LEMMAS = new Set([
  'εἰμί', 'πάρειμι', 'ἄπειμι', 'ὀκνέω', 'χαίρω', 'κάμνω', 'βαδίζω', 'βαίνω',
  'εἰσβαίνω', 'καταβαίνω', 'σπεύδω', 'καθεύδω', 'ἐλθέ', 'ἐπανέρχομαι',
  'συλλαμβάνω', 'ἀκολουθέω', 'μένω', 'προσχωρέω', 'πταίω', 'πίπτω', 'στενάζω',
  'φλυαρέω', 'καθίζω', 'δειπνέω', 'πονέω', 'καταδύνω', 'ἀνατέλλω', 'ἥκω',
  'εἶμι (ἰέναι)', 'εἶμι (ἴθι)', 'ἐπανιέναι', 'τρέχω', 'ὑλακτέω', 'φεύγω',
  'βοάω', 'ἀθυμέω', 'πλέω', 'φημί', 'βλέπω',
]);

// Sözlük hızlı arama indeksi (headword normalize -> DictEntry)
const DICT_BY_LEMMA = new Map<string, DictEntry>();
for (const d of DICTIONARY) {
  const key = normalizeGreek(d.headword.split(',')[0].trim());
  if (!DICT_BY_LEMMA.has(key) || d.inFinalExam) {
    DICT_BY_LEMMA.set(key, d);
  }
}

function lookupDict(lemma: string, clean: string): DictEntry | undefined {
  const base = normalizeGreek(lemma.split(',')[0].split('(')[0].trim());
  return DICT_BY_LEMMA.get(base) || DICT_BY_LEMMA.get(normalizeGreek(clean));
}

function formatCaseInfo(info: LexFormInfo, effectiveCase?: GramCase): string | undefined {
  if (info.verbInfo) return info.verbInfo;
  const c = effectiveCase || info.case;
  if (!c) return undefined;
  const parts: string[] = [];
  if (info.gender) parts.push(GENDER_TR[info.gender]);
  if (info.num) parts.push(NUM_TR[info.num]);
  parts.push(CASE_TR[c]);
  return parts.join(' · ');
}

interface InternalToken {
  idx: number;
  display: string;
  clean: string;
  norm: string;
  info: LexFormInfo;
  effCase?: GramCase;
  effGender?: GramGender;
  effNum?: GramNum;
  /** Noktalama sonrası yeni cümlecik/cümle mi başlıyor? */
  endsStrong: boolean;
  endsComma: boolean;
  clauseId: number;
  governedByPrep?: number;
  linkedNounIdx?: number; // for articles
  isPronominalArticle?: boolean;
}

function resolveLex(clean: string, norm: string): LexFormInfo {
  if (EXACT_LEXICON[clean]) return EXACT_LEXICON[clean];
  if (NORM_LEXICON[norm]) return NORM_LEXICON[norm];
  // Fallback for unexpected elided/capitalized forms
  const lowerClean = clean.toLowerCase();
  if (EXACT_LEXICON[lowerClean]) return EXACT_LEXICON[lowerClean];
  return {
    lemma: clean,
    meaningTr: clean,
    kind: 'noun',
    examFlag: 'extra',
  };
}

function casesMatch(a: InternalToken, b: InternalToken): boolean {
  const ca = a.effCase;
  const cb = b.effCase;
  if (!ca || !cb) return false;
  // Nötr kelimelerde nom ve acc biçimsel olarak aynıdır!
  const caseOk =
    ca === cb ||
    ((a.effGender === 'n' || b.effGender === 'n') &&
      (ca === 'nom' || ca === 'acc') &&
      (cb === 'nom' || cb === 'acc'));
  if (!caseOk) return false;

  // Sayı uyumu
  if (a.effNum && b.effNum && a.effNum !== b.effNum) return false;

  // Cinsiyet uyumu (τοῦ, τῷ, τῶν, τοῖς hem eril hem nötr olabilir!)
  if (a.effGender && b.effGender) {
    if (a.effGender === b.effGender) return true;
    const ambigArticle =
      a.info.kind === 'article' &&
      (a.norm === 'του' || a.norm === 'τω' || a.norm === 'των' || a.norm === 'τοις');
    if (ambigArticle && (b.effGender === 'm' || b.effGender === 'n' || a.norm === 'των')) {
      return true;
    }
    // 2 bitimli sıfatlar (ἵλεως, ἀργός vb.) eril/dişil aynıdır
    if (a.norm === 'ιλεως' || b.norm === 'ιλεως') return true;
    return false;
  }
  return true;
}

const CACHE = new Map<string, AnalyzedSentence>();

export function analyzeSentence(sentence: ReadingSentence): AnalyzedSentence {
  const cached = CACHE.get(sentence.id);
  if (cached) return cached;

  const rawWords = sentence.greek.trim().split(/\s+/).filter(Boolean);
  let clauseId = 0;

  const toks: InternalToken[] = rawWords.map((display, idx) => {
    const clean = cleanSurface(display);
    const norm = stripDiacritics(clean);
    const info = resolveLex(clean, norm);
    const endsStrong = /[.;·]”?"?\)?$/.test(display);
    const endsComma = /,["”)]?$/.test(display);

    const t: InternalToken = {
      idx,
      display,
      clean,
      norm,
      info,
      effCase: info.case,
      effGender: info.gender,
      effNum: info.num,
      endsStrong,
      endsComma,
      clauseId,
    };

    if (endsStrong) {
      clauseId++;
    }
    return t;
  });

  // ------------------------------------------------------------
  // 1) Nötr nom/acc bağlamsal düzeltmesi (örn. τὸ πλοῖόν ἐστιν, τὸ ἄροτρον, τὰ πρόβατα)
  // ------------------------------------------------------------
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    if (t.effGender === 'n' && (t.norm === 'το' || t.norm === 'τα' || t.info.kind === 'noun')) {
      // Eğer hemen önünde (veya 1 postpositive arayla) edat varsa kesinlikle acc/dat/gen!
      const prev1 = toks[i - 1];
      const prev2 = toks[i - 2];
      const prepBefore =
        (prev1 && prev1.info.kind === 'prep') ||
        (prev2 && prev2.info.kind === 'prep' && POSTPOSITIVES.has(prev1?.norm || ''));
      if (prepBefore) {
        t.effCase = 'acc';
        continue;
      }
      // πλοῖον "gemi" — "εἰς τὸ πλοῖον" dışında hep öznedir!
      if (t.norm === 'πλοιον') {
        const beforeArt = prev1?.norm === 'το' ? toks[i - 2] : prev1;
        const beforeArt2 = prev1?.norm === 'το' && POSTPOSITIVES.has(toks[i - 2]?.norm || '') ? toks[i - 3] : undefined;
        const isAfterPrep =
          beforeArt?.info.kind === 'prep' ||
          beforeArt2?.info.kind === 'prep' ||
          (prev1 && POSTPOSITIVES.has(prev1.norm) && toks[i - 2]?.norm === 'το' && toks[i - 3]?.info.kind === 'prep');
        t.effCase = isAfterPrep ? 'acc' : 'nom';
        if (t.effCase === 'nom') {
          // Arkasındaki veya önündeki nötr artikeli de nom yap
          for (let k = i - 1; k >= Math.max(0, i - 3); k--) {
            if (toks[k].norm === 'το') {
              toks[k].effCase = 'nom';
              break;
            }
          }
        }
      }
    }
    // ὦ βόες / ὦ γυναῖκες → vocativus!
    if (t.info.kind === 'voc_mark' && toks[i + 1]) {
      toks[i + 1].effCase = 'voc';
      if (toks[i + 2] && (toks[i + 2].info.kind === 'adj' || toks[i + 2].info.kind === 'noun') && toks[i + 2].effCase === 'voc') {
        toks[i + 2].effCase = 'voc';
      }
    }
  }

  const links: SyntaxLink[] = [];
  const addedKeys = new Set<string>();
  const addLink = (l: Omit<SyntaxLink, 'id'>) => {
    if (l.from === l.to || l.from < 0 || l.to < 0 || l.from >= toks.length || l.to >= toks.length) return;
    const key = `${l.type}:${Math.min(l.from, l.to)}-${Math.max(l.from, l.to)}`;
    if (addedKeys.has(key)) return;
    addedKeys.add(key);
    links.push({ ...l, id: `lnk_${links.length}_${l.from}_${l.to}` });
  };

  // ------------------------------------------------------------
  // 2) ARTİKEL ⟶ İSİM (Genitive sandviç + postpositivum atlamalı!)
  // ------------------------------------------------------------
  // Sağdan sola değil soldan sağa, fakat iç içe sandviç (τὸν [τοῦ Δικαιοπόλιδος] πόδα) için
  // önce yakındaki genitivus çiftleri (τοῦ Δικαιοπόλιδος), sonra dıştaki artikel (τὸν ⟶ πόδα)!
  const claimedNouns = new Set<number>();

  // Geçiş A: Doğrudan veya sadece postpositivum/sıfat arayla eşleşen artikeller (sandviçin içini önce bağlar!)
  const tryMatchArticle = (i: number, allowSandwich: boolean) => {
    const art = toks[i];
    if (art.info.kind !== 'article' || art.linkedNounIdx !== undefined) return;
    const maxLook = allowSandwich ? 6 : 4;
    for (let j = i + 1; j < Math.min(toks.length, i + 1 + maxLook); j++) {
      const cand = toks[j];
      if (toks[j - 1].endsStrong) break;
      if (cand.info.kind === 'verb' || cand.info.kind === 'inf') {
        if (!allowSandwich) break;
        // Bir fiil araya girdiyse (ör. τήν τ’ οἰκίᾱν ... değil, fiil direkt artikelden sonraysa) artikel zamirdir!
        break;
      }
      if (POSTPOSITIVES.has(cand.norm)) continue;
      if (cand.info.kind === 'article') {
        if (!allowSandwich) break;
        // İçeride başka bir artikel var (ör. τὸν [τοῦ Δικαιοπόλιδος] πόδα) — iç sandviçi atlayıp devam et!
        continue;
      }
      if (cand.info.kind === 'adj') {
        // Bazen artikel + sıfat isimleşir (τῇ δὲ ὑστεραίᾳ gibi, ama ὑστεραίᾳ zaten noun olarak kayıtlı)
        continue;
      }
      if ((cand.info.kind === 'noun' || cand.info.kind === 'proper') && !claimedNouns.has(j)) {
        if (casesMatch(art, cand)) {
          art.linkedNounIdx = j;
          claimedNouns.add(j);
          // Sandviç içindeki genitivus varsa tamlayan bağı ekle!
          if (allowSandwich && j > i + 1) {
            for (let mid = i + 1; mid < j; mid++) {
              if (
                (toks[mid].info.kind === 'noun' || toks[mid].info.kind === 'proper') &&
                toks[mid].effCase === 'gen'
              ) {
                addLink({
                  from: mid,
                  to: j,
                  type: 'tamlayan',
                  label: 'Genetivus',
                  detail: `“${toks[mid].clean}” (Genetivus) araya sandviç gibi girip “${cand.clean}” isminin kime ait olduğunu bildiriyor!`,
                  color: '#a78bfa',
                });
              }
            }
          }
          const spanLabel =
            j - i > 2
              ? `Articulus → Subst. (${CASE_TR[cand.effCase || 'nom']})`
              : 'Articulus → Substantivum';
          addLink({
            from: i,
            to: j,
            type: 'artikel_isim',
            label: spanLabel,
            detail: `“${art.clean}” (Articulus), “${cand.clean}” (${cand.info.meaningTr}) ismine cinsiyet, sayı ve hâl bakımından bağlıdır.`,
            color: '#c084fc',
          });
          return;
        }
      }
    }
  };

  for (let i = 0; i < toks.length; i++) tryMatchArticle(i, false);
  for (let i = 0; i < toks.length; i++) tryMatchArticle(i, true);

  // Eşleşmeyen yalın artikeller ("ὁ δέ", "οἱ δέ", "αἱ δέ") → zamirleşmiş özne!
  for (const t of toks) {
    if (t.info.kind === 'article' && t.linkedNounIdx === undefined) {
      t.isPronominalArticle = true;
    }
  }

  // ------------------------------------------------------------
  // 3) KALIPLAR (μὲν ⇄ δέ, τὲ ⇄ καί, οὔτε ⇄ οὔτε, καὶ ⇄ καί, οὐ…ἀλλά, οὕτω…ὥστε, ἐν ᾧ, ἐν νῷ)
  // ------------------------------------------------------------
  // μὲν ⇄ δέ (yakın eşleştirme — stack/queue ile her μὲν en yakın sonraki δέ/δ’ ile bağlanır!)
  const usedDe = new Set<number>();
  for (let i = 0; i < toks.length; i++) {
    if (toks[i].norm === 'μεν') {
      for (let j = i + 1; j < toks.length; j++) {
        if ((toks[j].norm === 'δε' || toks[j].norm === 'δ’') && !usedDe.has(j)) {
          usedDe.add(j);
          addLink({
            from: i,
            to: j,
            type: 'kalip',
            label: 'μὲν ⇄ δέ kalıbı',
            detail: 'İki düşünceyi veya kişiyi karşılaştırıp dengeler: “Bir yandan … öte yandan / … ise …”',
            color: '#2dd4bf',
            dashed: true,
            bidirectional: true,
          });
          break;
        }
      }
    }
  }

  // τὲ / τ’ ⇄ καί
  const usedKai = new Set<number>();
  for (let i = 0; i < toks.length; i++) {
    if (toks[i].norm === 'τε' || toks[i].norm === 'τ’') {
      for (let j = i + 1; j < Math.min(toks.length, i + 7); j++) {
        if (toks[j].norm === 'και' && !usedKai.has(j)) {
          usedKai.add(j);
          addLink({
            from: i,
            to: j,
            type: 'kalip',
            label: 'τὲ ⇄ καί (hem…hem)',
            detail: 'Çift bağlaç kalıbı: “hem … hem de …” (τε enklitik olduğu için ilk ögenin arkasına girer).',
            color: '#2dd4bf',
            dashed: true,
            bidirectional: true,
          });
          break;
        }
      }
    }
  }

  // οὔτε ⇄ οὔτε
  for (let i = 0; i < toks.length; i++) {
    if (toks[i].norm === 'ουτε') {
      for (let j = i + 1; j < toks.length; j++) {
        if (toks[j].norm === 'ουτε') {
          addLink({
            from: i,
            to: j,
            type: 'kalip',
            label: 'οὔτε ⇄ οὔτε (ne…ne)',
            detail: 'Çift olumsuz bağlaç: “ne … ne de …”',
            color: '#2dd4bf',
            dashed: true,
            bidirectional: true,
          });
          i = j;
          break;
        }
      }
    }
  }

  // καὶ … καὶ (cümle/öge başında "hem ... hem de ..." — ör. καὶ ὁ Δικαιόπολις καὶ ὁ κυβερνήτης)
  for (let i = 0; i < toks.length; i++) {
    if (toks[i].norm === 'και' && !usedKai.has(i)) {
      const atStart = i === 0 || toks[i - 1].endsStrong;
      if (atStart) {
        for (let j = i + 2; j < Math.min(toks.length, i + 6); j++) {
          if (toks[j].norm === 'και' && !usedKai.has(j)) {
            usedKai.add(i);
            usedKai.add(j);
            addLink({
              from: i,
              to: j,
              type: 'kalip',
              label: 'καὶ ⇄ καί (hem…hem)',
              detail: 'İkili vurgulu bağlaç: “hem … hem de …”',
              color: '#2dd4bf',
              dashed: true,
              bidirectional: true,
            });
            break;
          }
        }
      }
    }
  }

  // οὐ(κ/χ)/οὐκέτι/μή/μηκέτι ⇄ ἀλλά/ἀλλ’ (aynı cümlede karşıtlık)
  for (let i = 0; i < toks.length; i++) {
    if (NEGATIONS.has(toks[i].norm)) {
      for (let j = i + 1; j < Math.min(toks.length, i + 7); j++) {
        if (toks[j - 1].endsStrong) break;
        if (toks[j].norm === 'αλλα' || toks[j].norm === 'αλλ’') {
          addLink({
            from: i,
            to: j,
            type: 'kalip',
            label: 'olumsuz ⇄ ἀλλά',
            detail: `“${toks[i].clean} … ${toks[j].clean}” karşıtlık kurar: “… değil, aksine / tersine …”`,
            color: '#2dd4bf',
            dashed: true,
            bidirectional: true,
          });
          break;
        }
      }
    }
  }

  // οὕτω ⇄ ὥστε
  for (let i = 0; i < toks.length; i++) {
    if (toks[i].norm === 'ουτω') {
      for (let j = i + 1; j < Math.min(toks.length, i + 8); j++) {
        if (toks[j].norm === 'ωστε') {
          addLink({
            from: i,
            to: j,
            type: 'kalip',
            label: 'οὕτω ⇄ ὥστε',
            detail: 'Sonuç kalıbı: “o kadar … ki …”',
            color: '#2dd4bf',
            dashed: true,
            bidirectional: true,
          });
          break;
        }
      }
    }
  }

  // ἐν ᾧ / ἐν νῷ / ἐν τούτῳ kalıpları
  for (let i = 0; i < toks.length - 1; i++) {
    if (toks[i].norm === 'εν') {
      const next = toks[i + 1];
      const next2 = toks[i + 2];
      if (next.clean === 'ᾧ') {
        addLink({
          from: i,
          to: i + 1,
          type: 'kalip',
          label: 'ἐν ᾧ (-iken)',
          detail: 'Zaman kalıbı: “ἐν ᾧ” = “… iken, … sırasında”.',
          color: '#2dd4bf',
        });
        toks[i + 1].governedByPrep = i;
      } else if (next.norm === 'νω') {
        addLink({
          from: i,
          to: i + 1,
          type: 'kalip',
          label: 'ἐν νῷ (niyetli)',
          detail: 'Deyim: “ἐν νῷ ἔχω + mastar” = “… yapmaya niyetli olmak / planlamak”.',
          color: '#2dd4bf',
        });
        toks[i + 1].governedByPrep = i;
      } else if (next.norm === 'τουτω' || (POSTPOSITIVES.has(next.norm) && next2?.norm === 'τουτω')) {
        const target = next.norm === 'τουτω' ? i + 1 : i + 2;
        addLink({
          from: i,
          to: target,
          type: 'kalip',
          label: 'ἐν τούτῳ (bu sırada)',
          detail: 'Zaman deyimi: “bu sırada / o esnada”.',
          color: '#2dd4bf',
        });
        toks[target].governedByPrep = i;
      }
    }
  }

  // ------------------------------------------------------------
  // 4) EDAT ⟶ İSİM / ZAMİR (+ HÂL) & ὦ ⟶ SESLENME
  // ------------------------------------------------------------
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    if (t.info.kind === 'prep' || t.norm === 'αμα') {
      // ἐν ᾧ / ἐν νῷ / ἐν τούτῳ zaten bağlandıysa tekrar bağlama
      if (t.norm === 'εν' && (toks[i + 1]?.clean === 'ᾧ' || toks[i + 1]?.norm === 'νω' || toks[i + 1]?.norm === 'τουτω' || toks[i + 2]?.norm === 'τουτω')) {
        continue;
      }
      const allowed = t.info.prepCase || ['acc', 'dat', 'gen'];
      for (let j = i + 1; j < Math.min(toks.length, i + 6); j++) {
        if (toks[j - 1].endsStrong) break;
        const cand = toks[j];
        if (POSTPOSITIVES.has(cand.norm)) continue;
        if (cand.info.kind === 'article') {
          // Eğer bu artikelin zaten bağlı olduğu isim varsa doğrudan o isme bağla (sandviç bile olsa!)
          if (cand.linkedNounIdx !== undefined) {
            const head = toks[cand.linkedNounIdx];
            if (!head.effCase || allowed.includes(head.effCase)) {
              head.governedByPrep = i;
              const caseTag = head.effCase ? `+${head.effCase.toUpperCase()}` : '';
              addLink({
                from: i,
                to: head.idx,
                type: 'edat_hal',
                label: `${t.clean} ${caseTag}`,
                detail: `“${t.clean}” edatı “${head.clean}” ismini ${CASE_TR[head.effCase || 'acc']} hâline sokar (${t.info.prepLabel || t.info.meaningTr}).`,
                color: '#86efac',
              });
              break;
            }
          }
          continue;
        }
        if (
          (cand.info.kind === 'noun' ||
            cand.info.kind === 'proper' ||
            cand.info.kind === 'pron' ||
            (t.norm === 'δι’' && cand.norm === 'ολιγου')) &&
          (!cand.effCase || allowed.includes(cand.effCase))
        ) {
          cand.governedByPrep = i;
          const caseTag = cand.effCase ? `+${cand.effCase.toUpperCase()}` : '';
          addLink({
            from: i,
            to: j,
            type: 'edat_hal',
            label: `${t.clean} ${caseTag}`,
            detail: `“${t.clean}” edatı “${cand.clean}” sözcüğünü ${CASE_TR[cand.effCase || 'acc']} hâlinde yönetir (${t.info.prepLabel || t.info.meaningTr}).`,
            color: '#2dd4bf',
          });
          break;
        }
      }
    } else if (t.info.kind === 'voc_mark' && toks[i + 1]) {
      const target = toks[i + 1];
      addLink({
        from: i,
        to: target.idx,
        type: 'edat_hal',
        label: 'Vocativus',
        detail: `“ὦ” (Interiectio) seslenme ünlemi “${target.clean}” (Vocativus) hitabını işaretler.`,
        color: '#fda4af',
      });
    }
  }

  // ------------------------------------------------------------
  // 5) SIFAT / ORTAÇ ⟶ İSİM (Hem tamlama hem yüklem sıfatı!)
  // ------------------------------------------------------------
  for (let i = 0; i < toks.length; i++) {
    const adj = toks[i];
    if (adj.info.kind !== 'adj' && adj.info.kind !== 'part') continue;
    // δυνατόν / ῥᾴδιον mastar tetikleyicisi → isim değil mastara bağlanır!
    if (adj.info.triggersInf) continue;

    // Aynı clauseId içinde, önce yakın mesafedeki uyumlu ismi ara
    let bestIdx = -1;
    let bestDist = 999;
    let isPredicative = false;

    for (let j = 0; j < toks.length; j++) {
      if (j === i) continue;
      const cand = toks[j];
      if (cand.clauseId !== adj.clauseId) continue;
      if (cand.info.kind !== 'noun' && cand.info.kind !== 'proper' && cand.info.kind !== 'pron') continue;
      if (cand.info.kind === 'pron' && cand.norm !== 'εγω' && cand.norm !== 'συ') continue;
      if (!casesMatch(adj, cand)) continue;

      const dist = Math.abs(j - i);
      // Virgül aşmayan yakın eşleşmelere öncelik ver
      let crossesComma = false;
      const lo = Math.min(i, j);
      const hi = Math.max(i, j);
      for (let k = lo; k < hi; k++) {
        if (toks[k].endsComma) crossesComma = true;
      }
      const score = dist + (crossesComma ? 12 : 0);
      if (score < bestDist && dist <= 7) {
        bestDist = score;
        bestIdx = j;
        // Arada veya aynı cümlecikte εἰμί varsa ve sıfat artikel dışında kalıyorsa yüklem sıfatıdır!
        let hasCopula = false;
        for (let k = 0; k < toks.length; k++) {
          if (toks[k].clauseId === adj.clauseId && COPULA_VERBS.has(toks[k].norm)) {
            hasCopula = true;
            break;
          }
        }
        const nounArtIdx = toks.findIndex((x) => x.linkedNounIdx === j);
        const insideArticleSandwich = nounArtIdx >= 0 && i > nounArtIdx && i < j;
        isPredicative =
          !insideArticleSandwich &&
          adj.effCase === 'nom' &&
          (hasCopula || (nounArtIdx >= 0 && (i < nounArtIdx || i > j)));
      }
    }

    if (bestIdx >= 0) {
      const target = toks[bestIdx];
      addLink({
        from: i,
        to: bestIdx,
        type: 'sifat_isim',
        label:
          adj.info.kind === 'part'
            ? 'Participium → Subiectum'
            : isPredicative
            ? 'Nomen praedicativum → Subiectum'
            : 'Adiectivum → Substantivum',
        detail: isPredicative
          ? `“${adj.clean}” (${adj.info.meaningTr}) artikelin dışında durarak “${target.clean}” (Subiectum) öznesinin Nomen praedicativum’u olur!`
          : `“${adj.clean}” (${adj.info.meaningTr}) sıfatı, “${target.clean}” (${target.info.meaningTr}) ismini hâl, sayı ve cinsiyet uyumuyla niteler.`,
        color: '#e879f9',
      });
    }
  }

  // ------------------------------------------------------------
  // 6) MASTAR TETİKLEYİCİ ⟶ MASTAR (-ειν / -ᾶν / -εῖν / -οῦν / ἰέναι)
  // ------------------------------------------------------------
  for (let i = 0; i < toks.length; i++) {
    if (toks[i].info.kind === 'inf') {
      // Aynı cümlecikte en yakın mastar tetikleyiciyi bul
      let bestTrig = -1;
      let bestD = 99;
      for (let j = 0; j < toks.length; j++) {
        if (toks[j].clauseId !== toks[i].clauseId) continue;
        if (toks[j].info.triggersInf) {
          const d = Math.abs(i - j);
          if (d < bestD && d <= 8) {
            bestD = d;
            bestTrig = j;
          }
        }
      }
      if (bestTrig >= 0) {
        addLink({
          from: bestTrig,
          to: i,
          type: 'mastar',
          label: 'Infinitivus',
          detail: `“${toks[bestTrig].clean}” yapısı “${toks[i].clean}” (${toks[i].info.meaningTr}) mastarını (Infinitivus) yönetir!`,
          color: '#fb923c',
          dashed: true,
        });
      }
    }
  }

  // ------------------------------------------------------------
  // 7) ÖZNE ⟶ YÜKLEM & YÜKLEM ⟶ NESNE (Cümlecik içi çekirdek bağlar)
  // ------------------------------------------------------------
  // Alt cümlecikleri noktalama + güçlü bağlaç sınırlarıyla böl (hem okunabilir hem isabetli)
  let subClause = 0;
  const subClauseOf: number[] = [];
  for (let i = 0; i < toks.length; i++) {
    if (
      i > 0 &&
      (toks[i - 1].endsStrong ||
        toks[i - 1].endsComma ||
        toks[i].norm === 'αλλα' ||
        toks[i].norm === 'αλλ’' ||
        toks[i].norm === 'οτι' ||
        toks[i].norm === 'ωστε')
    ) {
      subClause++;
    }
    subClauseOf.push(subClause);
  }

  // Her doğrudan nesneyi (edat altında OLMAYAN acc. isim/zamir) en yakın geçişli fiile / mastara bağla!
  for (let j = 0; j < toks.length; j++) {
    const obj = toks[j];
    if (obj.governedByPrep !== undefined) continue;
    if (obj.effCase !== 'acc') continue;
    if (obj.info.kind !== 'noun' && obj.info.kind !== 'proper' && obj.info.kind !== 'pron') continue;
    if (obj.norm === 'τι') {
      // τί sadece geçişli bir fiile hemen komşuysa nesne olur (τί ὁρᾷ / τί ποιεῖς / τί λέγεις)
      const nxt = toks[j + 1];
      if (!nxt || (nxt.info.kind !== 'verb' && nxt.info.kind !== 'inf') || INTRANSITIVE_LEMMAS.has(nxt.info.lemma)) {
        continue;
      }
    }

    let bestVerb = -1;
    let bestScore = 999;
    for (let i = 0; i < toks.length; i++) {
      const v = toks[i];
      if (v.clauseId !== obj.clauseId) continue;
      if (v.info.kind !== 'verb' && v.info.kind !== 'inf') continue;
      if (INTRANSITIVE_LEMMAS.has(v.info.lemma)) continue;
      const dist = Math.abs(j - i);
      if (dist > 6) continue;
      // Arada başka bir geçişli fiil veya güçlü sınır varsa cezalandır
      let penalty = subClauseOf[j] === subClauseOf[i] ? 0 : 10;
      const lo = Math.min(i, j);
      const hi = Math.max(i, j);
      for (let k = lo + 1; k < hi; k++) {
        if ((toks[k].info.kind === 'verb' || toks[k].info.kind === 'inf') && !INTRANSITIVE_LEMMAS.has(toks[k].info.lemma)) {
          penalty += 15;
        }
        if (toks[k].norm === 'αλλα' || toks[k].norm === 'αλλ’') {
          penalty += 20;
        }
      }
      const score = dist + penalty;
      if (score < bestScore) {
        bestScore = score;
        bestVerb = i;
      }
    }
    if (bestVerb >= 0 && bestScore < 16) {
      const v = toks[bestVerb];
      addLink({
        from: bestVerb,
        to: j,
        type: 'yuklem_nesne',
        label: 'Praedicatum → Obiectum dir.',
        detail: `“${v.clean}” (${v.info.meaningTr}) eyleminin Obiectum directum’u (Accusativus): “${obj.clean}” (${obj.info.meaningTr}).`,
        color: '#f472b6',
      });
    }
  }

  // Her ana fiil için aynı alt cümlecikteki ana özneyi (nom. isim/özel isim/zamir/zamirleşmiş artikel) bağla
  for (let i = 0; i < toks.length; i++) {
    const v = toks[i];
    if (v.info.kind !== 'verb' || v.norm === 'φησιν') continue;
    let bestSubj = -1;
    let bestD = 99;
    for (let j = 0; j < toks.length; j++) {
      if (j === i) continue;
      const cand = toks[j];
      if (subClauseOf[j] !== subClauseOf[i]) continue;
      if (cand.governedByPrep !== undefined) continue;
      const isSubjectCandidate =
        (cand.effCase === 'nom' &&
          (cand.info.kind === 'noun' || cand.info.kind === 'proper' || cand.info.kind === 'pron')) ||
        (cand.isPronominalArticle && cand.effCase === 'nom');
      if (!isSubjectCandidate) continue;
      const d = Math.abs(j - i);
      if (d < bestD && d <= 6) {
        bestD = d;
        bestSubj = j;
      }
    }
    if (bestSubj >= 0) {
      addLink({
        from: bestSubj,
        to: i,
        type: 'ozne_yuklem',
        label: 'Subiectum → Praedicatum',
        detail: `“${toks[bestSubj].clean}” (Subiectum), “${v.clean}” (${v.info.meaningTr}, Praedicatum) ile kişi ve sayı bakımından uyumludur!`,
        color: '#34d399',
      });
    }
  }

  // Yüklem sıfatı (Nomen praedicativum) bağlantısı taşıyan token indekslerini belirle
  const predNomIndices = new Set<number>();
  for (const l of links) {
    if (l.type === 'sifat_isim' && (l.label.startsWith('Nomen') || l.label.startsWith('Yüklem'))) {
      predNomIndices.add(l.from);
    }
  }

  // ------------------------------------------------------------
  // 8) Her kelime için son SyntaxToken nesnesini oluştur
  // ------------------------------------------------------------
  const syntaxTokens: SyntaxToken[] = toks.map((t) => {
    const dict = lookupDict(t.info.lemma, t.clean);

    let role: ClauseRole = 'zarf';
    let customLabel: string | undefined;

    if (t.info.kind === 'article') {
      role = t.isPronominalArticle ? 'ozne' : 'artikel';
      customLabel = t.isPronominalArticle ? 'SUBIECTUM' : 'ARTICULUS';
    } else if (t.info.kind === 'verb' || t.info.kind === 'inf') {
      role = 'yuklem';
      if (t.info.kind === 'inf') customLabel = 'INFINITIVUS';
      else if (COPULA_VERBS.has(t.norm)) customLabel = 'COPULA';
      else customLabel = 'PRAEDICATUM';
    } else if (t.info.kind === 'adj' || t.info.kind === 'part') {
      role = t.effCase === 'voc' ? 'seslenme' : 'sifat';
      if (t.effCase === 'voc') customLabel = 'VOCATIVUS';
      else if (t.info.kind === 'part') customLabel = 'PARTICIPIUM';
      else if (predNomIndices.has(t.idx)) customLabel = 'NOM. PRAED.';
      else customLabel = 'ADIECTIVUM';
    } else if (t.info.kind === 'prep') {
      role = 'edat';
      customLabel = 'PRAEPOSITIO';
    } else if (t.info.kind === 'conj') {
      role = 'kalip';
      customLabel = 'CONIUNCTIO';
    } else if (t.info.kind === 'voc_mark' || t.effCase === 'voc') {
      role = 'seslenme';
      customLabel = 'VOCATIVUS';
    } else if (t.info.kind === 'adv' || t.info.kind === 'interj') {
      role = 'zarf';
      customLabel = NEGATIONS.has(t.norm) ? 'NEGATIO' : t.info.kind === 'interj' ? 'INTERIECTIO' : 'ADVERBIUM';
    } else if (t.governedByPrep !== undefined || t.effCase === 'dat' || t.effCase === 'gen') {
      role = 'yer_yon';
      if (t.governedByPrep !== undefined && t.effCase === 'dat') customLabel = 'DAT. LOC.';
      else if (t.governedByPrep !== undefined) customLabel = 'COMPLEMENTUM';
      else if (t.effCase === 'dat') customLabel = 'OBIECTUM IND.';
      else if (t.effCase === 'gen') customLabel = 'GENETIVUS';
    } else if (t.effCase === 'acc') {
      role = 'nesne';
      customLabel = 'OBIECTUM DIR.';
    } else if (t.effCase === 'nom') {
      role = 'ozne';
      customLabel = 'SUBIECTUM';
    }

    const examFlag: 'exam' | 'orange' | 'extra' = dict
      ? dict.inFinalExam
        ? 'exam'
        : dict.pdfColor === 'orange'
        ? 'orange'
        : 'extra'
      : t.info.examFlag || 'extra';

    let meaningTr = t.info.meaningTr;
    let note = t.info.note;
    if (t.isPronominalArticle) {
      meaningTr = t.effNum === 'pl' ? 'onlar (zamirleşmiş articulus!)' : 'o (zamirleşmiş articulus!)';
      note = 'Arkasından isim gelmeden δέ ile durduğunda articulus “o ise / onlar ise” zamirine dönüşür!';
    }

    return {
      idx: t.idx,
      display: t.display,
      clean: t.clean,
      lemma: t.info.lemma,
      meaningTr,
      role,
      roleLabel: customLabel || ROLE_META[role].short,
      gramTag: formatCaseInfo(t.info, t.effCase),
      caseInfo: formatCaseInfo(t.info, t.effCase),
      parts: t.info.parts,
      note,
      dictId: dict?.id,
      examFlag,
      etymology: dict?.etymology || undefined,
    };
  });

  const result: AnalyzedSentence = {
    sentence,
    tokens: syntaxTokens,
    links,
  };
  CACHE.set(sentence.id, result);
  return result;
}
