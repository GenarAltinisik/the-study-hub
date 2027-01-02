import React, { useEffect, useState } from 'react';
import { LATIN_GRAMMAR_LESSONS } from '../../data/latin/grammar';
import { LATIN_GLOSSARY } from '../../data/latin/glossary';
import { RichGrammarText, SimpleTooltipWrap, TermTrigger } from '../../components/HoverPopup';
import { GrammarLessonQuiz } from '../../components/GrammarLessonQuiz';
import { IconBolt, IconLayers, IconPuzzle, IconSpark, IconTarget } from '../../components/Icons';

const QUICK_LATIN_TERMS = [
  'paenultima',
  'casus',
  'nominativus',
  'praedicatum_nominale',
  'genetivus',
  'dativus',
  'accusativus',
  'ablativus',
  'ablativus_usages',
  'vocativus',
  'declinatio',
  'coniugatio',
  'appositio',
  'enclitica',
  'imperfectum',
  'futurum',
  'imperativus',
  'unus_nauta',
  'i_stem',
  'esse_possessivum',
  'is_ea_id',
  'gen_partitivus',
];

type LabMode = 'paenultima' | 'noun_adj' | 'prep_pron' | 'verb';
type LabVerbKey = 'amo' | 'moneo' | 'lego' | 'audio' | 'capio' | 'sum' | 'possum';
type LabTense = 'praesens' | 'imperfectum' | 'futurum' | 'imperativus';

interface VerbFormParts {
  stem: string;
  tense?: string;
  ending: string;
}

const LAB_VERBS: Record<
  LabVerbKey,
  { label: string; group: string; forms: Record<LabTense, VerbFormParts[]> }
