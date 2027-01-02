import React, { useState } from 'react';
import { IconChevronLeft, IconChevronRight, IconEye, IconSpark, IconTarget } from './Icons';

type MacroZone = 'all' | 'akropolis' | 'asty' | 'khora' | 'polis_vs_asty';

interface PolisPin {
  id: string;
  label: string;
  greek: string;
  title: string;
  zone: 'akropolis' | 'asty' | 'khora';
  zoneBadge: string;
  x: number; // percent 0..100
  y: number; // percent 0..100
  radius: number; // spotlight radius px/pct
  color: string;
  desc: string;
  examTip: string;
}

const POLIS_PINS: PolisPin[] = [
  {
    id: 'akropolis',
    label: 'Akropolis',
    greek: 'ἀκρόπολις',
    title: 'Akropolis — Dinsel Merkez & Tepe Kalesi',
    zone: 'akropolis',
    zoneBadge: '1. KATMAN · SURLARIN İÇİ (TEPE)',
    x: 61,
    y: 18,
    radius: 26,
    color: '#e879f9',
    desc: 'Polis’in surlarla korunan iç kısmının en üst katmanıdır. Baş tanrının tapınağını barındıran dinsel yaşam merkezidir; kendi iç surlarıyla çevrilidir ve bir savaş durumunda halkın çekildiği en korunaklı sığınaktır.',
    examTip: 'Etimoloji: ἄκρος (“en üstteki, en tepedeki”) + πόλις = ἀκρόπολις!',
  },
  {
    id: 'agora',
    label: 'Agora',
    greek: 'ἀγορά',
    title: 'Agora — Kent Meydanı & Çarşı',
    zone: 'asty',
    zoneBadge: '2. KATMAN · ASTY’NİN KALBİ',
    x: 33.5,
    y: 47.5,
    radius: 22,
    color: '#f472b6',
    desc: 'Asty’nin merkezinde yer alan, etrafı stoalar ve dükkânlarla çevrili açık kent meydanıdır. Yurttaşların buluştuğu, ticari/ekonomik etkinliklerin yürütüldüğü, politik konuşmaların yapıldığı ve kamu gösterilerinin sunulduğu yerdir.',
    examTip: 'Hem “kent meydanı” hem “çarşı” anlamı taşır; yurttaş yaşamının odak noktasıdır.',
  },
  {
    id: 'tholos',
    label: 'Tholos',
    greek: 'θόλος',
    title: 'Tholos — Prytaneis’in Yuvarlak Kamu Binası',
    zone: 'asty',
    zoneBadge: '2. KATMAN · ASTY · KAMU BİNASI',
    x: 42.2,
    y: 58.5,
    radius: 17,
    color: '#fb7185',
    desc: 'Agora’nın hemen kenarında bulunan konik çatılı yuvarlak kamu binasıdır. Kent yönetimini yürüten kurul üyelerinin (Prytaneis) günlük çalışmalarını gerçekleştirdiği resmî mekândır.',
    examTip: 'Sınav detayı: Prytaneis’in yuvarlak kamu binası = tholos · Elçilik kurumu = proksenia!',
  },
  {
    id: 'asty',
    label: 'Asty & Surlar',
    greek: 'ἄστυ',
    title: 'Asty — Surlu Kent Merkezi & Evler',
    zone: 'asty',
    zoneBadge: '2. KATMAN · SURLARIN İÇİ (MERKEZ)',
    x: 22.2,
    y: 63.5,
    radius: 28,
    color: '#2dd4bf',
    desc: 'Akropolis’in eteklerinde uzanan, kuleli surlarla çevrili asıl kentsel yerleşim alanıdır. Evler, dükkânlar, kamu binaları ve tapınaklar buradadır. Atinalılar, Romalıların “urbs” kelimesini Roma için kullandığı gibi kent anlamında ἄστυ kullanmıştır.',
    examTip: 'ἄστυ ile πόλις aynı cümlede geçerse: ἄστυ = maddi/binalı kent, πόλις = yurttaş topluluğu!',
  },
  {
    id: 'theatron',
    label: 'Tiyatro',
    greek: 'θέατρον',
    title: 'Tiyatro — Dionysia & Kamu Gösterileri',
    zone: 'asty',
    zoneBadge: '2. KATMAN · ASTY · KÜLTÜR',
    x: 73.5,
    y: 40.5,
    radius: 20,
    color: '#c084fc',
    desc: 'Akropolis yamacına yarım daire biçiminde oyulmuş taş tiyatrodur. Atina’daki Dionysia şenliklerinde koroların, tragedya ve komedya oyunlarının (δράματα) bütün yurttaşlarca izlendiği ortak kamusal alandır.',
    examTip: '4α metninde kadınların izlemek istediği yer: χοροί (korolar) ve δράματα (tiyatro oyunları)!',
  },
  {
    id: 'stadion',
    label: 'Stadion',
    greek: 'στάδιον',
    title: 'Stadion — Yarışmalar (Agōn)',
    zone: 'asty',
    zoneBadge: '2. KATMAN · ASTY · SPOR',
    x: 79.5,
    y: 53.5,
    radius: 20,
    color: '#d8b4fe',
    desc: 'Koşu ve atletizm yarışmalarının (ἀγών) düzenlendiği uzun U biçimli arenadır. Fiziksel ve zihinsel gelişimi bir arada gören polis eğitiminin ayrılmaz parçasıdır.',
    examTip: 'Olympia Zeus’u onuruna düzenlenen Panhellenik oyunlara da “agōn” denir!',
  },
  {
    id: 'limen',
    label: 'Liman',
    greek: 'λιμήν',
    title: 'Liman — Deniz Ticareti & Koloni Bağları',
    zone: 'asty',
    zoneBadge: '2. KATMAN · ASTY · KIYI',
    x: 61.5,
    y: 78,
    radius: 24,
    color: '#5eead4',
    desc: 'Surlarla korunan kıyı mendirekleri ve ticaret/savaş gemilerinin yanaştığı liman (Atina’da Pire / Πειραιεύς). M.Ö. 8. yüzyıldan itibaren Yunan polis’leri arasındaki ticari ilişkilerin ve Panhellenik bilincin büyümesini sağladı.',
    examTip: 'Ek okuma metnimizdeki (Τὸ Πλοῖον) gemi Bizantion’dan kalkıp Pire limanına (πρὸς τὸν Πειραιᾶ) yelken açıyordu!',
  },
  {
    id: 'khora',
    label: 'Khora · Tarlalar',
    greek: 'χώρα · ἀγρός',
    title: 'Khora — Sur Dışı Kırsal Alan & Agroslar',
    zone: 'khora',
    zoneBadge: '3. KATMAN · SURLARIN DIŞI (KIRSAL)',
    x: 15.5,
    y: 76.5,
    radius: 28,
    color: '#34d399',
    desc: 'Surların dışında uzanan, içinde ekim-dikim işlerinin yapıldığı ἀγρός’ların (tarlaların), zeytinliklerin ve çiftlik evlerinin bulunduğu kırsal alandır. Ekonomik olarak kendine yeten polis’in sur içi kadar önemli parçasıdır!',
    examTip: 'Formül: πόλις = ἀκρόπολις + ἄστυ + χώρα! Dikaiopolis’in tarlası (ἀγρός) tam olarak burada, χώρα’dadır!',
  },
];

