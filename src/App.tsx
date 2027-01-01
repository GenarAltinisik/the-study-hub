import React, { useEffect, useState } from 'react';
import { AmbientCanvas } from './visual/AmbientCanvas';
import { EXAM_WORDS } from './data/dictionary';
import type { ThemePalette } from './data/types';
import { useStudyProgress } from './hooks/useStudyProgress';
import { usePwaInstall } from './hooks/usePwaInstall';
import { ReadingModule } from './modules/ReadingModule';
import { DictionaryModule } from './modules/DictionaryModule';
import { GrammarModule } from './modules/GrammarModule';
import { TransliterationModule } from './modules/TransliterationModule';
import { QuizModule } from './modules/QuizModule';
import { ProsodyModule } from './modules/ProsodyModule';
import {
  IconBook,
  IconDownload,
  IconLayers,
  IconPen,
  IconSpark,
  IconTrophy,
  IconWave,
  IconXRay,
} from './components/Icons';

type TabId = 'reading' | 'dict' | 'grammar' | 'prosody' | 'translit' | 'quiz';

const TABS: { id: TabId; Icon: React.FC<{ size?: number }>; label: string }[] = [
  { id: 'reading', Icon: IconXRay, label: 'Metinler' },
  { id: 'dict', Icon: IconBook, label: 'Sözlük' },
  { id: 'grammar', Icon: IconLayers, label: 'Dersler' },
  { id: 'prosody', Icon: IconWave, label: 'Ton & Hece' },
  { id: 'translit', Icon: IconPen, label: 'Yazım' },
  { id: 'quiz', Icon: IconTrophy, label: 'Pratik' },
];

const PALETTES: { id: ThemePalette; label: string; dot: string }[] = [
  { id: 'obsidian', label: 'Obsidyen', dot: '#c084fc' },
  { id: 'emerald', label: 'Zümrüt', dot: '#34d399' },
  { id: 'crimson', label: 'Bordo', dot: '#f472b6' },
];