> = {
  amo: {
    label: 'amō, amāre (sevmek)',
    group: '1. Grup (-āre)',
    forms: {
      praesens: [
        { stem: 'am', ending: '-ō' },
        { stem: 'amā', ending: '-s' },
        { stem: 'ama', ending: '-t' },
        { stem: 'amā', ending: '-mus' },
        { stem: 'amā', ending: '-tis' },
        { stem: 'ama', ending: '-nt' },
      ],
      imperfectum: [
        { stem: 'amā', tense: '-ba-', ending: '-m' },
        { stem: 'amā', tense: '-bā-', ending: '-s' },
        { stem: 'amā', tense: '-ba-', ending: '-t' },
        { stem: 'amā', tense: '-bā-', ending: '-mus' },
        { stem: 'amā', tense: '-bā-', ending: '-tis' },
        { stem: 'amā', tense: '-ba-', ending: '-nt' },
      ],
      futurum: [
        { stem: 'amā', tense: '-b-', ending: '-ō' },
        { stem: 'amā', tense: '-bi-', ending: '-s' },
        { stem: 'amā', tense: '-bi-', ending: '-t' },
        { stem: 'amā', tense: '-bi-', ending: '-mus' },
        { stem: 'amā', tense: '-bi-', ending: '-tis' },
        { stem: 'amā', tense: '-bu-', ending: '-nt' },
      ],
      imperativus: [
        { stem: 'amā', ending: '! (2. sg.)' },
        { stem: 'amā', ending: '-te! (2. pl.)' },
      ],
    },
  },
  moneo: {
    label: 'moneō, monēre (uyarmak)',
    group: '2. Grup (-ēre)',
    forms: {
      praesens: [
        { stem: 'mone', ending: '-ō' },
        { stem: 'monē', ending: '-s' },
        { stem: 'mone', ending: '-t' },
        { stem: 'monē', ending: '-mus' },
        { stem: 'monē', ending: '-tis' },
        { stem: 'mone', ending: '-nt' },
      ],
      imperfectum: [
        { stem: 'monē', tense: '-ba-', ending: '-m' },
        { stem: 'monē', tense: '-bā-', ending: '-s' },
        { stem: 'monē', tense: '-ba-', ending: '-t' },
        { stem: 'monē', tense: '-bā-', ending: '-mus' },
        { stem: 'monē', tense: '-bā-', ending: '-tis' },
        { stem: 'monē', tense: '-ba-', ending: '-nt' },
      ],
      futurum: [
        { stem: 'monē', tense: '-b-', ending: '-ō' },
        { stem: 'monē', tense: '-bi-', ending: '-s' },
        { stem: 'monē', tense: '-bi-', ending: '-t' },
        { stem: 'monē', tense: '-bi-', ending: '-mus' },
        { stem: 'monē', tense: '-bi-', ending: '-tis' },
        { stem: 'monē', tense: '-bu-', ending: '-nt' },
      ],
      imperativus: [
        { stem: 'monē', ending: '! (2. sg.)' },
        { stem: 'monē', ending: '-te! (2. pl.)' },
      ],
    },
  },
  lego: {
    label: 'legō, legĕre (okumak)',
    group: '3. Grup (-ĕre)',
    forms: {
      praesens: [
        { stem: 'leg', ending: '-ō' },
        { stem: 'leg', tense: '-i-', ending: '-s' },
        { stem: 'leg', tense: '-i-', ending: '-t' },
        { stem: 'leg', tense: '-i-', ending: '-mus' },
        { stem: 'leg', tense: '-i-', ending: '-tis' },
        { stem: 'leg', tense: '-u-', ending: '-nt' },
      ],
      imperfectum: [
        { stem: 'leg', tense: '-ēba-', ending: '-m' },
        { stem: 'leg', tense: '-ēbā-', ending: '-s' },
        { stem: 'leg', tense: '-ēba-', ending: '-t' },
        { stem: 'leg', tense: '-ēbā-', ending: '-mus' },
        { stem: 'leg', tense: '-ēbā-', ending: '-tis' },
        { stem: 'leg', tense: '-ēba-', ending: '-nt' },
      ],
      futurum: [
        { stem: 'leg', tense: '-a-', ending: '-m' },
        { stem: 'leg', tense: '-ē-', ending: '-s' },
        { stem: 'leg', tense: '-e-', ending: '-t' },
        { stem: 'leg', tense: '-ē-', ending: '-mus' },
        { stem: 'leg', tense: '-ē-', ending: '-tis' },
        { stem: 'leg', tense: '-e-', ending: '-nt' },
      ],
      imperativus: [
        { stem: 'leg', ending: '-e! (2. sg.)' },
        { stem: 'leg', tense: '-i-', ending: '-te! (2. pl.)' },
      ],
    },
  },
  audio: {
    label: 'audiō, audīre (işitmek)',
    group: '4. Grup (-īre)',
    forms: {
      praesens: [
        { stem: 'audi', ending: '-ō' },
        { stem: 'audī', ending: '-s' },
        { stem: 'audi', ending: '-t' },
        { stem: 'audī', ending: '-mus' },
        { stem: 'audī', ending: '-tis' },
        { stem: 'audi', tense: '-u-', ending: '-nt' },
      ],
      imperfectum: [
        { stem: 'audi', tense: '-ēba-', ending: '-m' },
        { stem: 'audi', tense: '-ēbā-', ending: '-s' },
        { stem: 'audi', tense: '-ēba-', ending: '-t' },
        { stem: 'audi', tense: '-ēbā-', ending: '-mus' },
        { stem: 'audi', tense: '-ēbā-', ending: '-tis' },
        { stem: 'audi', tense: '-ēba-', ending: '-nt' },
      ],
      futurum: [
        { stem: 'audi', tense: '-a-', ending: '-m' },
        { stem: 'audi', tense: '-ē-', ending: '-s' },
        { stem: 'audi', tense: '-e-', ending: '-t' },
        { stem: 'audi', tense: '-ē-', ending: '-mus' },
        { stem: 'audi', tense: '-ē-', ending: '-tis' },
        { stem: 'audi', tense: '-e-', ending: '-nt' },
      ],
      imperativus: [
        { stem: 'audī', ending: '! (2. sg.)' },
        { stem: 'audī', ending: '-te! (2. pl.)' },
      ],
    },
  },
  capio: {
    label: 'capiō, capĕre (almak)',
    group: '5. (-io’lu Karma)',
    forms: {
      praesens: [
        { stem: 'capi', ending: '-ō' },
        { stem: 'capi', ending: '-s' },
        { stem: 'capi', ending: '-t' },
        { stem: 'capi', ending: '-mus' },
        { stem: 'capi', ending: '-tis' },
        { stem: 'capi', tense: '-u-', ending: '-nt' },
      ],
      imperfectum: [
        { stem: 'capi', tense: '-ēba-', ending: '-m' },
        { stem: 'capi', tense: '-ēbā-', ending: '-s' },
        { stem: 'capi', tense: '-ēba-', ending: '-t' },
        { stem: 'capi', tense: '-ēbā-', ending: '-mus' },
        { stem: 'capi', tense: '-ēbā-', ending: '-tis' },
        { stem: 'capi', tense: '-ēba-', ending: '-nt' },
      ],
      futurum: [
        { stem: 'capi', tense: '-a-', ending: '-m' },
        { stem: 'capi', tense: '-ē-', ending: '-s' },
        { stem: 'capi', tense: '-e-', ending: '-t' },
        { stem: 'capi', tense: '-ē-', ending: '-mus' },
        { stem: 'capi', tense: '-ē-', ending: '-tis' },
        { stem: 'capi', tense: '-e-', ending: '-nt' },
      ],
      imperativus: [
        { stem: 'cap', ending: '-e! (2. sg.)' },
        { stem: 'capi', ending: '-te! (2. pl.)' },
      ],
    },
  },
  sum: {
    label: 'sum, esse (olmak)',
    group: 'Düzensiz (Copula)',
    forms: {
      praesens: [
        { stem: 'su', ending: '-m' },
        { stem: 'e', ending: '-s' },
        { stem: 'es', ending: '-t' },
        { stem: 'su', ending: '-mus' },
        { stem: 'es', ending: '-tis' },
        { stem: 'su', ending: '-nt' },
      ],
      imperfectum: [
        { stem: 'era', ending: '-m' },
        { stem: 'erā', ending: '-s' },
        { stem: 'era', ending: '-t' },
        { stem: 'erā', ending: '-mus' },
        { stem: 'erā', ending: '-tis' },
        { stem: 'era', ending: '-nt' },
      ],
      futurum: [
        { stem: 'er', ending: '-ō' },
        { stem: 'eri', ending: '-s' },
        { stem: 'eri', ending: '-t' },
        { stem: 'eri', ending: '-mus' },
        { stem: 'eri', ending: '-tis' },
        { stem: 'eru', ending: '-nt' },
      ],
      imperativus: [
        { stem: 'es', ending: '! (2. sg.)' },
        { stem: 'es', ending: '-te! (2. pl.)' },
      ],
    },
  },
  possum: {
    label: 'possum, posse (-ebilmek)',
    group: 'Düzensiz (+ Infinitivus)',
    forms: {
      praesens: [
        { stem: 'pos-', ending: 'sum' },
        { stem: 'pot-', ending: 'es' },
        { stem: 'pot-', ending: 'est' },
        { stem: 'pos-', ending: 'sumus' },
        { stem: 'pot-', ending: 'estis' },
        { stem: 'pos-', ending: 'sunt' },
      ],
      imperfectum: [
        { stem: 'pot-', ending: 'eram' },
        { stem: 'pot-', ending: 'erās' },
        { stem: 'pot-', ending: 'erat' },
        { stem: 'pot-', ending: 'erāmus' },
        { stem: 'pot-', ending: 'erātis' },
        { stem: 'pot-', ending: 'erant' },
      ],
      futurum: [
        { stem: 'pot-', ending: 'erō' },
        { stem: 'pot-', ending: 'eris' },
        { stem: 'pot-', ending: 'erit' },
        { stem: 'pot-', ending: 'erimus' },
        { stem: 'pot-', ending: 'eritis' },
        { stem: 'pot-', ending: 'erunt' },
      ],
      imperativus: [{ stem: '(Emir kipi yok)', ending: '' }],
    },
  },
};

