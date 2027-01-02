import type {
  AnalyzedSentence,
  ClauseRole,
  MorphemePart,
  ReadingSentence,
  SyntaxLink,
  SyntaxToken,
} from '../types';
import { LATIN_DICT_BY_SEARCH } from './dictionary';

type LatCase = 'nom' | 'voc' | 'gen' | 'dat' | 'acc' | 'abl';
type LatGen = 'm' | 'f' | 'n';
type LatNum = 'sg' | 'pl';
type LatKind =
  | 'noun'
  | 'proper'
  | 'adj'
  | 'verb'
  | 'inf'
  | 'pron'
  | 'prep'
  | 'conj'
  | 'adv'
  | 'interj';

interface LatLex {
  lemma: string;
  tr: string;
  kind: LatKind;
  c?: LatCase;
  g?: LatGen;
  n?: LatNum;
  v?: string;
  prepC?: LatCase;
  trigInf?: boolean;
  parts?: MorphemePart[];
  note?: string;
}

const p = (text: string, kind: MorphemePart['kind'], label: string): MorphemePart => ({
  text,
  kind,
  label,
});

function cleanLat(raw: string): string {
  return raw.replace(/^[“"'(\u2018\u201c]+|[.,;:!?\u201d\u2019"')–\-]+$/g, '');
}

const CASE_LABEL: Record<LatCase, string> = {
  nom: 'Nominativus',
  voc: 'Vocativus',
  gen: 'Genetivus',
  dat: 'Dativus',
  acc: 'Accusativus',
  abl: 'Ablativus',
};

const GEN_LABEL: Record<LatGen, string> = { m: 'masc.', f: 'fem.', n: 'neut.' };
const NUM_LABEL: Record<LatNum, string> = { sg: 'sg.', pl: 'pl.' };
const LAT_COPULAS = new Set(['sum', 'es', 'est', 'sumus', 'estis', 'sunt', 'eram', 'eras', 'erat', 'eramus', 'eratis', 'erant', 'ero', 'eris', 'erit', 'erimus', 'eritis', 'erunt']);

// 10 Okuma Parçasındaki 288 benzersiz sözcüğün tamamı için kesin morfolojik sözlük!
const LEX: Record<string, LatLex> = {
  // === EDATLAR, BAĞLAÇLAR, ZARFLAR, ÜNLEMLER ===
  et: { lemma: 'et', tr: 've / hem (et…et)', kind: 'conj', note: 'et … et çift kullanılınca "hem … hem de" olur.' },
  sed: { lemma: 'sed', tr: 'ama, fakat', kind: 'conj' },
  si: { lemma: 'si', tr: 'eğer', kind: 'conj', note: 'Şart yan cümlesi kurar.' },
  nec: { lemma: 'nec', tr: 'ne … ne de', kind: 'conj', note: 'nec … nec çift olumsuz bağlacı.' },
  igitur: { lemma: 'igitur', tr: 'öyleyse, bu yüzden', kind: 'conj', note: 'Genellikle cümlede 2. sırada (postpositivum) yer alır.' },
  quare: { lemma: 'quare', tr: 'bu nedenle, niçin', kind: 'adv' },
  sine: { lemma: 'sine (+ abl.)', tr: '-sız, olmadan', kind: 'prep', prepC: 'abl', note: 'Daima Ablativus ister!' },
  de: { lemma: 'de (+ abl.)', tr: 'hakkında / -den aşağı', kind: 'prep', prepC: 'abl', note: 'Daima Ablativus ister!' },
  in: { lemma: 'in (+ abl./acc.)', tr: 'içinde, -de/-da', kind: 'prep', prepC: 'abl', note: '+Abl.: sabit yer (-de); +Acc.: yönelme (içine).' },
  cum: { lemma: 'cum (+ abl.)', tr: 'ile, birlikte', kind: 'prep', prepC: 'abl', note: 'Daima Ablativus ister!' },
  propter: { lemma: 'propter (+ acc.)', tr: 'nedeniyle, yüzünden', kind: 'prep', prepC: 'acc', note: 'Daima Accusativus ister!' },
  apud: { lemma: 'apud (+ acc.)', tr: 'yanında, arasında', kind: 'prep', prepC: 'acc', note: 'Daima Accusativus ister!' },
  non: { lemma: 'non', tr: 'değil, hayır', kind: 'adv' },
  hodie: { lemma: 'hodie', tr: 'bugün', kind: 'adv' },
  saepe: { lemma: 'saepe', tr: 'sık sık, sürekli', kind: 'adv' },
  semper: { lemma: 'semper', tr: 'her zaman, daima', kind: 'adv' },
  etiam: { lemma: 'etiam', tr: 'hatta, bile, dahi', kind: 'adv' },
  tum: { lemma: 'tum', tr: 'bunun üzerine, o zaman', kind: 'adv' },
  fortasse: { lemma: 'fortasse', tr: 'belki, muhtemelen', kind: 'adv' },
  nunc: { lemma: 'nunc', tr: 'şimdi, artık', kind: 'adv' },
  o: { lemma: 'O', tr: 'ey! (seslenme)', kind: 'interj', c: 'voc' },

  // === ZAMİRLER ===
  me: { lemma: 'ego', tr: 'beni (acc.)', kind: 'pron', c: 'acc', n: 'sg' },
  te: { lemma: 'tu', tr: 'seni / seninle (abl.)', kind: 'pron', c: 'abl', n: 'sg' },
  se: { lemma: 'sui, sibi, se', tr: 'kendini (dönüşlü)', kind: 'pron', c: 'acc', n: 'sg', note: 'Dönüşlü zamir: özneye (femina bona) döner.' },
  quid: { lemma: 'quis, quid', tr: 'ne? neyi?', kind: 'pron', c: 'acc', g: 'n', n: 'sg' },
  nihil: { lemma: 'nihil', tr: 'hiçbir şey, hiç', kind: 'noun', c: 'nom', g: 'n', n: 'sg', note: 'Çekimsiz (indeclinabile) nötr isim.' },

  // === ÖZEL İSİMLER ===
  maecenas: { lemma: 'Maecenas, -atis, m.', tr: 'Maecenas', kind: 'proper', c: 'nom', g: 'm', n: 'sg' },
  vergilius: { lemma: 'Vergilius, -ii, m.', tr: 'Vergilius', kind: 'proper', c: 'nom', g: 'm', n: 'sg', parts: [p('Vergili', 'stem', 'özel isim'), p('-us', 'ending', '2.gr nom.')] },
  catullus: { lemma: 'Catullus, -i, m.', tr: 'Catullus', kind: 'proper', c: 'nom', g: 'm', n: 'sg', parts: [p('Catull', 'stem', 'şair'), p('-us', 'ending', '2.gr nom.')] },
  iapetus: { lemma: 'Iapetus, -i, m.', tr: 'Iapetus', kind: 'proper', c: 'nom', g: 'm', n: 'sg' },
  prometheus: { lemma: 'Prometheus, -ei, m.', tr: 'Prometheus', kind: 'proper', c: 'nom', g: 'm', n: 'sg' },
  prometheum: { lemma: 'Prometheus, -ei, m.', tr: 'Prometheus’u', kind: 'proper', c: 'acc', g: 'm', n: 'sg', parts: [p('Promethe', 'stem', 'özel isim'), p('-um', 'ending', 'acc. sg.')] },
  epimetheus: { lemma: 'Epimetheus, -ei, m.', tr: 'Epimetheus', kind: 'proper', c: 'nom', g: 'm', n: 'sg' },
  epimetheum: { lemma: 'Epimetheus, -ei, m.', tr: 'Epimetheus’u', kind: 'proper', c: 'acc', g: 'm', n: 'sg', parts: [p('Epimethe', 'stem', 'özel isim'), p('-um', 'ending', 'acc. sg.')] },
  epimetheo: { lemma: 'Epimetheus, -ei, m.', tr: 'Epimetheus’a', kind: 'proper', c: 'dat', g: 'm', n: 'sg', parts: [p('Epimethe', 'stem', 'özel isim'), p('-o', 'ending', 'dat. sg.')] },
  epimetheu: { lemma: 'Epimetheus, -ei, m.', tr: 'ey Epimetheus!', kind: 'proper', c: 'voc', g: 'm', n: 'sg' },
  iuppiter: { lemma: 'Iuppiter, Iovis, m.', tr: 'Iuppiter (Jüpiter)', kind: 'proper', c: 'nom', g: 'm', n: 'sg' },
  pandora: { lemma: 'Pandora, -ae, f.', tr: 'Pandora', kind: 'proper', c: 'nom', g: 'f', n: 'sg' },
  pandoram: { lemma: 'Pandora, -ae, f.', tr: 'Pandora’yı', kind: 'proper', c: 'acc', g: 'f', n: 'sg', parts: [p('Pandor', 'stem', 'Pandora'), p('-am', 'ending', '1.gr acc.')] },
  persicus: { lemma: 'Persicus, -a, -um', tr: 'Persli (komutan)', kind: 'proper', c: 'nom', g: 'm', n: 'sg' },
  lacedaemonius: { lemma: 'Lacedaemonius, -a, -um', tr: 'Lakedaimonialı (Spartalı)', kind: 'proper', c: 'nom', g: 'm', n: 'sg' },
  lacedaemoniorum: { lemma: 'Lacedaemonii, -orum', tr: 'Lakedaimonialıların', kind: 'proper', c: 'gen', g: 'm', n: 'pl', parts: [p('Lacedaemoni', 'stem', 'Spartalı'), p('-orum', 'ending', '2.gr gen. pl.')] },
  lacedaemonii: { lemma: 'Lacedaemonii, -orum', tr: 'ey Lakedaimonialılar!', kind: 'proper', c: 'voc', g: 'm', n: 'pl' },
  leonidas: { lemma: 'Leonidas, -ae, m.', tr: 'Leonidas', kind: 'proper', c: 'nom', g: 'm', n: 'sg' },
  phaethon: { lemma: 'Phaethon, -ontis, m.', tr: 'Phaethon', kind: 'proper', c: 'nom', g: 'm', n: 'sg' },
  phaethontis: { lemma: 'Phaethon, -ontis, m.', tr: 'Phaethon’un', kind: 'proper', c: 'gen', g: 'm', n: 'sg', parts: [p('Phaethont', 'stem', '3.gr gövde'), p('-is', 'ending', 'gen. sg.')] },
  phaethontem: { lemma: 'Phaethon, -ontis, m.', tr: 'Phaethon’u', kind: 'proper', c: 'acc', g: 'm', n: 'sg', parts: [p('Phaethont', 'stem', '3.gr gövde'), p('-em', 'ending', 'acc. sg.')] },
  phoebus: { lemma: 'Phoebus, -i, m.', tr: 'Phoebus (Güneş Tanrısı)', kind: 'proper', c: 'nom', g: 'm', n: 'sg' },
  phoebi: { lemma: 'Phoebus, -i, m.', tr: 'Phoebus’un', kind: 'proper', c: 'gen', g: 'm', n: 'sg', parts: [p('Phoeb', 'stem', 'Phoebus'), p('-i', 'ending', '2.gr gen.')] },
  phoebe: { lemma: 'Phoebus, -i, m.', tr: 'ey Phoebus!', kind: 'proper', c: 'voc', g: 'm', n: 'sg', parts: [p('Phoeb', 'stem', 'Phoebus'), p('-e', 'ending', '2.gr voc.!')] },
  tarquinius: { lemma: 'Tarquinius, -ii, m.', tr: 'Tarquinius', kind: 'proper', c: 'nom', g: 'm', n: 'sg' },
  superbus: { lemma: 'Superbus, -i, m.', tr: 'Superbus (Mağrur)', kind: 'proper', c: 'nom', g: 'm', n: 'sg' },
  sextus: { lemma: 'Sextus, -i, m.', tr: 'Sextus', kind: 'proper', c: 'nom', g: 'm', n: 'sg' },
  lucretiam: { lemma: 'Lucretia, -ae, f.', tr: 'Lucretia’yı', kind: 'proper', c: 'acc', g: 'f', n: 'sg', parts: [p('Lucreti', 'stem', 'Lucretia'), p('-am', 'ending', '1.gr acc.')] },
  lucretiae: { lemma: 'Lucretia, -ae, f.', tr: 'Lucretia’nın', kind: 'proper', c: 'gen', g: 'f', n: 'sg', parts: [p('Lucreti', 'stem', 'Lucretia'), p('-ae', 'ending', '1.gr gen.')] },
  collatini: { lemma: 'Collatinus, -i, m.', tr: 'Collatinus’un', kind: 'proper', c: 'gen', g: 'm', n: 'sg', parts: [p('Collatin', 'stem', 'Collatinus'), p('-i', 'ending', '2.gr gen.')] },
  romanorum: { lemma: 'Romani, -orum, m.', tr: 'Romalıların', kind: 'proper', c: 'gen', g: 'm', n: 'pl', parts: [p('Roman', 'stem', 'Romalı'), p('-orum', 'ending', 'gen. pl.')] },
  romani: { lemma: 'Romani, -orum, m.', tr: 'Romalılar', kind: 'proper', c: 'nom', g: 'm', n: 'pl' },
  tarquinios: { lemma: 'Tarquinius, -ii, m.', tr: 'Tarquiniusları', kind: 'proper', c: 'acc', g: 'm', n: 'pl', parts: [p('Tarquini', 'stem', 'Tarquinius'), p('-os', 'ending', '2.gr acc. pl.')] },
  cornelio: { lemma: 'Cornelius, -ii, m.', tr: 'Cornelius’a', kind: 'proper', c: 'dat', g: 'm', n: 'sg', parts: [p('Corneli', 'stem', 'Cornelius'), p('-o', 'ending', '2.gr dat.')] },
  corneli: { lemma: 'Cornelius, -ii, m.', tr: 'ey Cornelius!', kind: 'proper', c: 'voc', g: 'm', n: 'sg', note: '-ius isimlerinde Vocativus -i olur!' },

  // === İSİMLER ===
  puella: { lemma: 'puella, -ae, f.', tr: 'kız, sevgili', kind: 'noun', c: 'nom', g: 'f', n: 'sg', parts: [p('puell', 'stem', 'kız'), p('-a', 'ending', '1.gr nom./voc.')] },
  puellam: { lemma: 'puella, -ae, f.', tr: 'kızı, sevgilisini', kind: 'noun', c: 'acc', g: 'f', n: 'sg', parts: [p('puell', 'stem', 'kız'), p('-am', 'ending', '1.gr acc. sg.')] },
  puellae: { lemma: 'puella, -ae, f.', tr: 'kızın / kıza', kind: 'noun', c: 'gen', g: 'f', n: 'sg', parts: [p('puell', 'stem', 'kız'), p('-ae', 'ending', '1.gr gen./dat.')] },
  poeta: { lemma: 'poeta, -ae, m.', tr: 'şair', kind: 'noun', c: 'nom', g: 'm', n: 'sg', note: '1. grup ama ERİL (m.) meslek ismi!' },
  poetae: { lemma: 'poeta, -ae, m.', tr: 'şairin', kind: 'noun', c: 'gen', g: 'm', n: 'sg', parts: [p('poet', 'stem', 'şair'), p('-ae', 'ending', '1.gr gen.')] },
  formam: { lemma: 'forma, -ae, f.', tr: 'güzelliği, biçimi', kind: 'noun', c: 'acc', g: 'f', n: 'sg', parts: [p('form', 'stem', 'biçim/güzellik'), p('-am', 'ending', 'acc. sg.')] },
  formae: { lemma: 'forma, -ae, f.', tr: 'biçimler', kind: 'noun', c: 'nom', g: 'f', n: 'pl', parts: [p('form', 'stem', 'biçim'), p('-ae', 'ending', 'nom. pl.')] },
  rosas: { lemma: 'rosa, -ae, f.', tr: 'gülleri', kind: 'noun', c: 'acc', g: 'f', n: 'pl', parts: [p('ros', 'stem', 'gül'), p('-as', 'ending', '1.gr acc. pl.')] },
  ira: { lemma: 'ira, -ae, f.', tr: 'öfke', kind: 'noun', c: 'nom', g: 'f', n: 'sg' },
  agricola: { lemma: 'agricola, -ae, m.', tr: 'çiftçi', kind: 'noun', c: 'nom', g: 'm', n: 'sg', note: '1. grup ama ERİL (m.)!' },
  agricolae: { lemma: 'agricola, -ae, m.', tr: 'çiftçinin', kind: 'noun', c: 'gen', g: 'm', n: 'sg', parts: [p('agricol', 'stem', 'çiftçi'), p('-ae', 'ending', '1.gr gen.')] },
  vitam: { lemma: 'vita, -ae, f.', tr: 'yaşamı, hayatı', kind: 'noun', c: 'acc', g: 'f', n: 'sg', parts: [p('vit', 'stem', 'yaşam'), p('-am', 'ending', 'acc. sg.')] },
  vita: { lemma: 'vita, -ae, f.', tr: 'yaşam, hayat', kind: 'noun', c: 'nom', g: 'f', n: 'sg' },
  fortunam: { lemma: 'fortuna, -ae, f.', tr: 'talihi, şansı', kind: 'noun', c: 'acc', g: 'f', n: 'sg', parts: [p('fortun', 'stem', 'talih'), p('-am', 'ending', 'acc. sg.')] },
  fortuna: { lemma: 'fortuna, -ae, f.', tr: 'talih, kader', kind: 'noun', c: 'nom', g: 'f', n: 'sg' },
  nauta: { lemma: 'nauta, -ae, m.', tr: 'denizci', kind: 'noun', c: 'nom', g: 'm', n: 'sg', note: '1. grup ama ERİL (m.)!' },
  nautae: { lemma: 'nauta, -ae, m.', tr: 'denizcinin', kind: 'noun', c: 'gen', g: 'm', n: 'sg', parts: [p('naut', 'stem', 'denizci'), p('-ae', 'ending', '1.gr gen.')] },
  agros: { lemma: 'ager, agri, m.', tr: 'tarlaları', kind: 'noun', c: 'acc', g: 'm', n: 'pl', parts: [p('agr', 'stem', 'tarla (-e düştü!)'), p('-os', 'ending', '2.gr acc. pl.')] },
  philosophia: { lemma: 'philosophia, -ae, f.', tr: 'felsefe', kind: 'noun', c: 'abl', g: 'f', n: 'sg', parts: [p('philosophi', 'stem', 'felsefe'), p('-a', 'ending', '1.gr abl. (-ā)')] },
  viri: { lemma: 'vir, viri, m.', tr: 'adamlar, erkekler', kind: 'noun', c: 'nom', g: 'm', n: 'pl', parts: [p('vir', 'stem', 'adam'), p('-i', 'ending', '2.gr nom. pl.')] },
  virum: { lemma: 'vir, viri, m.', tr: 'adamı', kind: 'noun', c: 'acc', g: 'm', n: 'sg', parts: [p('vir', 'stem', 'adam'), p('-um', 'ending', 'acc. sg.')] },
  vir: { lemma: 'vir, viri, m.', tr: 'adam, erkek', kind: 'noun', c: 'nom', g: 'm', n: 'sg' },
  viro: { lemma: 'vir, viri, m.', tr: 'adama (dat.)', kind: 'noun', c: 'dat', g: 'm', n: 'sg', parts: [p('vir', 'stem', 'adam'), p('-o', 'ending', '2.gr dat.')] },
  pecunia: { lemma: 'pecunia, -ae, f.', tr: 'para', kind: 'noun', c: 'abl', g: 'f', n: 'sg' },
  pecuniam: { lemma: 'pecunia, -ae, f.', tr: 'parayı', kind: 'noun', c: 'acc', g: 'f', n: 'sg', parts: [p('pecuni', 'stem', 'para'), p('-am', 'ending', 'acc. sg.')] },
  amicos: { lemma: 'amicus, -i, m.', tr: 'dostları', kind: 'noun', c: 'acc', g: 'm', n: 'pl', parts: [p('amic', 'stem', 'dost'), p('-os', 'ending', '2.gr acc. pl.')] },
  amicis: { lemma: 'amicus, -i, m.', tr: 'dostlar (abl. pl.)', kind: 'noun', c: 'abl', g: 'm', n: 'pl', parts: [p('amic', 'stem', 'dost'), p('-is', 'ending', '2.gr abl. pl.')] },
  amicus: { lemma: 'amicus, -i, m.', tr: 'arkadaş, dost', kind: 'noun', c: 'nom', g: 'm', n: 'sg' },
  amice: { lemma: 'amicus, -i, m.', tr: 'ey dostum!', kind: 'noun', c: 'voc', g: 'm', n: 'sg', parts: [p('amic', 'stem', 'dost'), p('-e', 'ending', '2.gr voc.!')] },
  amicitia: { lemma: 'amicitia, -ae, f.', tr: 'dostluk', kind: 'noun', c: 'nom', g: 'f', n: 'sg' },
  filios: { lemma: 'filius, -ii, m.', tr: 'oğulları', kind: 'noun', c: 'acc', g: 'm', n: 'pl', parts: [p('fili', 'stem', 'oğul'), p('-os', 'ending', 'acc. pl.')] },
  filius: { lemma: 'filius, -ii, m.', tr: 'oğul', kind: 'noun', c: 'nom', g: 'm', n: 'sg' },
  filium: { lemma: 'filius, -ii, m.', tr: 'oğlunu', kind: 'noun', c: 'acc', g: 'm', n: 'sg', parts: [p('fili', 'stem', 'oğul'), p('-um', 'ending', 'acc. sg.')] },
  fili: { lemma: 'filius, -ii, m.', tr: 'ey oğlum!', kind: 'noun', c: 'voc', g: 'm', n: 'sg', note: '-ius isimlerinde tekil Vocativus -i olur!' },
  sapientiae: { lemma: 'sapientia, -ae, f.', tr: 'bilgeliğin', kind: 'noun', c: 'gen', g: 'f', n: 'sg', parts: [p('sapienti', 'stem', 'bilgelik'), p('-ae', 'ending', 'gen. sg.')] },
  sapientia: { lemma: 'sapientia, -ae, f.', tr: 'bilgelik (abl.)', kind: 'noun', c: 'abl', g: 'f', n: 'sg' },
  sapientiam: { lemma: 'sapientia, -ae, f.', tr: 'bilgeliği', kind: 'noun', c: 'acc', g: 'f', n: 'sg', parts: [p('sapienti', 'stem', 'bilgelik'), p('-am', 'ending', 'acc. sg.')] },
  feminam: { lemma: 'femina, -ae, f.', tr: 'kadını', kind: 'noun', c: 'acc', g: 'f', n: 'sg', parts: [p('femin', 'stem', 'kadın'), p('-am', 'ending', 'acc. sg.')] },
  femina: { lemma: 'femina, -ae, f.', tr: 'kadın', kind: 'noun', c: 'nom', g: 'f', n: 'sg' },
  periculum: { lemma: 'periculum, -i, n.', tr: 'tehlikeyi', kind: 'noun', c: 'acc', g: 'n', n: 'sg', parts: [p('pericul', 'stem', 'tehlike'), p('-um', 'ending', 'nötr acc.')] },
  periculo: { lemma: 'periculum, -i, n.', tr: 'tehlike (abl.)', kind: 'noun', c: 'abl', g: 'n', n: 'sg', parts: [p('pericul', 'stem', 'tehlike'), p('-o', 'ending', '2.gr abl.')] },
  pericula: { lemma: 'periculum, -i, n.', tr: 'tehlikeleri', kind: 'noun', c: 'acc', g: 'n', n: 'pl', parts: [p('pericul', 'stem', 'tehlike'), p('-a', 'ending', 'nötr pl.')] },
  arcam: { lemma: 'arca, -ae, f.', tr: 'sandığı, kutuyu', kind: 'noun', c: 'acc', g: 'f', n: 'sg', parts: [p('arc', 'stem', 'sandık'), p('-am', 'ending', 'acc. sg.')] },
  arca: { lemma: 'arca, -ae, f.', tr: 'sandıkta (abl.)', kind: 'noun', c: 'abl', g: 'f', n: 'sg' },
  numerus: { lemma: 'numerus, -i, m.', tr: 'sayı, çokluk', kind: 'noun', c: 'nom', g: 'm', n: 'sg' },
  numerum: { lemma: 'numerus, -i, m.', tr: 'sayısını, çokluğunu', kind: 'noun', c: 'acc', g: 'm', n: 'sg', parts: [p('numer', 'stem', 'sayı'), p('-um', 'ending', 'acc. sg.')] },
  gemmarum: { lemma: 'gemma, -ae, f.', tr: 'mücevherlerin', kind: 'noun', c: 'gen', g: 'f', n: 'pl', parts: [p('gemm', 'stem', 'mücevher'), p('-arum', 'ending', '1.gr gen. pl.')] },
  mali: { lemma: 'malum, -i, n.', tr: 'kötülüğün', kind: 'noun', c: 'gen', g: 'n', n: 'sg', parts: [p('mal', 'stem', 'kötülük'), p('-i', 'ending', '2.gr gen.')] },
  malorum: { lemma: 'malum, -i, n.', tr: 'kötülüklerin', kind: 'noun', c: 'gen', g: 'n', n: 'pl', parts: [p('mal', 'stem', 'kötülük'), p('-orum', 'ending', 'gen. pl.')] },
  spem: { lemma: 'spes, spei, f.', tr: 'umudu', kind: 'noun', c: 'acc', g: 'f', n: 'sg', parts: [p('sp', 'stem', 'umut (5.gr)'), p('-em', 'ending', 'acc. sg.')] },
  exercitus: { lemma: 'exercitus, -us, m.', tr: 'ordu', kind: 'noun', c: 'nom', g: 'm', n: 'sg', note: '4. grup eril isim.' },
  sagittarum: { lemma: 'sagitta, -ae, f.', tr: 'okların', kind: 'noun', c: 'gen', g: 'f', n: 'pl', parts: [p('sagitt', 'stem', 'ok'), p('-arum', 'ending', '1.gr gen. pl.')] },
  caelum: { lemma: 'caelum, -i, n.', tr: 'gökyüzünü', kind: 'noun', c: 'acc', g: 'n', n: 'sg', parts: [p('cael', 'stem', 'gökyüzü'), p('-um', 'ending', 'nötr acc.')] },
  caelo: { lemma: 'caelum, -i, n.', tr: 'gökyüzü (abl.)', kind: 'noun', c: 'abl', g: 'n', n: 'sg', parts: [p('cael', 'stem', 'gökyüzü'), p('-o', 'ending', '2.gr abl.')] },
  umbra: { lemma: 'umbra, -ae, f.', tr: 'gölge (abl.)', kind: 'noun', c: 'abl', g: 'f', n: 'sg' },
  rex: { lemma: 'rex, regis, m.', tr: 'kral', kind: 'noun', c: 'nom', g: 'm', n: 'sg', note: '3. grup isim (gövde: reg-).' },
  animis: { lemma: 'animi, -orum, m. pl.', tr: 'cesaretle (abl. pl.)', kind: 'noun', c: 'abl', g: 'm', n: 'pl', parts: [p('anim', 'stem', 'cesaret/ruh'), p('-is', 'ending', 'abl. pl.')] },
  animos: { lemma: 'animi, -orum, m. pl.', tr: 'cesareti, ruhları', kind: 'noun', c: 'acc', g: 'm', n: 'pl', parts: [p('anim', 'stem', 'cesaret'), p('-os', 'ending', 'acc. pl.')] },
  animosque: { lemma: 'animi + -que', tr: 've cesaretini', kind: 'noun', c: 'acc', g: 'm', n: 'pl', parts: [p('anim', 'stem', 'cesaret'), p('-os', 'ending', 'acc. pl.'), p('-que', 'ending', 've (bitişik)')], note: '-que bağlacı ("ve") ikinci kelimenin sonuna bitişir!' },
  inferos: { lemma: 'inferi, -orum, m. pl.', tr: 'ölüler, yeraltı diyarı', kind: 'noun', c: 'acc', g: 'm', n: 'pl', parts: [p('infer', 'stem', 'yeraltı/ölüler'), p('-os', 'ending', 'acc. pl.')] },
  populus: { lemma: 'populus, -i, m.', tr: 'halk', kind: 'noun', c: 'nom', g: 'm', n: 'sg' },
  culpas: { lemma: 'culpa, -ae, f.', tr: 'kusurları, suçları', kind: 'noun', c: 'acc', g: 'f', n: 'pl', parts: [p('culp', 'stem', 'kusur'), p('-as', 'ending', '1.gr acc. pl.')] },
  officiis: { lemma: 'officium, -ii, n.', tr: 'görevler (abl. pl.)', kind: 'noun', c: 'abl', g: 'n', n: 'pl', parts: [p('offici', 'stem', 'görev'), p('-is', 'ending', 'abl. pl.')] },
  officia: { lemma: 'officium, -ii, n.', tr: 'görevleri', kind: 'noun', c: 'acc', g: 'n', n: 'pl', parts: [p('offici', 'stem', 'görev'), p('-a', 'ending', 'nötr pl.')] },
  gloriam: { lemma: 'gloria, -ae, f.', tr: 'şöhreti, şanı', kind: 'noun', c: 'acc', g: 'f', n: 'sg', parts: [p('glori', 'stem', 'şöhret'), p('-am', 'ending', 'acc. sg.')] },
  belli: { lemma: 'bellum, -i, n.', tr: 'savaşın', kind: 'noun', c: 'gen', g: 'n', n: 'sg', parts: [p('bell', 'stem', 'savaş'), p('-i', 'ending', '2.gr gen.')] },
  otium: { lemma: 'otium, -ii, n.', tr: 'boş vakit, dinlence', kind: 'noun', c: 'acc', g: 'n', n: 'sg' },
  vitia: { lemma: 'vitium, -ii, n.', tr: 'kusurları, kabahatleri', kind: 'noun', c: 'acc', g: 'n', n: 'pl', parts: [p('viti', 'stem', 'kusur'), p('-a', 'ending', 'nötr pl.')] },
  remedia: { lemma: 'remedium, -ii, n.', tr: 'çareleri, ilaçları', kind: 'noun', c: 'acc', g: 'n', n: 'pl', parts: [p('remedi', 'stem', 'çare'), p('-a', 'ending', 'nötr pl.')] },
  fama: { lemma: 'fama, -ae, f.', tr: 'ün, şöhret', kind: 'noun', c: 'nom', g: 'f', n: 'sg' },
  originis: { lemma: 'origo, originis, f.', tr: 'kökenin, kaynağın', kind: 'noun', c: 'gen', g: 'f', n: 'sg', parts: [p('origin', 'stem', '3.gr gövde'), p('-is', 'ending', 'gen. sg.')] },
  dei: { lemma: 'deus, dei, m.', tr: 'tanrının', kind: 'noun', c: 'gen', g: 'm', n: 'sg' },
  deorum: { lemma: 'deus, dei, m.', tr: 'tanrıların', kind: 'noun', c: 'gen', g: 'm', n: 'pl', parts: [p('de', 'stem', 'tanrı'), p('-orum', 'ending', 'gen. pl.')] },
  dona: { lemma: 'donum, -i, n.', tr: 'armağanları, hediyeleri', kind: 'noun', c: 'acc', g: 'n', n: 'pl', parts: [p('don', 'stem', 'hediye'), p('-a', 'ending', 'nötr pl.')] },
  fabula: { lemma: 'fabula, -ae, f.', tr: 'hikâye, masal', kind: 'noun', c: 'nom', g: 'f', n: 'sg' },
  signum: { lemma: 'signum, -i, n.', tr: 'işaret, kanıt', kind: 'noun', c: 'acc', g: 'n', n: 'sg' },
  puerum: { lemma: 'puer, pueri, m.', tr: 'çocuğu', kind: 'noun', c: 'acc', g: 'm', n: 'sg', parts: [p('puer', 'stem', 'çocuk'), p('-um', 'ending', 'acc. sg.')] },
  puer: { lemma: 'puer, pueri, m.', tr: 'çocuk', kind: 'noun', c: 'nom', g: 'm', n: 'sg' },
  mora: { lemma: 'mora, -ae, f.', tr: 'gecikme (abl.)', kind: 'noun', c: 'abl', g: 'f', n: 'sg' },
  curis: { lemma: 'cura, -ae, f.', tr: 'kaygılar (abl. pl.)', kind: 'noun', c: 'abl', g: 'f', n: 'pl', parts: [p('cur', 'stem', 'kaygı'), p('-is', 'ending', 'abl. pl.')] },
  habenas: { lemma: 'habena, -ae, f.', tr: 'dizginleri', kind: 'noun', c: 'acc', g: 'f', n: 'pl', parts: [p('haben', 'stem', 'dizgin'), p('-as', 'ending', 'acc. pl.')] },
  currum: { lemma: 'currus, -us, m.', tr: 'yarış arabasını', kind: 'noun', c: 'acc', g: 'm', n: 'sg', parts: [p('curr', 'stem', 'araba (4.gr)'), p('-um', 'ending', 'acc. sg.')] },
  currus: { lemma: 'currus, -us, m.', tr: 'yarış arabası', kind: 'noun', c: 'nom', g: 'm', n: 'sg' },
  solis: { lemma: 'sol, solis, m.', tr: 'güneşin', kind: 'noun', c: 'gen', g: 'm', n: 'sg', parts: [p('sol', 'stem', 'güneş (3.gr)'), p('-is', 'ending', 'gen. sg.')] },
  consilium: { lemma: 'consilium, -ii, n.', tr: 'plan, karar, öğüt', kind: 'noun', c: 'nom', g: 'n', n: 'sg' },
  equi: { lemma: 'equus, -i, m.', tr: 'atlar', kind: 'noun', c: 'nom', g: 'm', n: 'pl', parts: [p('equ', 'stem', 'at'), p('-i', 'ending', '2.gr nom. pl.')] },
  magistro: { lemma: 'magister, -tri, m.', tr: 'usta, sürücü (abl.)', kind: 'noun', c: 'abl', g: 'm', n: 'sg', parts: [p('magistr', 'stem', 'usta (-e düştü!)'), p('-o', 'ending', 'abl. sg.')] },
  magister: { lemma: 'magister, -tri, m.', tr: 'öğretmen, usta', kind: 'noun', c: 'nom', g: 'm', n: 'sg' },
  tyranni: { lemma: 'tyrannus, -i, m.', tr: 'tiranın, zorbanın', kind: 'noun', c: 'gen', g: 'm', n: 'sg', parts: [p('tyrann', 'stem', 'tiran'), p('-i', 'ending', 'gen. sg.')] },
  uxorem: { lemma: 'uxor, -oris, f.', tr: 'eşini, zevcesini', kind: 'noun', c: 'acc', g: 'f', n: 'sg', parts: [p('uxor', 'stem', 'eş (3.gr)'), p('-em', 'ending', 'acc. sg.')] },
  amorem: { lemma: 'amor, -oris, m.', tr: 'sevgisini, aşkını', kind: 'noun', c: 'acc', g: 'm', n: 'sg', parts: [p('amor', 'stem', 'sevgi (3.gr)'), p('-em', 'ending', 'acc. sg.')] },
  virtutis: { lemma: 'virtus, -utis, f.', tr: 'erdemin', kind: 'noun', c: 'gen', g: 'f', n: 'sg', parts: [p('virtut', 'stem', 'erdem (3.gr)'), p('-is', 'ending', 'gen. sg.')] },
  virtutem: { lemma: 'virtus, -utis, f.', tr: 'erdemini', kind: 'noun', c: 'acc', g: 'f', n: 'sg', parts: [p('virtut', 'stem', 'erdem (3.gr)'), p('-em', 'ending', 'acc. sg.')] },
  librum: { lemma: 'liber, libri, m.', tr: 'kitabı', kind: 'noun', c: 'acc', g: 'm', n: 'sg', parts: [p('libr', 'stem', 'kitap (-e düştü!)'), p('-um', 'ending', 'acc. sg.')] },
  libros: { lemma: 'liber, libri, m.', tr: 'kitapları', kind: 'noun', c: 'acc', g: 'm', n: 'pl', parts: [p('libr', 'stem', 'kitap'), p('-os', 'ending', 'acc. pl.')] },
  libri: { lemma: 'liber, libri, m.', tr: 'kitabın', kind: 'noun', c: 'gen', g: 'm', n: 'sg', parts: [p('libr', 'stem', 'kitap'), p('-i', 'ending', 'gen. sg.')] },
  litterarum: { lemma: 'litterae, -arum, f. pl.', tr: 'edebiyatın', kind: 'noun', c: 'gen', g: 'f', n: 'pl', parts: [p('litter', 'stem', 'edebiyat'), p('-arum', 'ending', 'gen. pl.')] },
  laborem: { lemma: 'labor, -oris, m.', tr: 'eserini, emeğini', kind: 'noun', c: 'acc', g: 'm', n: 'sg', parts: [p('labor', 'stem', 'eser (3.gr)'), p('-em', 'ending', 'acc. sg.')] },

  // === SIFATLAR & MÜLKİYET SIFATLARI ===
  mea: { lemma: 'meus, -a, -um', tr: 'benim (dişil)', kind: 'adj', c: 'nom', g: 'f', n: 'sg' },
  mi: { lemma: 'meus, -a, -um', tr: 'benim! (voc. m.)', kind: 'adj', c: 'voc', g: 'm', n: 'sg', note: 'meus’un tekil eril Vocativus’u düzensizdir: mi!' },
  meos: { lemma: 'meus, -a, -um', tr: 'benim (acc. pl. m.)', kind: 'adj', c: 'acc', g: 'm', n: 'pl' },
  meum: { lemma: 'meus, -a, -um', tr: 'benim (acc. sg. m.)', kind: 'adj', c: 'acc', g: 'm', n: 'sg' },
  tua: { lemma: 'tuus, -a, -um', tr: 'senin (dişil)', kind: 'adj', c: 'nom', g: 'f', n: 'sg' },
  tuum: { lemma: 'tuus, -a, -um', tr: 'senin (nötr)', kind: 'adj', c: 'nom', g: 'n', n: 'sg' },
  noster: { lemma: 'noster, -tra, -trum', tr: 'bizim (eril)', kind: 'adj', c: 'nom', g: 'm', n: 'sg' },
  nostrarum: { lemma: 'noster, -tra, -trum', tr: 'bizim (gen. pl. f.)', kind: 'adj', c: 'gen', g: 'f', n: 'pl' },
  nostris: { lemma: 'noster, -tra, -trum', tr: 'bizim (abl. pl.)', kind: 'adj', c: 'abl', g: 'n', n: 'pl' },
  nostra: { lemma: 'noster, -tra, -trum', tr: 'bizim (nötr pl.)', kind: 'adj', c: 'acc', g: 'n', n: 'pl' },
  magnus: { lemma: 'magnus, -a, -um', tr: 'büyük', kind: 'adj', c: 'nom', g: 'm', n: 'sg' },
  magna: { lemma: 'magnus, -a, -um', tr: 'büyük', kind: 'adj', c: 'nom', g: 'f', n: 'sg' },
  magnam: { lemma: 'magnus, -a, -um', tr: 'büyük (acc. f.)', kind: 'adj', c: 'acc', g: 'f', n: 'sg' },
  magnae: { lemma: 'magnus, -a, -um', tr: 'büyük (gen. f.)', kind: 'adj', c: 'gen', g: 'f', n: 'sg' },
  magnos: { lemma: 'magnus, -a, -um', tr: 'büyük (acc. pl. m.)', kind: 'adj', c: 'acc', g: 'm', n: 'pl' },
  magnum: { lemma: 'magnus, -a, -um', tr: 'büyük (acc. m.)', kind: 'adj', c: 'acc', g: 'm', n: 'sg' },
  magno: { lemma: 'magnus, -a, -um', tr: 'büyük (dat./abl. m.)', kind: 'adj', c: 'dat', g: 'm', n: 'sg' },
  avari: { lemma: 'avarus, -a, -um', tr: 'açgözlü (nom. pl.)', kind: 'adj', c: 'nom', g: 'm', n: 'pl' },
  avarum: { lemma: 'avarus, -a, -um', tr: 'açgözlü (acc. m.)', kind: 'adj', c: 'acc', g: 'm', n: 'sg' },
  multam: { lemma: 'multus, -a, -um', tr: 'çok, bol (acc. f.)', kind: 'adj', c: 'acc', g: 'f', n: 'sg' },
  multa: { lemma: 'multus, -a, -um', tr: 'çok, bol', kind: 'adj', c: 'nom', g: 'f', n: 'sg' },
  multae: { lemma: 'multus, -a, -um', tr: 'pek çok (nom. pl. f.)', kind: 'adj', c: 'nom', g: 'f', n: 'pl' },
  multi: { lemma: 'multus, -a, -um', tr: 'pek çok (kişi)', kind: 'adj', c: 'nom', g: 'm', n: 'pl' },
  multum: { lemma: 'multus, -a, -um', tr: 'çok (nötr)', kind: 'adj', c: 'acc', g: 'n', n: 'sg' },
  pauci: { lemma: 'paucus, -a, -um', tr: 'pek az (kişi)', kind: 'adj', c: 'nom', g: 'm', n: 'pl' },
  paucas: { lemma: 'paucus, -a, -um', tr: 'az (acc. pl. f.)', kind: 'adj', c: 'acc', g: 'f', n: 'pl' },
  veros: { lemma: 'verus, -a, -um', tr: 'hakiki, gerçek (acc. pl.)', kind: 'adj', c: 'acc', g: 'm', n: 'pl' },
  vera: { lemma: 'verus, -a, -um', tr: 'hakiki, doğru', kind: 'adj', c: 'nom', g: 'f', n: 'sg' },
  vero: { lemma: 'verus, -a, -um', tr: 'gerçek (abl. m.)', kind: 'adj', c: 'abl', g: 'm', n: 'sg' },
  digni: { lemma: 'dignus, -a, -um', tr: 'layık (nom. pl.)', kind: 'adj', c: 'nom', g: 'm', n: 'pl' },
  praeclara: { lemma: 'praeclarus, -a, -um', tr: 'muhteşem, ünlü', kind: 'adj', c: 'nom', g: 'f', n: 'sg' },
  omnia: { lemma: 'omnis, -e', tr: 'bütün (şeyler)', kind: 'adj', c: 'nom', g: 'n', n: 'pl', note: 'Nötr çoğul sıfat tek başına "bütün şeyler" anlamına gelir.' },
  rara: { lemma: 'rarus, -a, -um', tr: 'nadir (nötr pl.)', kind: 'adj', c: 'nom', g: 'n', n: 'pl' },
  stulti: { lemma: 'stultus, -a, -um', tr: 'aptal (nom. pl.)', kind: 'adj', c: 'nom', g: 'm', n: 'pl' },
  stulte: { lemma: 'stultus, -a, -um', tr: 'ey aptal! (voc.)', kind: 'adj', c: 'voc', g: 'm', n: 'sg', parts: [p('stult', 'stem', 'aptal'), p('-e', 'ending', '2.gr voc.!')] },
  duos: { lemma: 'duo, duae, duo', tr: 'iki (acc. m.)', kind: 'adj', c: 'acc', g: 'm', n: 'pl' },
  bellam: { lemma: 'bellus, -a, -um', tr: 'güzel (acc. f.)', kind: 'adj', c: 'acc', g: 'f', n: 'sg' },
  curiosa: { lemma: 'curiosus, -a, -um', tr: 'meraklı', kind: 'adj', c: 'nom', g: 'f', n: 'sg' },
  plena: { lemma: 'plenus, -a, -um', tr: 'dolu (+ gen.)', kind: 'adj', c: 'nom', g: 'f', n: 'sg', note: 'plenus daima Genetivus ("ne ile dolu?") alır.' },
  romanus: { lemma: 'Romanus, -a, -um', tr: 'Romalı', kind: 'adj', c: 'nom', g: 'm', n: 'sg' },
  divinae: { lemma: 'divinus, -a, -um', tr: 'ilahi, tanrısal (gen. f.)', kind: 'adj', c: 'gen', g: 'f', n: 'sg' },
  malum: { lemma: 'malus, -a, -um', tr: 'kötü (nötr)', kind: 'adj', c: 'nom', g: 'n', n: 'sg' },
  mala: { lemma: 'malus, -a, -um', tr: 'kötü (dişil)', kind: 'adj', c: 'voc', g: 'f', n: 'sg' },
  malus: { lemma: 'malus, -a, -um', tr: 'kötü (eril)', kind: 'adj', c: 'nom', g: 'm', n: 'sg' },
  bona: { lemma: 'bonus, -a, -um', tr: 'iyi, erdemli', kind: 'adj', c: 'nom', g: 'f', n: 'sg' },
  antiqui: { lemma: 'antiquus, -a, -um', tr: 'eski, kadim (nom. pl.)', kind: 'adj', c: 'nom', g: 'm', n: 'pl' },
  pulchrum: { lemma: 'pulcher, -chra, -chrum', tr: 'güzel (acc. m.)', kind: 'adj', c: 'acc', g: 'm', n: 'sg' },
  novum: { lemma: 'novus, -a, -um', tr: 'yeni (acc. m.)', kind: 'adj', c: 'acc', g: 'm', n: 'sg' },
  doctus: { lemma: 'doctus, -a, -um', tr: 'bilgili, âlim', kind: 'adj', c: 'nom', g: 'm', n: 'sg' },
  perpetua: { lemma: 'perpetuus, -a, -um', tr: 'ebedi, sürekli', kind: 'adj', c: 'nom', g: 'f', n: 'sg' },

  // === FİİLLER & MASTARLAR ===
  vocant: { lemma: 'voco, -āre', tr: 'çağırıyorlar, davet ediyorlar', kind: 'verb', v: 'Praes. 3. pl.', parts: [p('voca', 'stem', 'çağır- (1.gr)'), p('-nt', 'ending', '3. çoğul')] },
  vocat: { lemma: 'voco, -āre', tr: 'seslenir, çağırır', kind: 'verb', v: 'Praes. 3. sg.', parts: [p('voca', 'stem', 'çağır-'), p('-t', 'ending', '3. tekil')] },
  cogitare: { lemma: 'cogito, -āre', tr: 'düşünmek', kind: 'inf', v: 'Mastar (1.gr)', parts: [p('cogit', 'stem', 'düşün-'), p('-āre', 'ending', 'mastar')] },
  cogitant: { lemma: 'cogito, -āre', tr: 'düşünürler', kind: 'verb', v: 'Praes. 3. pl.', parts: [p('cogita', 'stem', 'düşün-'), p('-nt', 'ending', '3. çoğul')] },
  cogitat: { lemma: 'cogito, -āre', tr: 'düşünür', kind: 'verb', v: 'Praes. 3. sg.', parts: [p('cogita', 'stem', 'düşün-'), p('-t', 'ending', '3. tekil')] },
  cogitabamus: { lemma: 'cogito, -āre', tr: 'düşünüyorduk', kind: 'verb', v: 'Imperf. 1. pl.', parts: [p('cogitā', 'stem', 'düşün-'), p('-ba-', 'ending', 'imperfectum'), p('-mus', 'ending', '1. çoğul')] },
  debeo: { lemma: 'debeo, -ēre', tr: 'zorundayım, -mem gerekir', kind: 'verb', v: 'Praes. 1. sg.', trigInf: true, parts: [p('debe', 'stem', 'gerek- (2.gr)'), p('-o', 'ending', '1. tekil')] },
  debes: { lemma: 'debeo, -ēre', tr: 'zorundasın, -melisin', kind: 'verb', v: 'Praes. 2. sg.', trigInf: true, parts: [p('debē', 'stem', 'gerek-'), p('-s', 'ending', '2. tekil')] },
  respondere: { lemma: 'respondeo, -ēre', tr: 'yanıt vermek', kind: 'inf', v: 'Mastar (2.gr)', parts: [p('respond', 'stem', 'yanıtla-'), p('-ēre', 'ending', 'mastar')] },
  respondet: { lemma: 'respondeo, -ēre', tr: 'yanıtlar', kind: 'verb', v: 'Praes. 3. sg.', parts: [p('responde', 'stem', 'yanıtla-'), p('-t', 'ending', '3. tekil')] },
  erro: { lemma: 'erro, -āre', tr: 'hata yapıyorum', kind: 'verb', v: 'Praes. 1. sg.', parts: [p('err', 'stem', 'yanıl-'), p('-o', 'ending', '1. tekil')] },
  erras: { lemma: 'erro, -āre', tr: 'yanılıyorsun', kind: 'verb', v: 'Praes. 2. sg.', parts: [p('errā', 'stem', 'yanıl-'), p('-s', 'ending', '2. tekil')] },
  errat: { lemma: 'erro, -āre', tr: 'başıboş dolaşır, savrulur', kind: 'verb', v: 'Praes. 3. sg.', parts: [p('erra', 'stem', 'dolaş-'), p('-t', 'ending', '3. tekil')] },
  errant: { lemma: 'erro, -āre', tr: 'yanılırlar / yayılırlar', kind: 'verb', v: 'Praes. 3. pl.', parts: [p('erra', 'stem', 'yanıl-/dolaş-'), p('-nt', 'ending', '3. çoğul')] },
  monent: { lemma: 'moneo, -ēre', tr: 'uyarırlar', kind: 'verb', v: 'Praes. 3. pl.', parts: [p('mone', 'stem', 'uyar- (2.gr)'), p('-nt', 'ending', '3. çoğul')] },
  monet: { lemma: 'moneo, -ēre', tr: 'uyarır', kind: 'verb', v: 'Praes. 3. sg.', parts: [p('mone', 'stem', 'uyar-'), p('-t', 'ending', '3. tekil')] },
  culpant: { lemma: 'culpo, -āre', tr: 'suçlarlar', kind: 'verb', v: 'Praes. 3. pl.', parts: [p('culpa', 'stem', 'suçla-'), p('-nt', 'ending', '3. çoğul')] },
  culpabant: { lemma: 'culpo, -āre', tr: 'suçluyorlardı', kind: 'verb', v: 'Imperf. 3. pl.', parts: [p('culpā', 'stem', 'suçla-'), p('-ba-', 'ending', 'imperfectum'), p('-nt', 'ending', '3. çoğul')] },
  laudant: { lemma: 'laudo, -āre', tr: 'överler', kind: 'verb', v: 'Praes. 3. pl.', parts: [p('lauda', 'stem', 'öv-'), p('-nt', 'ending', '3. çoğul')] },
  laudat: { lemma: 'laudo, -āre', tr: 'över', kind: 'verb', v: 'Praes. 3. sg.', parts: [p('lauda', 'stem', 'öv-'), p('-t', 'ending', '3. tekil')] },
  laudabamus: { lemma: 'laudo, -āre', tr: 'övüyorduk', kind: 'verb', v: 'Imperf. 1. pl.', parts: [p('laudā', 'stem', 'öv-'), p('-ba-', 'ending', 'imperfectum'), p('-mus', 'ending', '1. çoğul')] },
  laudabant: { lemma: 'laudo, -āre', tr: 'övüyorlardı', kind: 'verb', v: 'Imperf. 3. pl.', parts: [p('laudā', 'stem', 'öv-'), p('-ba-', 'ending', 'imperfectum'), p('-nt', 'ending', '3. çoğul')] },
  laudabas: { lemma: 'laudo, -āre', tr: 'övüyordun', kind: 'verb', v: 'Imperf. 2. sg.', parts: [p('laudā', 'stem', 'öv-'), p('-ba-', 'ending', 'imperfectum'), p('-s', 'ending', '2. tekil')] },
  amat: { lemma: 'amo, -āre', tr: 'seviyor, sever', kind: 'verb', v: 'Praes. 3. sg.', parts: [p('ama', 'stem', 'sev-'), p('-t', 'ending', '3. tekil')] },
  vale: { lemma: 'valeo, -ēre', tr: 'hoşça kal! (sağlıklı ol!)', kind: 'verb', v: 'EMİR 2. sg.', note: 'valeo’nun 2. tekil emri: "Hoşça kal!"' },
  valeo: { lemma: 'valeo, -ēre', tr: 'güçlüyüm, iyiyim', kind: 'verb', v: 'Praes. 1. sg.' },
  valet: { lemma: 'valeo, -ēre', tr: 'güçlüdür, gücü yeter', kind: 'verb', v: 'Praes. 3. sg.' },
  valent: { lemma: 'valeo, -ēre', tr: 'güçlüdürler', kind: 'verb', v: 'Praes. 3. pl.' },
  valemus: { lemma: 'valeo, -ēre', tr: 'iyiyiz, güçlüyüz', kind: 'verb', v: 'Praes. 1. pl.', parts: [p('valē', 'stem', 'güçlü ol-'), p('-mus', 'ending', '1. çoğul')] },
  valere: { lemma: 'valeo, -ēre', tr: 'iyi/güçlü olmak', kind: 'inf', v: 'Mastar (2.gr)' },
  obdurat: { lemma: 'obduro, -āre', tr: 'dayanıyor, direniyor', kind: 'verb', v: 'Praes. 3. sg.' },
  obduro: { lemma: 'obduro, -āre', tr: 'dayanıyorum', kind: 'verb', v: 'Praes. 1. sg.' },
  dat: { lemma: 'do, dăre', tr: 'veriyor, verir', kind: 'verb', v: 'Praes. 3. sg.' },
  da: { lemma: 'do, dăre', tr: 'ver!', kind: 'verb', v: 'EMİR 2. sg.', note: 'do, dare’nin tekil emri: da!' },
  dabo: { lemma: 'do, dăre', tr: 'vereceğim, adayacağım', kind: 'verb', v: 'Futur. 1. sg.', parts: [p('da', 'stem', 'ver- (1.gr)'), p('-bo', 'ending', 'futurum 1.sg.')] },
  basiat: { lemma: 'basio, -āre', tr: 'öpüyor', kind: 'verb', v: 'Praes. 3. sg.' },
  sum: { lemma: 'sum, esse', tr: '-ım / varım', kind: 'verb', v: 'Praes. 1. sg.' },
  es: { lemma: 'sum, esse', tr: '-sin', kind: 'verb', v: 'Praes. 2. sg.' },
  est: { lemma: 'sum, esse', tr: '-dir / vardır', kind: 'verb', v: 'Praes. 3. sg.' },
  sunt: { lemma: 'sum, esse', tr: '-dirler / vardır', kind: 'verb', v: 'Praes. 3. pl.' },
  erat: { lemma: 'sum, esse', tr: 'idi / -dı', kind: 'verb', v: 'Imperf. 3. sg.', note: 'esse Imperfectum 3. tekil!' },
  erit: { lemma: 'sum, esse', tr: 'olacak', kind: 'verb', v: 'Futur. 3. sg.', note: 'esse Futurum 3. tekil!' },
  habent: { lemma: 'habeo, -ēre', tr: 'sahiptirler', kind: 'verb', v: 'Praes. 3. pl.' },
  habet: { lemma: 'habeo, -ēre', tr: 'sahiptir', kind: 'verb', v: 'Praes. 3. sg.' },
  habes: { lemma: 'habeo, -ēre', tr: 'sahipsin', kind: 'verb', v: 'Praes. 2. sg.' },
  habemus: { lemma: 'habeo, -ēre', tr: 'sahibiz', kind: 'verb', v: 'Praes. 1. pl.', parts: [p('habē', 'stem', 'sahip ol-'), p('-mus', 'ending', '1. çoğul')] },
  habebat: { lemma: 'habeo, -ēre', tr: 'sahipti', kind: 'verb', v: 'Imperf. 3. sg.', parts: [p('habē', 'stem', 'sahip ol-'), p('-ba-', 'ending', 'imperfectum'), p('-t', 'ending', '3. tekil')] },
  habere: { lemma: 'habeo, -ēre', tr: 'tutmak, sahip olmak', kind: 'inf', v: 'Mastar (2.gr)' },
  habe: { lemma: 'habeo, -ēre', tr: 'elinde tut, kabul et!', kind: 'verb', v: 'EMİR 2. sg.' },
  satiat: { lemma: 'satio, -āre', tr: 'doyurur, tatmin eder', kind: 'verb', v: 'Praes. 3. sg.' },
  possumus: { lemma: 'possum, posse', tr: '-ebiliriz, gücümüz yeter', kind: 'verb', v: 'Praes. 1. pl.', trigInf: true, note: 'posse daima bir mastar ile birlikte kullanılır!' },
  vides: { lemma: 'video, -ēre', tr: 'görüyorsun', kind: 'verb', v: 'Praes. 2. sg.' },
  videt: { lemma: 'video, -ēre', tr: 'görür', kind: 'verb', v: 'Praes. 3. sg.' },
  videmus: { lemma: 'video, -ēre', tr: 'görüyoruz', kind: 'verb', v: 'Praes. 1. pl.' },
  videbitis: { lemma: 'video, -ēre', tr: 'göreceksiniz', kind: 'verb', v: 'Futur. 2. pl.', parts: [p('vidē', 'stem', 'gör- (2.gr)'), p('-bi-', 'ending', 'futurum'), p('-tis', 'ending', '2. çoğul')] },
  accipere: { lemma: 'accipio, -ere', tr: 'kabul etmek, almak', kind: 'inf', v: 'Mastar (-io)', parts: [p('accip', 'stem', 'al- (-io)'), p('-ere', 'ending', 'mastar')] },
  licet: { lemma: 'licet', tr: 'izin verilir, caizdir', kind: 'verb', v: 'Şahıssız', trigInf: true, note: 'Şahıssız fiil + mastar: "yapmaya izin vardır".' },
  aperire: { lemma: 'aperio, -īre', tr: 'açmak', kind: 'inf', v: 'Mastar (4.gr)', parts: [p('aper', 'stem', 'aç- (4.gr)'), p('-īre', 'ending', 'mastar')] },
  aperit: { lemma: 'aperio, -īre', tr: 'açar', kind: 'verb', v: 'Praes. 3. sg.', parts: [p('aperi', 'stem', 'aç- (4.gr)'), p('-t', 'ending', '3. tekil')] },
  provolant: { lemma: 'provolo, -āre', tr: 'uçuşurlar, fırlayıp uçarlar', kind: 'verb', v: 'Praes. 3. pl.', parts: [p('pro-', 'prefix', 'ileri/dışarı'), p('vola', 'stem', 'uç-'), p('-nt', 'ending', '3. çoğul')] },
  conservat: { lemma: 'conservo, -āre', tr: 'korur, saklar', kind: 'verb', v: 'Praes. 3. sg.', parts: [p('con-', 'prefix', 'sıkıca'), p('serva', 'stem', 'koru-'), p('-t', 'ending', '3. tekil')] },
  inquit: { lemma: 'inquit', tr: 'der, dedi', kind: 'verb', v: 'Eksik çekimli', note: 'Doğrudan alıntıların içine yerleşir.' },
  pugnabimus: { lemma: 'pugno, -āre', tr: 'savaşacağız', kind: 'verb', v: 'Futur. 1. pl.', parts: [p('pugnā', 'stem', 'savaş- (1.gr)'), p('-bi-', 'ending', 'futurum'), p('-mus', 'ending', '1. çoğul')] },
  pugnate: { lemma: 'pugno, -āre', tr: 'savaşın!', kind: 'verb', v: 'EMİR 2. pl.', parts: [p('pugnā', 'stem', 'savaş-'), p('-te', 'ending', 'çoğul emir')] },
  exclamat: { lemma: 'exclamo, -āre', tr: 'haykırır, bağırır', kind: 'verb', v: 'Praes. 3. sg.' },
  cenabimus: { lemma: 'ceno, -āre', tr: 'yemek yiyeceğiz', kind: 'verb', v: 'Futur. 1. pl.', parts: [p('cenā', 'stem', 'yemek ye-'), p('-bi-', 'ending', 'futurum'), p('-mus', 'ending', '1. çoğul')] },
  tolerare: { lemma: 'tolero, -āre', tr: 'tahammül etmek, dayanmak', kind: 'inf', v: 'Mastar (1.gr)' },
  dubitat: { lemma: 'dubito, -āre', tr: 'şüphe eder', kind: 'verb', v: 'Praes. 3. sg.' },
  movet: { lemma: 'moveo, -ēre', tr: 'harekete geçirir, sarar', kind: 'verb', v: 'Praes. 3. sg.' },
  auscultat: { lemma: 'ausculto, -āre', tr: 'dinler, duyar', kind: 'verb', v: 'Praes. 3. sg.' },
  volat: { lemma: 'volo, -āre', tr: 'uçar, süzülür', kind: 'verb', v: 'Praes. 3. sg.' },
  desideras: { lemma: 'desidero, -āre', tr: 'arzuluyorsun, istiyorsun', kind: 'verb', v: 'Praes. 2. sg.' },
  desidero: { lemma: 'desidero, -āre', tr: 'arzuluyorum, istiyorum', kind: 'verb', v: 'Praes. 1. sg.', trigInf: true },
  desiderare: { lemma: 'desidero, -āre', tr: 'arzulamak, istemek', kind: 'inf', v: 'Mastar (1.gr)' },
  rogat: { lemma: 'rogo, -āre', tr: 'sorar, ister', kind: 'verb', v: 'Praes. 3. sg.' },
  agere: { lemma: 'ago, agere', tr: 'sürmek, yönetmek', kind: 'inf', v: 'Mastar (3.gr)', parts: [p('ag', 'stem', 'sür- (3.gr)'), p('-ere', 'ending', 'mastar')] },
  cadit: { lemma: 'cado, cadere', tr: 'düşer', kind: 'verb', v: 'Praes. 3. sg.', parts: [p('cad', 'stem', 'düş- (3.gr)'), p('-it', 'ending', '3. tekil')] },
  rapuit: { lemma: 'rapio, -ere', tr: 'tutup kaçırdı', kind: 'verb', v: 'Perf. 3. sg.', note: 'rapio’nun Perfectum (geçmiş zaman) 3. tekil biçimi.' },
  necavit: { lemma: 'neco, -āre', tr: 'öldürdü', kind: 'verb', v: 'Perf. 3. sg.', note: 'neco’nun Perfectum 3. tekil biçimi.' },
};

function roleFor(lex: LatLex & { low: string }, afterPrep: boolean, nearCopula: boolean): { role: ClauseRole; label: string } {
  if (lex.kind === 'inf') return { role: 'yuklem', label: 'INFINITIVUS' };
  if (lex.kind === 'verb') {
    return { role: 'yuklem', label: LAT_COPULAS.has(lex.low) ? 'COPULA' : 'PRAEDICATUM' };
  }
  if (lex.kind === 'prep') return { role: 'edat', label: 'PRAEPOSITIO' };
  if (lex.kind === 'conj') return { role: 'kalip', label: 'CONIUNCTIO' };
  if (lex.kind === 'adv') return { role: 'zarf', label: lex.low === 'non' ? 'NEGATIO' : 'ADVERBIUM' };
  if (lex.kind === 'interj' || lex.c === 'voc') return { role: 'seslenme', label: lex.kind === 'interj' ? 'INTERIECTIO' : 'VOCATIVUS' };
  if (lex.kind === 'adj') {
    return { role: 'sifat', label: nearCopula && lex.c === 'nom' ? 'NOM. PRAED.' : 'ADIECTIVUM' };
  }
  if (afterPrep) return { role: 'yer_yon', label: lex.c === 'abl' ? 'ABLATIVUS' : 'COMPLEMENTUM' };
  if (lex.c === 'dat') return { role: 'yer_yon', label: 'OBIECTUM IND.' };
  if (lex.c === 'abl') return { role: 'yer_yon', label: 'ABLATIVUS' };
  if (lex.c === 'acc') return { role: 'nesne', label: 'OBIECTUM DIR.' };
  if (lex.c === 'gen') return { role: 'artikel', label: 'GENETIVUS' };
  return { role: 'ozne', label: nearCopula ? 'NOM. PRAED.' : 'SUBIECTUM' };
}

export function analyzeLatinSentence(sentence: ReadingSentence): AnalyzedSentence {
  const rawWords = sentence.greek.trim().split(/\s+/);
  const lexItems: (LatLex & { clean: string; low: string })[] = [];

  for (let i = 0; i < rawWords.length; i++) {
    const clean = cleanLat(rawWords[i]);
    const low = clean.toLowerCase();
    let base = LEX[low];

    // Bağlam içi özel ince ayarlar (ör. puellae: ilk geçiş Gen., ikinci Dat.; sine/de + abl.)
    if (base) {
      base = { ...base };
      if (low === 'puellae' && rawWords[i + 1]?.toLowerCase().startsWith('rosas')) {
        base.c = 'dat';
        base.tr = 'kıza (dat.)';
      } else if (low === 'puellae') {
        base.c = 'gen';
        base.tr = 'kızın (gen.)';
      }
      if (low === 'pecunia' && rawWords[i - 1]?.toLowerCase() !== 'de' && rawWords[i - 1]?.toLowerCase() !== 'multa') {
        base.c = 'nom';
      }
      if (low === 'fama' && rawWords[i - 1]?.toLowerCase() === 'de') {
        base.c = 'abl';
      }
      if (low === 'pandora' && rawWords[i - 1]?.toLowerCase() === 'de') {
        base.c = 'abl';
      }
      if (low === 'puer' && rawWords[i - 1]?.toLowerCase() === 'stulte') {
        base.c = 'voc';
      }
      if (low === 'fortuna' && rawWords[i - 1]?.toLowerCase() === 'mala') {
        base.c = 'voc';
      }
      if (low === 'magna' && rawWords[i + 1]?.toLowerCase().startsWith('pericula')) {
        base.c = 'acc';
        base.g = 'n';
        base.n = 'pl';
      }
    } else {
      const dict = LATIN_DICT_BY_SEARCH[low];
      base = {
        lemma: dict?.latin || clean,
        tr: dict?.meaningTr || clean,
        kind: (dict?.pos === 'fiil' ? 'verb' : dict?.pos === 'sifat' ? 'adj' : 'noun') as LatKind,
        c: 'nom',
      };
    }
    lexItems.push({ ...base, clean, low });
  }

  const tokens: SyntaxToken[] = lexItems.map((lx, idx) => {
    const prevPrep = idx > 0 && lexItems[idx - 1].kind === 'prep';
    const prev2Prep = idx > 1 && lexItems[idx - 2].kind === 'prep' && lexItems[idx - 1].kind === 'adj';
    // Verbum copulativum (est/sunt/erat/erit) hemen solunda ise yüklem sıfatı/ismi (Nomen praedicativum)
    const afterCopula = idx > 0 && LAT_COPULAS.has(lexItems[idx - 1].low);
    const { role, label } = roleFor(lx, prevPrep || prev2Prep, afterCopula);
    const dictHit = LATIN_DICT_BY_SEARCH[lx.lemma.split(/[,(\s]/)[0].toLowerCase()];
    const caseBits: string[] = [];
    if (lx.c) caseBits.push(CASE_LABEL[lx.c]);
    if (lx.g) caseBits.push(GEN_LABEL[lx.g]);
    if (lx.n) caseBits.push(NUM_LABEL[lx.n]);
    if (lx.v) caseBits.push(lx.v);

    return {
      idx,
      display: rawWords[idx],
      clean: lx.clean,
      lemma: lx.lemma,
      meaningTr: lx.tr,
      role,
      roleLabel: label,
      gramTag: lx.v || (lx.c ? `${lx.c}. ${lx.n || ''}`.trim() : undefined),
      caseInfo: caseBits.join(' · ') || undefined,
      parts: lx.parts,
      note: lx.note,
      dictId: dictHit?.id,
      examFlag: 'exam',
    };
  });

  // === SÖZDİZİMİ BAĞ YAYLARI ===
  const links: SyntaxLink[] = [];
  let lid = 1;
  const addLink = (
    from: number,
    to: number,
    type: SyntaxLink['type'],
    label: string,
    detail: string,
    color: string,
    opts?: { dashed?: boolean; bidirectional?: boolean }
  ) => {
    if (from === to || from < 0 || to < 0 || from >= tokens.length || to >= tokens.length) return;
    if (links.some((l) => (l.from === from && l.to === to) || (l.from === to && l.to === from))) return;
    links.push({ id: `ll_${lid++}`, from, to, type, label, detail, color, ...opts });
  };

  // 1) Çift kalıplar (et…et, nec…nec)
  for (let i = 0; i < lexItems.length; i++) {
    if (lexItems[i].low === 'nec') {
      const j = lexItems.findIndex((x, k) => k > i && k <= i + 4 && x.low === 'nec');
      if (j > i) addLink(i, j, 'kalip', 'nec ⇄ nec', '“Ne … ne de …” çift olumsuz bağlacı.', '#2dd4bf', { dashed: true, bidirectional: true });
    }
    if (lexItems[i].low === 'et' && i > 0 && lexItems[i - 1].kind === 'noun') {
      const j = lexItems.findIndex((x, k) => k > i && k <= i + 3 && x.low === 'et');
      if (j > i) addLink(i, j, 'kalip', 'et ⇄ et', '“Hem … hem de …” çift bağlacı.', '#2dd4bf', { dashed: true, bidirectional: true });
    }
  }

  // 2) Edat + Abl/Acc nesnesi
  for (let i = 0; i < lexItems.length; i++) {
    const lx = lexItems[i];
    if (lx.kind === 'prep') {
      for (let j = i + 1; j <= Math.min(i + 2, lexItems.length - 1); j++) {
        if (lexItems[j].kind === 'noun' || lexItems[j].kind === 'proper' || lexItems[j].kind === 'pron') {
          addLink(
            i,
            j,
            'edat_hal',
            `${lx.clean} + ${lx.prepC === 'acc' ? 'Acc' : 'Abl'}`,
            `${lx.clean} edatı ${lx.prepC === 'acc' ? 'Accusativus' : 'Ablativus'} ister.`,
            '#86efac'
          );
          break;
        }
      }
    }
  }

  // 3) Sıfat → İsim hâl/sayı uyumu (yakın 1–2 komşu)
  for (let i = 0; i < lexItems.length; i++) {
    const lx = lexItems[i];
    if (lx.kind !== 'adj' || !lx.c) continue;
    const candidates = [i + 1, i - 1, i + 2, i - 2];
    for (const j of candidates) {
      if (j < 0 || j >= lexItems.length) continue;
      const nb = lexItems[j];
      if ((nb.kind === 'noun' || nb.kind === 'proper') && nb.c === lx.c && nb.n === lx.n) {
        addLink(
          i,
          j,
          'sifat_isim',
          'Adiectivum',
          `${lx.clean} (Adiectivum) ile ${nb.clean} genus, numerus ve casus (${CASE_LABEL[lx.c]}) uyumu taşır.`,
          '#e879f9',
          { dashed: true }
        );
        break;
      }
    }
  }

  // 4) Tamlayan (Genetivus) → Yanındaki İsim
  for (let i = 0; i < lexItems.length; i++) {
    const lx = lexItems[i];
    if ((lx.kind === 'noun' || lx.kind === 'proper') && lx.c === 'gen') {
      const candidates = [i - 1, i + 1, i - 2];
      for (const j of candidates) {
        if (j < 0 || j >= lexItems.length) continue;
        const nb = lexItems[j];
        if ((nb.kind === 'noun' || nb.kind === 'proper') && nb.c !== 'gen') {
          addLink(
            i,
            j,
            'tamlayan',
            'Genetivus',
            `${lx.clean} (Genetivus) "${nb.clean}" ismini tamlar (-in).`,
            '#c084fc'
          );
          break;
        }
      }
    }
  }

  // 5) Mastar tetikleyici (debeo / possumus / licet / desidero) → Mastar
  for (let i = 0; i < lexItems.length; i++) {
    if (lexItems[i].trigInf) {
      let best = -1;
      let bestDist = 99;
      for (let j = 0; j < lexItems.length; j++) {
        if (lexItems[j].kind === 'inf' && Math.abs(j - i) < bestDist) {
          best = j;
          bestDist = Math.abs(j - i);
        }
      }
      if (best >= 0 && bestDist <= 6) {
        addLink(
          i,
          best,
          'mastar',
          '+ Infinitivus',
          `${lexItems[i].clean} + ${lexItems[best].clean} (Infinitivus tümleci).`,
          '#2dd4bf',
          { dashed: true }
        );
      }
    }
  }

  // 6) Özne (Nom.) → En yakın çekimli fiil (aynı cümlecik içinde)
  for (let i = 0; i < lexItems.length; i++) {
    const lx = lexItems[i];
    if ((lx.kind === 'noun' || lx.kind === 'proper') && lx.c === 'nom') {
      // Cümlecik sınırını geçmeden en yakın fiili bul
      for (let j = i + 1; j < Math.min(lexItems.length, i + 7); j++) {
        if (lexItems[j].kind === 'verb') {
          addLink(
            i,
            j,
            'ozne_yuklem',
            'Subiectum → Praed.',
            `${lx.clean} (Subiectum · Nominativus) → ${lexItems[j].clean} (Praedicatum).`,
            '#34d399'
          );
          break;
        }
        if (/[.;:!?]/.test(rawWords[j])) break;
      }
    }
  }

  return { sentence, tokens, links };
}
