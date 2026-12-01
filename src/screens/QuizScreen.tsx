import { useState } from 'react';
import { ExplorerMascot } from '../components/ExplorerMascot';
import { QUIZ_QUESTIONS } from '../data/quiz';

interface QuizScreenProps {
  onBackToMenu: () => void;
}

export function QuizScreen({ onBackToMenu }: QuizScreenProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(-1);
  const [correctCount, setCorrectCount] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const q = QUIZ_QUESTIONS[currentIndex];
  const hasAnswered = selectedOption !== -1;

  const resetQuiz = () => {
    setCurrentIndex(0);
    setSelectedOption(-1);
    setCorrectCount(0);
    setIsFinished(false);
  };

  const feedback =
    correctCount >= 6
      ? 'Luar biasa! Pengetahuanmu tentang 7 Keajaiban Dunia sangat hebat!'
      : correctCount >= 4
        ? 'Bagus sekali! Terus jelajahi buku untuk mengenal keajaiban dunia lainnya.'
        : 'Semangat belajar! Coba scan kembali bangunannya di AR atau mode 3D dan dengarkan kisahnya.';

  return (
    <div
      style={{
        flex: 1,
        minHeight: '100dvh',
        padding: 'max(18px, env(safe-area-inset-top)) 20px max(22px, env(safe-area-inset-bottom))',
        display: 'flex',
        flexDirection: 'column',
        overflowY: 'auto'
      }}
    >
      {/* Top Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        <button
          type="button"
          className="wl-icon-circle"
          onClick={onBackToMenu}
          aria-label="Kembali ke menu"
        >
          ←
        </button>
        {!isFinished && (
          <div
            className="wl-title-sans"
            style={{ color: 'var(--wl-gold-highlight)', fontSize: '0.98rem' }}
          >
            Soal {currentIndex + 1} / {QUIZ_QUESTIONS.length}
          </div>
        )}
      </div>

      {isFinished ? (
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            paddingTop: 18
          }}
        >
          <ExplorerMascot
            type="PETUALANG"
            style={{ width: 135, height: 180 }}
          />

          <div className="wl-card" style={{ marginTop: 14, textAlign: 'center' }}>
            <h1 className="wl-headline">Kuis Selesai!</h1>
            <div
              className="wl-display"
              style={{
                color: 'var(--wl-explorer-green)',
                marginTop: 10,
                marginBottom: 8
              }}
            >
              {correctCount} / {QUIZ_QUESTIONS.length}
            </div>
            <p className="wl-body" style={{ fontSize: '0.96rem' }}>
              {feedback}
            </p>
          </div>

          <div
            style={{
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              marginTop: 22
            }}
          >
            <button type="button" className="wl-btn-primary" onClick={resetQuiz}>
              Main Lagi
            </button>
            <button
              type="button"
              className="wl-btn-secondary"
              onClick={onBackToMenu}
            >
              Kembali ke Menu
            </button>
          </div>
        </div>
      ) : (
        <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Progress Bar */}
          <div
            style={{
              width: '100%',
              height: 8,
              borderRadius: 4,
              background: 'var(--wl-surface-elevated)',
              overflow: 'hidden'
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${((currentIndex + 1) / QUIZ_QUESTIONS.length) * 100}%`,
                background: 'var(--wl-caramel-gold)',
                transition: 'width 0.25s ease'
              }}
            />
          </div>

          {/* Question Card */}
          <div className="wl-card" style={{ padding: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <ExplorerMascot
                type="PETA"
                style={{ width: 72, height: 72, flexShrink: 0 }}
              />
              <div>
                <div
                  style={{
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    color: 'var(--wl-gold-highlight)',
                    marginBottom: 4
                  }}
                >
                  {q.wonderName}
                </div>
                <h2 className="wl-title-sans" style={{ fontSize: '1.02rem' }}>
                  {q.question}
                </h2>
              </div>
            </div>
          </div>

          {/* Options */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {q.options.map((option, idx) => {
              const isSelected = selectedOption === idx;
              const isCorrect = idx === q.correctIndex;

              let background = 'var(--wl-surface-container)';
              let borderColor = 'var(--wl-caramel-gold)';
              let color = 'var(--wl-parchment-cream)';

              if (hasAnswered) {
                if (isCorrect) {
                  background = 'rgba(107, 191, 59, 0.25)';
                  borderColor = 'var(--wl-explorer-green)';
                  color = 'var(--wl-explorer-green)';
                } else if (isSelected) {
                  background = 'rgba(147, 0, 10, 0.8)';
                  borderColor = 'var(--wl-error-light)';
                } else {
                  background = 'rgba(67, 33, 14, 0.6)';
                  borderColor = 'var(--wl-bevel-brown)';
                }
              }

              return (
                <button
                  key={option}
                  type="button"
                  className="wl-btn-secondary"
                  style={{
                    backgroundColor: background,
                    borderColor,
                    color
                  }}
                  disabled={hasAnswered}
                  onClick={() => {
                    if (hasAnswered) return;
                    setSelectedOption(idx);
                    if (idx === q.correctIndex) {
                      setCorrectCount((prev) => prev + 1);
                    }
                  }}
                >
                  {option}
                </button>
              );
            })}
          </div>

          {/* Answer Explanation */}
          {hasAnswered && (
            <>
              <div
                style={{
                  borderRadius: 18,
                  padding: 16,
                  background: 'var(--wl-surface-deep)',
                  border: `1.5px solid ${
                    selectedOption === q.correctIndex
                      ? 'var(--wl-explorer-green)'
                      : 'var(--wl-warm-orange)'
                  }`
                }}
              >
                <div
                  className="wl-title-sans"
                  style={{
                    color:
                      selectedOption === q.correctIndex
                        ? 'var(--wl-explorer-green)'
                        : 'var(--wl-warm-orange)',
                    marginBottom: 4
                  }}
                >
                  {selectedOption === q.correctIndex
                    ? 'Jawaban Benar!'
                    : 'Kurang Tepat'}
                </div>
                <p className="wl-body" style={{ fontSize: '0.88rem' }}>
                  {q.explanation}
                </p>
              </div>

              <button
                type="button"
                className="wl-btn-primary"
                onClick={() => {
                  if (currentIndex + 1 < QUIZ_QUESTIONS.length) {
                    setCurrentIndex((prev) => prev + 1);
                    setSelectedOption(-1);
                  } else {
                    setIsFinished(true);
                  }
                }}
              >
                {currentIndex + 1 < QUIZ_QUESTIONS.length
                  ? 'Lanjut'
                  : 'Lihat Hasil'}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