const PERSONS = [
  '1. Sg. (ben)',
  '2. Sg. (sen)',
  '3. Sg. (o)',
  '1. Pl. (biz)',
  '2. Pl. (siz)',
  '3. Pl. (onlar)',
];

const PAENULTIMA_DEMOS = [
  {
    word: 'amīcus',
    tr: 'dost',
    syllables: ['a', 'MĪ', 'cus'],
    stressIdx: 1,
    paenIdx: 1,
    rule: 'Paenultima (-mī-) DOĞAL UZUN (makron) → vurgu sondan 2. hecede!',
  },
  {
    word: 'dŏmĭnus',
    tr: 'efendi',
    syllables: ['DŎ', 'mĭ', 'nus'],
    stressIdx: 0,
    paenIdx: 1,
    rule: 'Paenultima (-mĭ-) açık & KISA → vurgu Antepaenultima’ya (sondan 3.) sıçrar!',
  },
  {
    word: 'magister',
    tr: 'öğretmen',
    syllables: ['ma', 'GIS', 'ter'],
    stressIdx: 1,
    paenIdx: 1,
    rule: 'Paenultima (-gis-) 2 ünsüzle (-st-) KONUMCA UZUN → vurgu onda kalır!',
  },
  {
    word: 'puella',
    tr: 'kız',
    syllables: ['pu', 'EL', 'la'],
    stressIdx: 1,
    paenIdx: 1,
    rule: 'Çift ünsüz (-ll-) Paenultima’yı kapalı/uzun yapar → pu-EL-la!',
  },
  {
    word: 'philosŏphĭa',
    tr: 'felsefe',
    syllables: ['phi', 'lo', 'SŎ', 'phĭ', 'a'],
    stressIdx: 2,
    paenIdx: 3,
    rule: 'Ünlü önündeki -ĭ- KISA → vurgu sondan 3. heceye (-SŎ-) gider!',
  },
  {
    word: 'monēmus',
    tr: 'uyarıyoruz',
    syllables: ['mo', 'NĒ', 'mus'],
    stressIdx: 1,
    paenIdx: 1,
    rule: '2. grup gövde ünlüsü -ē- UZUN → vurgu Paenultima’da (mo-NĒ-mus)!',
  },
];

interface PhraseDeclItem {
  id: string;
  label: string;
  tag: string;
  sg: { casus: string; role: string; noun: [string, string]; adj: [string, string]; tr: string }[];
  pl: { casus: string; role: string; noun: [string, string]; adj: [string, string]; tr: string }[];
}