const POLIS_VS_ASTY_CARD = {
  greek: 'πόλις ↔ ἄστυ · εὖ ζῆν',
  zoneBadge: 'BÜTÜNCÜL SINAV ÖZETİ · POLİS FELSEFESİ',
  title: 'Polis = Akropolis + Asty + Khora (Yurttaş Topluluğu)',
  color: '#c084fc',
  desc: 'Eğer ἄστυ ve πόλις birlikte kullanılmışsa: ἄστυ maddi anlamda içinde binalar bulunan kenti, πόλις ise yurttaş topluluğunu ifade eder. Aristoteles’e göre (Pol. 1252b.30; 1280a.31–32) polis yalnızca “yaşam” uğruna değil, “iyi bir yaşam” (eu zēn) uğruna var olan bir okuldur.',
  examTip: 'M.Ö. 5. yüzyılda nüfusu 300.000’i aşan yalnızca iki polis vardı: Atina ve Sparta! Elçilik kurumu = proksenia.',
};

export const PolisInteractiveMap: React.FC = () => {
  const [macro, setMacro] = useState<MacroZone>('all');
  const [activePinId, setActivePinId] = useState<string>('akropolis');
  const [spotlightOn, setSpotlightOn] = useState(true);
  const [visited, setVisited] = useState<Record<string, boolean>>({ akropolis: true });

  const activePin = POLIS_PINS.find((p) => p.id === activePinId) || POLIS_PINS[0];
  const activeIdx = POLIS_PINS.findIndex((p) => p.id === activePin.id);
  const isCompare = macro === 'polis_vs_asty';

  const selectPin = (pin: PolisPin) => {
    if (macro === 'polis_vs_asty') setMacro('all');
    setActivePinId(pin.id);
    setVisited((v) => (v[pin.id] ? v : { ...v, [pin.id]: true }));
  };

  const selectMacro = (next: MacroZone) => {
    setMacro(next);
    if (next === 'akropolis') selectPin(POLIS_PINS[0]);
    else if (next === 'asty') selectPin(POLIS_PINS[3]);
    else if (next === 'khora') selectPin(POLIS_PINS[7]);
  };

  const stepPin = (delta: number) => {
    if (macro === 'polis_vs_asty') setMacro('all');
    const nextPin = POLIS_PINS[(activeIdx + delta + POLIS_PINS.length) % POLIS_PINS.length];
    selectPin(nextPin);
  };

  const visitedCount = Object.keys(visited).length;

  const spotlightStyle: React.CSSProperties =
    spotlightOn && !isCompare
      ? {
          background: `radial-gradient(circle at ${activePin.x}% ${activePin.y}%, transparent ${Math.max(
            10,
            activePin.radius - 7
          )}%, rgba(7, 7, 12, 0.52) ${activePin.radius + 10}%, rgba(7, 7, 12, 0.78) 82%)`,
        }
      : {
          background: isCompare
            ? 'radial-gradient(circle at 50% 50%, rgba(192, 132, 252, 0.08) 0%, rgba(7, 7, 12, 0.28) 100%)'
            : 'linear-gradient(180deg, rgba(7,7,12,0.06), rgba(7,7,12,0.18))',
        };

  return (
    <div
      className="grammar-card"
      style={{
        padding: 14,
        borderColor: 'rgba(45, 212, 191, 0.42)',
        background: 'linear-gradient(180deg, rgba(16, 18, 26, 0.92), rgba(10, 10, 16, 0.96))',
      }}
    >
      {/* ÜST KONTROL ŞERİDİ */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 8,
          marginBottom: 10,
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
          <IconTarget size={14} /> İnteraktif Polis Dioraması — Yapılara Tıkla ve Keşfet
        </span>

        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', alignItems: 'center' }}>
          {(
            [
              ['all', 'Tümü (8)'],
              ['akropolis', '1. Akropolis'],
              ['asty', '2. Asty'],
              ['khora', '3. Khora'],
              ['polis_vs_asty', 'Polis ↔ Asty'],
            ] as [MacroZone, string][]
          ).map(([id, lbl]) => (
            <button
              key={id}
              type="button"
              className={`fun-btn subtle ${macro === id ? (id === 'khora' ? 'good' : 'active') : ''}`}
              style={{ fontSize: 11.5, padding: '3px 9px' }}
              onClick={() => selectMacro(id)}
            >
              {lbl}
            </button>
          ))}
          <button
            type="button"
            className={`fun-btn subtle ${spotlightOn ? 'gold-solid' : ''}`}
            style={{ fontSize: 11.5, padding: '3px 9px' }}
            onClick={() => setSpotlightOn((v) => !v)}
            title="Seçili yapıyı ışık spotuyla vurgula"
          >
            <IconEye size={12} /> {spotlightOn ? 'Spot Açık' : 'Spot Kapalı'}
          </button>
        </div>
      </div>

      {/* 16:9 İZOMETRİK DİORAMA HARİTASI + CANLI PİNLER */}
      <div className="polis-map-stage">
        <img
          src="./images/polis-diorama.jpg"
          alt="Antik Yunan Polis İzometrik Haritası: Akropolis, Asty, Agora, Tholos, Tiyatro, Stadion, Liman ve Khora"
          className="polis-map-img"
          draggable={false}
        />

        {/* Dinamik Spot Maskesi */}
        <div className="polis-map-spotlight" style={spotlightStyle} />

        {/* Katman Çerçevesi (Polis ↔ Asty veya Khora/Asty/Akropolis filtresinde ince görsel iz) */}
        {isCompare && (
          <div className="polis-formula-overlay">
            <span className="greek" style={{ color: '#fff', fontSize: 14 }}>
              πόλις = <span style={{ color: '#f0abfc' }}>ἀκρόπολις</span> +{' '}
              <span style={{ color: '#5eead4' }}>ἄστυ</span> +{' '}
              <span style={{ color: '#6ee7b7' }}>χώρα</span>
            </span>
          </div>
        )}

        {/* 8 İnteraktif Landmark Pini */}
        {POLIS_PINS.map((pin) => {
          const isSelected = !isCompare && pin.id === activePin.id;
          const matchesMacro =
            macro === 'all' || macro === 'polis_vs_asty' || pin.zone === macro;
          return (
            <button
              key={pin.id}
              type="button"
              className={`polis-pin ${isSelected ? 'is-selected' : ''} ${
                !matchesMacro ? 'is-muted' : ''
              }`}
              style={
                {
                  left: `${pin.x}%`,
                  top: `${pin.y}%`,
                  '--pin-color': pin.color,
                } as React.CSSProperties
              }
              onClick={() => selectPin(pin)}
              onMouseEnter={() => {
                if (!isCompare) selectPin(pin);
              }}
              aria-label={`${pin.label} (${pin.greek})`}
            >
              <span className="polis-pin-dot">
                <span className="polis-pin-ring" />
              </span>
              <span className="polis-pin-tag">
                <span className="greek" style={{ fontSize: 12 }}>
                  {pin.greek.split(' ')[0]}
                </span>
                <span className="polis-pin-tr">{pin.label}</span>
              </span>
            </button>
          );
        })}

        {/* Sağ alt keşif sayacı */}
        <div className="polis-map-counter">
          <IconSpark size={12} /> Keşfedilen: {visitedCount} / {POLIS_PINS.length}
        </div>
      </div>

      {/* ALT DETAY İNCELEME KARTI + REHBERLİ TUR */}
      <div
        className="polis-info-deck view-enter"
        key={isCompare ? 'compare' : activePin.id}
        style={{ borderColor: `${isCompare ? POLIS_VS_ASTY_CARD.color : activePin.color}66` }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 10,
            flexWrap: 'wrap',
            marginBottom: 8,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span
              className="pill-tag"
              style={{
                borderColor: isCompare ? POLIS_VS_ASTY_CARD.color : activePin.color,
                color: isCompare ? POLIS_VS_ASTY_CARD.color : activePin.color,
                background: `${isCompare ? POLIS_VS_ASTY_CARD.color : activePin.color}1a`,
              }}
            >
              {isCompare ? POLIS_VS_ASTY_CARD.zoneBadge : activePin.zoneBadge}
            </span>
            <span className="greek" style={{ color: '#fff', fontSize: 18 }}>
              {isCompare ? POLIS_VS_ASTY_CARD.greek : activePin.greek}
            </span>
          </div>

          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <button
              type="button"
              className="fun-btn subtle"
              style={{ padding: '4px 9px', fontSize: 12 }}
              onClick={() => stepPin(-1)}
            >
              <IconChevronLeft size={13} /> Önceki
            </button>
            <button
              type="button"
              className="fun-btn subtle"
              style={{ padding: '4px 9px', fontSize: 12 }}
              onClick={() => stepPin(1)}
            >
              Sonraki <IconChevronRight size={13} />
            </button>
          </div>
        </div>

        <div style={{ fontSize: 16.5, fontWeight: 900, color: '#fff', marginBottom: 5 }}>
          {isCompare ? POLIS_VS_ASTY_CARD.title : activePin.title}
        </div>
        <div style={{ fontSize: 13.8, color: 'var(--text-body)', lineHeight: 1.62, marginBottom: 9 }}>
          {isCompare ? POLIS_VS_ASTY_CARD.desc : activePin.desc}
        </div>
        <div
          style={{
            fontSize: 12.8,
            color: '#6ee7b7',
            background: 'rgba(52, 211, 153, 0.10)',
            padding: '7px 11px',
            borderRadius: 10,
            borderLeft: '3px solid #34d399',
          }}
        >
          <strong>✦ Sınav İpucu:</strong> {isCompare ? POLIS_VS_ASTY_CARD.examTip : activePin.examTip}
        </div>
      </div>
    </div>
  );
};
