import type { WonderItem } from '../data/wonders';
import type { MouthLevel } from '../services/audioManager';
import { ExplorerMascot } from './ExplorerMascot';

interface WonderStoryHudProps {
  wonder: WonderItem;
  isSpeaking: boolean;
  mouthLevel: MouthLevel;
  selectedQuestionIndex: number;
  activeText: string;
  onToggleSpeak: () => void;
  onSelectQuestion: (idx: number) => void;
  onDismiss?: () => void;
}

export function WonderStoryHud({
  wonder,
  isSpeaking,
  mouthLevel,
  selectedQuestionIndex,
  activeText,
  onToggleSpeak,
  onSelectQuestion,
  onDismiss
}: WonderStoryHudProps) {
  const displayText = activeText || wonder.description;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 12,
        padding: '10px 14px max(12px, env(safe-area-inset-bottom))',
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        maxWidth: 520,
        margin: '0 auto',
        pointerEvents: 'auto'
      }}
    >
      {/* Row 1: Circular Mascot Portrait + Speech Bubble */}
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10 }}>
        <div
          style={{
            width: 86,
            height: 86,
            borderRadius: '50%',
            overflow: 'hidden',
            flexShrink: 0,
            border: '2px solid var(--wl-caramel-gold)',
            background:
              'radial-gradient(circle, rgba(221, 163, 78, 0.35), var(--wl-deep-cacao))',
            boxShadow: '0 8px 20px rgba(0, 0, 0, 0.55)'
          }}
        >
          <ExplorerMascot
            type={wonder.mascot}
            isTalking={isSpeaking}
            mouthLevel={mouthLevel}
            cropTop
            style={{ width: '100%', height: '100%' }}
          />
        </div>

        <div
          style={{
            flex: 1,
            minWidth: 0,
            background: 'rgba(39, 11, 0, 0.90)',
            border: '1px solid rgba(200, 147, 63, 0.65)',
            borderRadius: '18px 18px 18px 4px',
            padding: '10px 12px',
            backdropFilter: 'blur(8px)',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5)'
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div
                className="wl-title-sans"
                style={{
                  fontSize: '0.96rem',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis'
                }}
              >
                {wonder.name}
              </div>
              <div
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: 'var(--wl-gold-highlight)'
                }}
              >
                {wonder.country}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
              <button
                type="button"
                onClick={onToggleSpeak}
                aria-label={isSpeaking ? 'Hentikan suara narasi' : 'Putar suara narasi'}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  background: isSpeaking
                    ? 'var(--wl-warm-orange)'
                    : 'var(--wl-caramel-gold)',
                  color: 'var(--wl-deep-cacao)',
                  fontWeight: 800,
                  fontSize: '0.8rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {isSpeaking ? '■' : '▶'}
              </button>
              {onDismiss && (
                <button
                  type="button"
                  onClick={onDismiss}
                  aria-label="Tutup kartu cerita"
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: '50%',
                    background: 'rgba(107, 58, 26, 0.92)',
                    border: '1px solid rgba(200, 147, 63, 0.55)',
                    color: 'var(--wl-parchment-cream)',
                    fontWeight: 800,
                    fontSize: '0.82rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          <div
            className="wl-body"
            style={{
              marginTop: 6,
              fontSize: '0.84rem',
              lineHeight: 1.45,
              maxHeight: 74,
              overflowY: 'auto',
              paddingRight: 2
            }}
          >
            {displayText}
          </div>
        </div>
      </div>

      {/* Row 2: 2 Interactive Q&A Choice Chips */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {wonder.questions.map((q, idx) => {
          const isSelected = selectedQuestionIndex === idx;
          return (
            <button
              key={q.label}
              type="button"
              onClick={() => onSelectQuestion(idx)}
              style={{
                width: '100%',
                textAlign: 'left',
                borderRadius: 18,
                padding: '9px 14px',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                background: isSelected
                  ? 'rgba(200, 147, 63, 0.34)'
                  : 'rgba(59, 26, 8, 0.88)',
                border: `1px solid ${
                  isSelected
                    ? 'var(--wl-gold-highlight)'
                    : 'rgba(200, 147, 63, 0.45)'
                }`,
                backdropFilter: 'blur(6px)',
                color: isSelected ? '#ffffff' : 'var(--wl-parchment-cream)',
                fontWeight: isSelected ? 700 : 600,
                fontSize: '0.84rem'
              }}
            >
              <span
                style={{
                  color: 'var(--wl-gold-highlight)',
                  fontWeight: 800,
                  flexShrink: 0
                }}
              >
                ?
              </span>
              <span
                style={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}
              >
                {q.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