const NOUN_ADJ_PHRASES: PhraseDeclItem[] = [
  {
    id: 'agricola',
    label: 'agricola bonus',
    tag: '1. Gr. ERİL (m.) + 2. Gr. Sıfat!',
    sg: [
      { casus: 'Nom.', role: 'SUBIECTUM', noun: ['agricol', '-a'], adj: ['bon', '-us'], tr: 'iyi çiftçi (eril uyum!)' },
      { casus: 'Gen.', role: 'GENETIVUS', noun: ['agricol', '-ae'], adj: ['bon', '-ī'], tr: 'iyi çiftçinin' },
      { casus: 'Dat.', role: 'OBIECTUM IND.', noun: ['agricol', '-ae'], adj: ['bon', '-ō'], tr: 'iyi çiftçiye' },
      { casus: 'Acc.', role: 'OBIECTUM DIR.', noun: ['agricol', '-am'], adj: ['bon', '-um'], tr: 'iyi çiftçiyi' },
      { casus: 'Abl.', role: 'ABLATIVUS', noun: ['agricol', '-ā'], adj: ['bon', '-ō'], tr: 'iyi çiftçiyle / -den' },
    ],
    pl: [
      { casus: 'Nom.', role: 'SUBIECTUM', noun: ['agricol', '-ae'], adj: ['bon', '-ī'], tr: 'iyi çiftçiler' },
      { casus: 'Gen.', role: 'GENETIVUS', noun: ['agricol', '-ārum'], adj: ['bon', '-ōrum'], tr: 'iyi çiftçilerin' },
      { casus: 'Dat.', role: 'OBIECTUM IND.', noun: ['agricol', '-īs'], adj: ['bon', '-īs'], tr: 'iyi çiftçilere' },
      { casus: 'Acc.', role: 'OBIECTUM DIR.', noun: ['agricol', '-ās'], adj: ['bon', '-ōs'], tr: 'iyi çiftçileri' },
      { casus: 'Abl.', role: 'ABLATIVUS', noun: ['agricol', '-īs'], adj: ['bon', '-īs'], tr: 'iyi çiftçilerle' },
    ],
  },
  {
    id: 'donum',
    label: 'dōnum magnum',
    tag: '2. Gr. CİNSSİZ (n.) — Nom.=Acc.!',
    sg: [
      { casus: 'Nom.', role: 'SUBIECTUM', noun: ['dōn', '-um'], adj: ['magn', '-um'], tr: 'büyük hediye' },
      { casus: 'Gen.', role: 'GENETIVUS', noun: ['dōn', '-ī'], adj: ['magn', '-ī'], tr: 'büyük hediyenin' },
      { casus: 'Dat.', role: 'OBIECTUM IND.', noun: ['dōn', '-ō'], adj: ['magn', '-ō'], tr: 'büyük hediyeye' },
      { casus: 'Acc.', role: 'OBIECTUM DIR.', noun: ['dōn', '-um'], adj: ['magn', '-um'], tr: 'büyük hediyeyi (Nom.=Acc.!)' },
      { casus: 'Abl.', role: 'ABLATIVUS', noun: ['dōn', '-ō'], adj: ['magn', '-ō'], tr: 'büyük hediyeyle' },
    ],
    pl: [
      { casus: 'Nom.', role: 'SUBIECTUM', noun: ['dōn', '-a'], adj: ['magn', '-a'], tr: 'büyük hediyeler (nötr -a!)' },
      { casus: 'Gen.', role: 'GENETIVUS', noun: ['dōn', '-ōrum'], adj: ['magn', '-ōrum'], tr: 'büyük hediyelerin' },
      { casus: 'Dat.', role: 'OBIECTUM IND.', noun: ['dōn', '-īs'], adj: ['magn', '-īs'], tr: 'büyük hediyelere' },
      { casus: 'Acc.', role: 'OBIECTUM DIR.', noun: ['dōn', '-a'], adj: ['magn', '-a'], tr: 'büyük hediyeleri (Nom.=Acc.!)' },
      { casus: 'Abl.', role: 'ABLATIVUS', noun: ['dōn', '-īs'], adj: ['magn', '-īs'], tr: 'büyük hediyelerle' },
    ],
  },
  {
    id: 'rex',
    label: 'rēx magnus',
    tag: '3. Gr. Ünsüz Gövde (rēg-) + 2. Gr. Sıfat',
    sg: [
      { casus: 'Nom.', role: 'SUBIECTUM', noun: ['rēx', ''], adj: ['magn', '-us'], tr: 'büyük kral' },
      { casus: 'Gen.', role: 'GENETIVUS', noun: ['rēg', '-is'], adj: ['magn', '-ī'], tr: 'büyük kralın' },
      { casus: 'Dat.', role: 'OBIECTUM IND.', noun: ['rēg', '-ī'], adj: ['magn', '-ō'], tr: 'büyük krala' },
      { casus: 'Acc.', role: 'OBIECTUM DIR.', noun: ['rēg', '-em'], adj: ['magn', '-um'], tr: 'büyük kralı' },
      { casus: 'Abl.', role: 'ABLATIVUS', noun: ['rēg', '-e'], adj: ['magn', '-ō'], tr: 'büyük kralla' },
    ],
    pl: [
      { casus: 'Nom.', role: 'SUBIECTUM', noun: ['rēg', '-ēs'], adj: ['magn', '-ī'], tr: 'büyük krallar' },
      { casus: 'Gen.', role: 'GENETIVUS', noun: ['rēg', '-um'], adj: ['magn', '-ōrum'], tr: 'büyük kralların (-um!)' },
      { casus: 'Dat.', role: 'OBIECTUM IND.', noun: ['rēg', '-ibus'], adj: ['magn', '-īs'], tr: 'büyük krallara (-ibus!)' },
      { casus: 'Acc.', role: 'OBIECTUM DIR.', noun: ['rēg', '-ēs'], adj: ['magn', '-ōs'], tr: 'büyük kralları' },
      { casus: 'Abl.', role: 'ABLATIVUS', noun: ['rēg', '-ibus'], adj: ['magn', '-īs'], tr: 'büyük krallarla' },
    ],
  },
  {
    id: 'mare',
    label: 'mare magnum',
    tag: '3. Gr. -i Gövde Nötr (-ī / -ia / -ium!)',
    sg: [
      { casus: 'Nom.', role: 'SUBIECTUM', noun: ['mar', '-e'], adj: ['magn', '-um'], tr: 'büyük deniz' },
      { casus: 'Gen.', role: 'GENETIVUS', noun: ['mar', '-is'], adj: ['magn', '-ī'], tr: 'büyük denizin' },
      { casus: 'Dat.', role: 'OBIECTUM IND.', noun: ['mar', '-ī'], adj: ['magn', '-ō'], tr: 'büyük denize' },
      { casus: 'Acc.', role: 'OBIECTUM DIR.', noun: ['mar', '-e'], adj: ['magn', '-um'], tr: 'büyük denizi' },
      { casus: 'Abl.', role: 'ABLATIVUS', noun: ['mar', '-ī'], adj: ['magn', '-ō'], tr: 'büyük denizde (Abl. -ī!)' },
    ],
    pl: [
      { casus: 'Nom.', role: 'SUBIECTUM', noun: ['mar', '-ia'], adj: ['magn', '-a'], tr: 'büyük denizler (-ia!)' },
      { casus: 'Gen.', role: 'GENETIVUS', noun: ['mar', '-ium'], adj: ['magn', '-ōrum'], tr: 'büyük denizlerin (-ium!)' },
      { casus: 'Dat.', role: 'OBIECTUM IND.', noun: ['mar', '-ibus'], adj: ['magn', '-īs'], tr: 'büyük denizlere' },
      { casus: 'Acc.', role: 'OBIECTUM DIR.', noun: ['mar', '-ia'], adj: ['magn', '-a'], tr: 'büyük denizleri (-ia!)' },
      { casus: 'Abl.', role: 'ABLATIVUS', noun: ['mar', '-ibus'], adj: ['magn', '-īs'], tr: 'büyük denizlerde' },
    ],
  },
  {
    id: 'tota',
    label: 'tōta urbs',
    tag: 'UNUS NAUTA (-īus/-ī) + 3. Gr. -i Gövde!',
    sg: [
      { casus: 'Nom.', role: 'SUBIECTUM', noun: ['urbs', ''], adj: ['tōt', '-a'], tr: 'bütün şehir' },
      { casus: 'Gen.', role: 'GENETIVUS', noun: ['urb', '-is'], adj: ['tōt', '-īus'], tr: 'bütün şehrin (UNUS NAUTA -īus!)' },
      { casus: 'Dat.', role: 'OBIECTUM IND.', noun: ['urb', '-ī'], adj: ['tōt', '-ī'], tr: 'bütün şehre (UNUS NAUTA -ī!)' },
      { casus: 'Acc.', role: 'OBIECTUM DIR.', noun: ['urb', '-em'], adj: ['tōt', '-am'], tr: 'bütün şehri' },
      { casus: 'Abl.', role: 'ABLATIVUS', noun: ['urb', '-e'], adj: ['tōt', '-ā'], tr: 'bütün şehirde' },
    ],
    pl: [
      { casus: 'Nom.', role: 'SUBIECTUM', noun: ['urb', '-ēs'], adj: ['tōt', '-ae'], tr: 'bütün şehirler' },
      { casus: 'Gen.', role: 'GENETIVUS', noun: ['urb', '-ium'], adj: ['tōt', '-ārum'], tr: 'bütün şehirlerin (-ium!)' },
      { casus: 'Dat.', role: 'OBIECTUM IND.', noun: ['urb', '-ibus'], adj: ['tōt', '-īs'], tr: 'bütün şehirlere' },
      { casus: 'Acc.', role: 'OBIECTUM DIR.', noun: ['urb', '-ēs'], adj: ['tōt', '-ās'], tr: 'bütün şehirleri' },
      { casus: 'Abl.', role: 'ABLATIVUS', noun: ['urb', '-ibus'], adj: ['tōt', '-īs'], tr: 'bütün şehirlerde' },
    ],
  },
];