export const App: React.FC = () => {
  const {
    progress,
    toggleMastered,
    toggleStruggled,
    toggleSentenceDone,
    recordQuiz,
    updateVisual,
  } = useStudyProgress();

  const [tab, setTab] = useState<TabId>('reading');
  const [celebrateSignal, setCelebrateSignal] = useState(0);
  const [glitchSignal, setGlitchSignal] = useState(0);
  const [showIosInstallTip, setShowIosInstallTip] = useState(false);

  const { canNativeInstall, canShowIosGuide, promptInstall } = usePwaInstall();

  const { visual } = progress;

  useEffect(() => {
    document.body.classList.remove('theme-emerald', 'theme-crimson');
    if (visual.palette === 'emerald') document.body.classList.add('theme-emerald');
    if (visual.palette === 'crimson') document.body.classList.add('theme-crimson');

    const themeHex =
      visual.palette === 'emerald' ? '#060d0b' : visual.palette === 'crimson' ? '#0f070b' : '#09090c';
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', themeHex);
  }, [visual.palette]);

  useEffect(() => {
    document.body.classList.toggle('greek-sans', visual.greekStyle === 'sans');
  }, [visual.greekStyle]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key >= '1' && e.key <= '6' && !e.ctrlKey && !e.altKey && !e.metaKey) {
        const t = TABS[Number(e.key) - 1];
        if (t) setTab(t.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const celebrate = () => setCelebrateSignal((n) => n + 1);
  const glitch = () => setGlitchSignal((n) => n + 1);

  const finalMastered = progress.masteredIds.filter((id) =>
    EXAM_WORDS.some((w) => w.id === id)
  ).length;

  const cyclePalette = () => {
    const cur = PALETTES.findIndex((p) => p.id === visual.palette);
    const next = PALETTES[(cur + 1) % PALETTES.length];
    updateVisual({ palette: next.id });
  };

  const activePal = PALETTES.find((p) => p.id === visual.palette) || PALETTES[0];

  return (
    <>
      <AmbientCanvas
        palette={visual.palette}
        celebrateSignal={celebrateSignal}
        glitchSignal={glitchSignal}
      />

      <div className="hub-shell">
        <header className="hub-header">
          <div className="hub-brand">
            <div className="brand-orb" aria-hidden="true">
              <IconSpark size={18} />
            </div>
            <div>
              <div className="brand-title">TheStudyHub</div>
              <div className="brand-sub">Athena · Eski Yunanca</div>
            </div>
          </div>

          <nav className="hub-nav" aria-label="Ana Bölümler">
            {TABS.map((t) => {
              const Icon = t.Icon;
              return (
                <button
                  key={t.id}
                  className={`nav-pill ${tab === t.id ? 'active' : ''}`}
                  onClick={() => setTab(t.id)}
                >
                  <Icon size={15} />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
            <button
              className="fun-btn subtle"
              style={{ padding: '4px 8px', fontSize: 11.5 }}
              onClick={cyclePalette}
              title="Karanlık tema tonunu değiştir (Obsidyen / Zümrüt / Bordo)"
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  background: activePal.dot,
                  boxShadow: `0 0 8px ${activePal.dot}`,
                }}
              />
              <span>{activePal.label}</span>
            </button>

            <button
              className="fun-btn subtle"
              style={{ padding: '4px 8px', fontSize: 11.5 }}
              onClick={() =>
                updateVisual({ greekStyle: visual.greekStyle === 'serif' ? 'sans' : 'serif' })
              }
              title={`Yunanca yazı tipi: ${visual.greekStyle === 'serif' ? 'Alegreya (Klasik)' : 'Noto Sans (Modern)'} — değiştirmek için tıkla`}
            >
              <span className="greek" style={{ fontSize: 13.5 }}>Αα</span>
            </button>

            <span className="pill-tag pill-exam" style={{ fontSize: 11, padding: '3px 7px' }}>
              ★ {finalMastered}/{EXAM_WORDS.length}
            </span>

            {(canNativeInstall || canShowIosGuide) && (
              <button
                type="button"
                className="fun-btn pwa-install-btn"
                style={{ padding: '4px 9px', fontSize: 11.5 }}
                onClick={async () => {
                  if (canNativeInstall) {
                    const res = await promptInstall();
                    if (res === 'accepted') celebrate();
                  } else {
                    setShowIosInstallTip((v) => !v);
                  }
                }}
                title="TheStudyHub’ı uygulama olarak cihazına yükle (çevrimdışı da çalışır)"
              >
                <IconDownload size={13} />
                <span>Yükle</span>
              </button>
            )}
          </div>
        </header>

        {showIosInstallTip && (
          <div className="pwa-ios-toast view-enter" role="status">
            <span>
              <strong>iPhone / iPad’e Yükle:</strong> Safari alt menüden <strong>Paylaş</strong> simgesine dokunup{' '}
              <strong>“Ana Ekrana Ekle”</strong> seçeneğini seç.
            </span>
            <button
              type="button"
              className="fun-btn subtle"
              style={{ padding: '3px 8px', fontSize: 11 }}
              onClick={() => setShowIosInstallTip(false)}
            >
              Tamam
            </button>
          </div>
        )}

        <main className="hub-main">
          {tab === 'reading' && (
            <ReadingModule
              completedSentences={progress.completedSentences}
              struggledIds={progress.struggledIds}
              onToggleSentenceDone={toggleSentenceDone}
              onToggleStruggled={toggleStruggled}
              onCelebrate={celebrate}
              onGlitch={glitch}
            />
          )}

          {tab === 'dict' && (
            <DictionaryModule
              masteredIds={progress.masteredIds}
              struggledIds={progress.struggledIds}
              onToggleMastered={toggleMastered}
              onToggleStruggled={toggleStruggled}
              onCelebrate={celebrate}
            />
          )}

          {tab === 'grammar' && <GrammarModule />}

          {tab === 'prosody' && (
            <ProsodyModule onCelebrate={celebrate} onGlitch={glitch} />
          )}

          {tab === 'translit' && (
            <TransliterationModule onCelebrate={celebrate} onGlitch={glitch} />
          )}

          {tab === 'quiz' && (
            <QuizModule
              struggledIds={progress.struggledIds}
              quizHistory={progress.quizHistory}
              streak={progress.streak}
              onRecordQuiz={recordQuiz}
              onToggleStruggled={toggleStruggled}
              onCelebrate={celebrate}
              onGlitch={glitch}
            />
          )}
        </main>
      </div>
    </>
  );
};

export default App;