const PREP_PRON_DEMOS = [
  {
    label: 'in + Acc. (hareket)',
    chips: [
      { t: 'in', s: 'PRAEPOSITIO', k: 'prefix' as const },
      { t: 'agrum', s: '+ACCUSATIVUS', k: 'ending' as const },
    ],
    tr: 'tarlanın içine doğru (hareket ⟶)',
    col: '#f472b6',
  },
  {
    label: 'in + Abl. (konum)',
    chips: [
      { t: 'in', s: 'PRAEPOSITIO', k: 'prefix' as const },
      { t: 'agrō', s: '+ABLATIVUS', k: 'stem' as const },
    ],
    tr: 'tarlada / tarlanın içinde (sabit konum ●)',
    col: '#c084fc',
  },
  {
    label: 'cum → nōbīscum',
    chips: [
      { t: 'nōbīs', s: 'PRONOMEN (ABL.)', k: 'stem' as const },
      { t: '-cum', s: 'SONA BİTİŞİR!', k: 'prefix' as const },
    ],
    tr: 'bizimle (mēcum, tēcum, nōbīscum, vōbīscum!)',
    col: '#2dd4bf',
  },
  {
    label: 'meus vs eius',
    chips: [
      { t: 'amīcōs', s: 'OBIECTUM DIR.', k: 'ending' as const },
      { t: 'eius', s: 'SABİT GEN.!', k: 'stem' as const },
    ],
    tr: 'onun arkadaşlarını (meōs uyar, ama eius ASLA değişmez!)',
    col: '#fb7185',
  },
  {
    label: 'esse + Gen.',
    chips: [
      { t: 'Equus', s: 'SUBIECTUM', k: 'prefix' as const },
      { t: 'est', s: 'COPULA', k: 'ending' as const },
      { t: 'agricolae', s: 'GEN. POSS.', k: 'stem' as const },
    ],
    tr: 'At çiftçinindir / çiftçiye aittir!',
    col: '#34d399',
  },
  {
    label: 'esse + Dat.',
    chips: [
      { t: 'Sunt', s: 'COPULA', k: 'ending' as const },
      { t: 'dōna', s: 'SUBIECTUM', k: 'prefix' as const },
      { t: 'servō', s: 'DAT. POSS.', k: 'stem' as const },
    ],
    tr: 'Hediyeler köleye aittir / kölenin hediyeleri vardır!',
    col: '#6ee7b7',
  },
];

function defaultLabForLesson(num: number): LabMode {
  if (num === 1) return 'paenultima';
  if (num === 2 || num === 4 || num === 10 || num === 11) return 'noun_adj';
  if (num === 5 || num === 6 || num === 13) return 'prep_pron';
  return 'verb';
}

function defaultVerbForLesson(num: number): LabVerbKey {
  if (num === 9) return 'lego';
  if (num === 10) return 'possum';
  if (num === 12) return 'capio';
  return 'amo';
}

function defaultPhraseForLesson(num: number): number {
  if (num === 2) return 0; // agricola bonus
  if (num === 4) return 1; // donum magnum
  if (num === 10) return 4; // tota urbs (UNUS NAUTA)
  if (num === 11) return 3; // mare magnum (3. gr -i)
  return 0;
}

const LatinInteractiveLab: React.FC<{ lessonNum: number }> = ({ lessonNum }) => {
  const [mode, setMode] = useState<LabMode>(defaultLabForLesson(lessonNum));
  const [paenIdx, setPaenIdx] = useState(0);
  const [phraseIdx, setPhraseIdx] = useState(defaultPhraseForLesson(lessonNum));
  const [phraseNum, setPhraseNum] = useState<'sg' | 'pl'>('sg');
  const [caseIdx, setCaseIdx] = useState(0);
  const [prepIdx, setPrepIdx] = useState(0);
  const [labVerb, setLabVerb] = useState<LabVerbKey>(defaultVerbForLesson(lessonNum));
  const [labTense, setLabTense] = useState<LabTense>(lessonNum === 3 || lessonNum === 9 || lessonNum === 12 ? 'futurum' : 'praesens');

  useEffect(() => {
    setMode(defaultLabForLesson(lessonNum));
    setLabVerb(defaultVerbForLesson(lessonNum));
    setPhraseIdx(defaultPhraseForLesson(lessonNum));
    if (lessonNum === 3 || lessonNum === 9 || lessonNum === 12 || lessonNum === 14) {
      setLabTense('futurum');
    } else {
      setLabTense('praesens');
    }
    if (lessonNum === 13) setPrepIdx(3); // meus vs eius
    else if (lessonNum === 5) setPrepIdx(0); // in + Acc.
    else if (lessonNum === 6) setPrepIdx(4); // esse + Gen.
  }, [lessonNum]);

  const pd = PAENULTIMA_DEMOS[paenIdx];
  const ph = NOUN_ADJ_PHRASES[phraseIdx];
  const phRow = ph[phraseNum][caseIdx];
  const pr = PREP_PRON_DEMOS[prepIdx];

  return (
    <div
      className="grammar-card"
      style={{
        borderColor: 'rgba(45, 212, 191, 0.45)',
        background: 'rgba(45, 212, 191, 0.06)',
      }}
    >
      {/* LAB HEADER & QUICK SWITCHER */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 8,
          marginBottom: 12,
        }}
      >
        <span
          style={{
            color: '#5eead4',
            fontWeight: 900,
            fontSize: 13.5,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <IconBolt size={14} /> Minerva Canlı Laboratuvar
        </span>
        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
          {(
            [
              ['paenultima', 'Vurgu (Paenultima)'],
              ['noun_adj', 'İsim + Sıfat Uyumu'],
              ['prep_pron', 'Edat & Zamir'],
              ['verb', 'Fiil Çekimi'],
            ] as [LabMode, string][]
          ).map(([m, lbl]) => (
            <button
              key={m}
              type="button"
              className={`fun-btn subtle ${mode === m ? 'active' : ''}`}
              style={{ fontSize: 11.5, padding: '3px 9px' }}
              onClick={() => setMode(m)}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      {/* 1) PAENULTIMA STRESS LAB */}
      {mode === 'paenultima' && (
        <div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
            {PAENULTIMA_DEMOS.map((x, i) => (
              <button
                key={x.word}
                type="button"
                className={`fun-btn subtle ${i === paenIdx ? 'good' : ''}`}
                style={{ fontSize: 12.5, padding: '4px 10px' }}
                onClick={() => setPaenIdx(i)}
              >
                <span className="greek">{x.word}</span>
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {pd.syllables.map((syl, i) => {
              const isStress = i === pd.stressIdx;
              const isPaen = i === pd.paenIdx;
              return (
                <span
                  key={i}
                  className={`morph-piece ${isStress ? 'ending' : isPaen ? 'stem' : 'prefix'}`}
                  style={{
                    fontSize: '1.35rem',
                    padding: '6px 13px',
                    borderColor: isStress ? '#34d399' : undefined,
                    background: isStress ? 'rgba(52, 211, 153, 0.22)' : undefined,
                    color: isStress ? '#fff' : undefined,
                  }}
                >
                  {syl}
                  <small>{isStress ? '★ VURGU!' : isPaen ? 'PAENULTIMA' : i === pd.syllables.length - 1 ? 'ULTIMA' : 'HECE'}</small>
                </span>
              );
            })}
            <span style={{ color: '#e9d5ff', fontSize: 13.5, marginLeft: 4 }}>
              ({pd.tr}) — {pd.rule}
            </span>
          </div>
        </div>
      )}

      {/* 2) NOUN + ADJECTIVE AGREEMENT LAB */}
      {mode === 'noun_adj' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
              {NOUN_ADJ_PHRASES.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  className={`fun-btn subtle ${i === phraseIdx ? 'active' : ''}`}
                  style={{ fontSize: 12, padding: '4px 9px' }}
                  onClick={() => setPhraseIdx(i)}
                >
                  <span className="greek">{item.label}</span>
                </button>
              ))}
            </div>
            <div className="seg-dock">
              <button
                type="button"
                className={`seg-btn ${phraseNum === 'sg' ? 'active' : ''}`}
                style={{ fontSize: 11.5, padding: '3px 9px' }}
                onClick={() => setPhraseNum('sg')}
              >
                Singularis
              </button>
              <button
                type="button"
                className={`seg-btn ${phraseNum === 'pl' ? 'active-teal' : ''}`}
                style={{ fontSize: 11.5, padding: '3px 9px' }}
                onClick={() => setPhraseNum('pl')}
              >
                Pluralis
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
            {ph[phraseNum].map((row, ci) => (
              <button
                key={row.casus}
                type="button"
                className={`fun-btn subtle ${ci === caseIdx ? 'good' : ''}`}
                style={{ fontSize: 12, padding: '3px 10px' }}
                onClick={() => setCaseIdx(ci)}
              >
                {row.casus}
              </button>
            ))}
            <span className="pill-tag pill-purple" style={{ fontSize: 11 }}>{ph.tag}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span className="morph-piece stem" style={{ fontSize: '1.35rem', padding: '5px 12px' }}>
              {phRow.noun[0]}
              <span style={{ color: '#6ee7b7' }}>{phRow.noun[1]}</span>
              <small>SUBSTANTIVUM</small>
            </span>
            <span className="morph-piece ending" style={{ fontSize: '1.35rem', padding: '5px 12px' }}>
              {phRow.adj[0]}
              <span style={{ color: '#f0abfc' }}>{phRow.adj[1]}</span>
              <small>ADIECTIVUM</small>
            </span>
            <span className="pill-tag pill-cyan">{phRow.role}</span>
            <span style={{ color: '#fff', fontSize: 15, fontWeight: 900 }}>⇒ {phRow.tr}</span>
          </div>
        </div>
      )}

      {/* 3) PREPOSITION, PRONOUN & POSSESSION COMPASS */}
      {mode === 'prep_pron' && (
        <div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
            {PREP_PRON_DEMOS.map((x, i) => (
              <button
                key={x.label}
                type="button"
                className={`fun-btn subtle ${i === prepIdx ? 'active' : ''}`}
                style={{ fontSize: 12, padding: '4px 9px' }}
                onClick={() => setPrepIdx(i)}
              >
                {x.label}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            {pr.chips.map((c, i) => (
              <span key={i} className={`morph-piece ${c.k}`} style={{ fontSize: '1.35rem', padding: '5px 12px', borderColor: i === 0 ? pr.col : undefined }}>
                {c.t} <small>{c.s}</small>
              </span>
            ))}
            <span style={{ color: pr.col, fontSize: 15.5, fontWeight: 900 }}>⇒ {pr.tr}</span>
          </div>
        </div>
      )}

      {/* 4) COLOR-CODED VERB CONJUGATION LAB */}
      {mode === 'verb' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
              {(Object.keys(LAB_VERBS) as LabVerbKey[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  className={`fun-btn subtle ${labVerb === k ? 'active' : ''}`}
                  style={{ fontSize: 12, padding: '4px 9px' }}
                  onClick={() => setLabVerb(k)}
                >
                  {k}
                </button>
              ))}
            </div>
            <span className="pill-tag pill-cyan">{LAB_VERBS[labVerb].label} · {LAB_VERBS[labVerb].group}</span>
          </div>

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10, alignItems: 'center' }}>
            {(
              [
                ['praesens', 'Praesens (Şimdiki)'],
                ['imperfectum', 'Imperfectum (-bā-)'],
                ['futurum', 'Futurum I (-bo/-am)'],
                ['imperativus', 'Imperativus (Emir)'],
              ] as [LabTense, string][]
            ).map(([t, lbl]) => (
              <button
                key={t}
                type="button"
                className={`fun-btn subtle ${labTense === t ? 'good' : ''}`}
                style={{ fontSize: 12, padding: '4px 9px' }}
                onClick={() => setLabTense(t)}
              >
                {lbl}
              </button>
            ))}
            <span style={{ fontSize: 11.5, color: 'var(--text-muted)', marginLeft: 'auto' }}>
              <span style={{ color: '#fff', fontWeight: 800 }}>Gövde</span>
              {' · '}
              <span style={{ color: '#5eead4', fontWeight: 800 }}>Zaman</span>
              {' · '}
              <span style={{ color: '#f9a8d4', fontWeight: 800 }}>Şahıs</span>
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 8 }}>
            {LAB_VERBS[labVerb].forms[labTense].map((f, i) => (
              <div
                key={i}
                style={{
                  padding: '8px 12px',
                  borderRadius: 12,
                  background: 'rgba(10, 10, 15, 0.72)',
                  border: '1px solid var(--border-soft)',
                }}
              >
                {labTense !== 'imperativus' && (
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{PERSONS[i]}</div>
                )}
                <div className="greek" style={{ fontSize: 17, marginTop: 2, letterSpacing: '0.01em' }}>
                  <span style={{ color: '#fff' }}>{f.stem}</span>
                  {f.tense && <span style={{ color: '#5eead4' }}>{f.tense.replace(/^-|-$/g, '')}</span>}
                  <span style={{ color: '#f9a8d4' }}>{f.ending.replace(/^-/, '')}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const LatinGrammarModule: React.FC = () => {
  const [lessonId, setLessonId] = useState(LATIN_GRAMMAR_LESSONS[0].id);
  const [showTerms, setShowTerms] = useState(false);

  const activeLesson =
    LATIN_GRAMMAR_LESSONS.find((l) => l.id === lessonId) || LATIN_GRAMMAR_LESSONS[0];
  const vizeLessons = LATIN_GRAMMAR_LESSONS.filter((l) => l.examPeriod === 'vize');
  const finalLessons = LATIN_GRAMMAR_LESSONS.filter((l) => l.examPeriod === 'final');

  return (
    <section className="glass-panel view-enter">
      {/* TOP BAR — Yunanca Dersler ile birebir aynı mantık */}
      <div
        className="panel-topbar"
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span className="pill-tag pill-purple">
            <IconLayers size={13} /> LATİNCE DERSLER (1. DÖNEM)
          </span>
          <span
            className={`pill-tag ${
              activeLesson.examPeriod === 'vize' ? 'pill-exam' : 'pill-cyan'
            }`}
          >
            {activeLesson.examPeriod === 'vize' ? '★ VİZE ÜNİTESİ' : '◆ FİNAL ÜNİTESİ'} · Ders{' '}
            {activeLesson.number}
          </span>
        </div>

        <button
          type="button"
          className={`fun-btn subtle ${showTerms ? 'gold-solid' : ''}`}
          onClick={() => setShowTerms((v) => !v)}
        >
          <IconSpark size={13} />
          <span>{showTerms ? 'Hızlı Terimleri Gizle' : 'Minerva Pop-up Terimler'}</span>
        </button>
      </div>

      <div className="panel-scroll">
        {showTerms && (
          <div
            className="grammar-card"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px 12px',
              alignItems: 'center',
              background: 'rgba(192, 132, 252, 0.08)',
              borderColor: 'rgba(192, 132, 252, 0.4)',
            }}
          >
            <span style={{ fontSize: 12.5, color: '#e9d5ff', fontWeight: 900 }}>Üzerine gel →</span>
            {QUICK_LATIN_TERMS.map((tid) => (
              <TermTrigger
                key={tid}
                termId={tid}
                glossary={LATIN_GLOSSARY}
                assistantName="Minerva"
              >
                {LATIN_GLOSSARY[tid]?.label.split(' ')[0]}
              </TermTrigger>
            ))}
          </div>
        )}

        <div className="grammar-split">
          {/* SOL DERS MENÜSÜ (Mobilde tek sütun grid olur) */}
          <div className="grammar-sidebar">
            <div>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 900,
                  color: '#6ee7b7',
                  letterSpacing: '0.06em',
                  marginBottom: 6,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                <IconTarget size={12} /> ★ VİZE (DERS 1–6)
              </div>
              <div className="grammar-sidebar-list">
                {vizeLessons.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    className={`text-menu-item ${l.id === activeLesson.id ? 'active' : ''}`}
                    onClick={() => setLessonId(l.id)}
                  >
                    <div style={{ fontSize: 12.5, fontWeight: 900, color: '#fff', textAlign: 'left' }}>
                      Ders {l.number} · {l.title}
                    </div>
                    <div
                      className="greek"
                      style={{ fontSize: 11.5, color: 'var(--text-muted)', textAlign: 'left' }}
                    >
                      {l.greekTitle}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div
                style={{
                  fontSize: 11,
                  fontWeight: 900,
                  color: '#e9d5ff',
                  letterSpacing: '0.06em',
                  marginBottom: 6,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                <IconPuzzle size={12} /> ◆ FİNAL (DERS 9–14)
              </div>
              <div className="grammar-sidebar-list">
                {finalLessons.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    className={`text-menu-item ${l.id === activeLesson.id ? 'active' : ''}`}
                    onClick={() => setLessonId(l.id)}
                  >
                    <div style={{ fontSize: 12.5, fontWeight: 900, color: '#fff', textAlign: 'left' }}>
                      Ders {l.number} · {l.title}
                    </div>
                    <div
                      className="greek"
                      style={{ fontSize: 11.5, color: 'var(--text-muted)', textAlign: 'left' }}
                    >
                      {l.greekTitle}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* SAĞ DERS İÇERİĞİ */}
          <div style={{ minWidth: 0 }}>
            {/* BAŞLIK */}
            <div style={{ marginBottom: 14 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
                <h2 style={{ margin: 0, fontSize: 21, fontWeight: 900, color: '#fff' }}>
                  Ders {activeLesson.number} · {activeLesson.title}
                </h2>
                <span className="greek" style={{ color: '#5eead4', fontSize: '1.1rem' }}>
                  {activeLesson.greekTitle}
                </span>
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: 14, marginTop: 3 }}>
                {activeLesson.subtitle} ·{' '}
                <span style={{ color: '#f0abfc' }}>
                  Mor altı çizili terimlerin üzerine gelince Minerva pop-up açılır!
                </span>
              </div>
            </div>

            {/* ÜNİTEYE ÖZEL CANLI MİNERVA LABORATUVARI */}
            <LatinInteractiveLab lessonNum={activeLesson.number} />

            {/* DERS KARTLARI */}
            {activeLesson.blocks.map((blk) => (
              <div key={blk.id} className="grammar-card view-enter">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                    marginBottom: 10,
                    flexWrap: 'wrap',
                  }}
                >
                  <h3 style={{ margin: 0, fontSize: 17, fontWeight: 900, color: '#fff' }}>
                    {blk.title}
                  </h3>
                  {blk.badge && <span className="pill-tag pill-cyan">{blk.badge}</span>}
                </div>

                <p style={{ margin: '0 0 10px', color: 'var(--text-body)', lineHeight: 1.7 }}>
                  <RichGrammarText
                    text={blk.summary}
                    glossary={LATIN_GLOSSARY}
                    assistantName="Minerva"
                  />
                </p>

                {blk.formula && (
                  <div
                    style={{
                      padding: '9px 14px',
                      borderRadius: 12,
                      background: 'rgba(45, 212, 191, 0.11)',
                      borderLeft: '4px solid #2dd4bf',
                      color: '#99f6e4',
                      fontWeight: 800,
                      margin: '10px 0',
                      fontSize: 14,
                    }}
                  >
                    {blk.formula}
                  </div>
                )}

                {blk.bullets && (
                  <ul
                    style={{
                      margin: '8px 0 12px',
                      paddingLeft: 20,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 7,
                    }}
                  >
                    {blk.bullets.map((b, i) => (
                      <li key={i} style={{ color: 'var(--text-body)', lineHeight: 1.65 }}>
                        <RichGrammarText
                          text={b}
                          glossary={LATIN_GLOSSARY}
                          assistantName="Minerva"
                        />
                      </li>
                    ))}
                  </ul>
                )}

                {blk.table && (
                  <div style={{ margin: '12px 0', overflowX: 'auto' }}>
                    <div
                      style={{
                        fontSize: 13,
                        color: 'var(--text-muted)',
                        marginBottom: 6,
                        fontWeight: 800,
                      }}
                    >
                      {blk.table.title}{' '}
                      {blk.table.rows.some(
                        (r) => r.labelTip || r.cells.some((c) => Boolean(c.tip))
                      ) && (
                        <span style={{ color: '#f0abfc' }}>
                          (? işaretli hücrelerin üzerine gel!)
                        </span>
                      )}
                    </div>
                    <table className="fun-table">
                      <thead>
                        <tr>
                          {blk.table.headers.map((h, i) => (
                            <th key={i}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {blk.table.rows.map((r, ri) => (
                          <tr key={ri}>
                            <td className={r.labelTip ? 'has-tip' : ''}>
                              <SimpleTooltipWrap tip={r.labelTip} assistantName="Minerva">
                                {r.label}
                              </SimpleTooltipWrap>
                            </td>
                            {r.cells.map((cell, ci) => (
                              <td
                                key={ci}
                                className={`${cell.highlight ? 'hi' : ''} ${
                                  cell.tip ? 'has-tip' : ''
                                }`}
                              >
                                <SimpleTooltipWrap tip={cell.tip} assistantName="Minerva">
                                  <span className="greek" style={{ fontSize: '1.08rem' }}>
                                    {cell.text}
                                  </span>
                                  {cell.tip && (
                                    <span
                                      style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        width: 17,
                                        height: 17,
                                        borderRadius: '50%',
                                        background: 'rgba(232, 121, 249, 0.20)',
                                        color: '#f0abfc',
                                        fontSize: 11,
                                        marginLeft: 6,
                                        fontWeight: 900,
                                      }}
                                    >
                                      ?
                                    </span>
                                  )}
                                </SimpleTooltipWrap>
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {blk.examples && (
                  <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {blk.examples.map((ex, i) => (
                      <div
                        key={i}
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: '4px 12px',
                          alignItems: 'baseline',
                          padding: '6px 12px',
                          borderRadius: 12,
                          background: 'var(--bg-inset)',
                        }}
                      >
                        <span className="greek" style={{ fontSize: '1.12rem', color: '#fff' }}>
                          {ex.greek}
                        </span>
                        <span style={{ color: '#6ee7b7', fontSize: 14 }}>
                          →{' '}
                          <RichGrammarText
                            text={ex.tr}
                            glossary={LATIN_GLOSSARY}
                            assistantName="Minerva"
                          />
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {blk.watchOut && (
                  <div
                    style={{
                      marginTop: 12,
                      padding: '9px 14px',
                      borderRadius: 12,
                      background: 'rgba(244, 114, 182, 0.11)',
                      borderLeft: '4px solid #f472b6',
                      fontSize: 13.5,
                      color: '#fce7f3',
                    }}
                  >
                    <strong style={{ color: '#f9a8d4' }}>✦ Minerva Uyarısı: </strong>
                    {blk.watchOut}
                  </div>
                )}
              </div>
            ))}

            {/* 3 SORULUK DERS SONU KONTROLÜ */}
            <GrammarLessonQuiz
              lessonId={activeLesson.id}
              checks={activeLesson.quickChecks}
              assistantName="Minerva"
            />
          </div>
        </div>
      </div>
    </section>
  );
};
