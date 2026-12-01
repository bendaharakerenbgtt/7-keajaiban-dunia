import { useEffect, useState } from 'react';

interface SplashScreenProps {
  onSplashShown: () => void;
  onFinished: () => void;
}

export function SplashScreen({ onSplashShown, onFinished }: SplashScreenProps) {
  const [progress, setProgress] = useState(0);
  const [zooming, setZooming] = useState(false);

  useEffect(() => {
    onSplashShown();
    const start = performance.now();
    const duration = 1250;
    let rafId = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setProgress(p);
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setZooming(true);
      }
    };

    rafId = requestAnimationFrame(tick);
    const finishTimer = window.setTimeout(() => {
      onFinished();
    }, duration + 620);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(finishTimer);
    };
  }, [onSplashShown, onFinished]);

  return (
    <div
      style={{
        position: 'relative',
        flex: 1,
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
        background:
          'linear-gradient(180deg, #1a0902 0%, #381504 50%, #140702 100%)',
        overflow: 'hidden'
      }}
    >
      {/* Golden orbital glow */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          width: 300,
          height: 300,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(255, 212, 128, 0.34) 0%, rgba(234, 154, 58, 0.14) 55%, transparent 72%)',
          animation: 'wlLogoAura 2.4s ease-in-out infinite',
          pointerEvents: 'none'
        }}
      />

      <img
        src="./images/app_logo.png"
        alt="WonderlandAR Logo"
        className={`wl-splash-logo ${zooming ? 'is-zooming' : ''}`}
      />

      <div
        style={{
          marginTop: 28,
          width: 'min(220px, 70%)',
          opacity: zooming ? 0 : 1,
          transition: 'opacity 0.25s ease'
        }}
      >
        <div
          style={{
            height: 8,
            borderRadius: 999,
            background: 'rgba(255, 244, 220, 0.15)',
            border: '1px solid rgba(200, 147, 63, 0.45)',
            overflow: 'hidden'
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${Math.round(progress * 100)}%`,
              background:
                'linear-gradient(90deg, var(--wl-caramel-gold), var(--wl-gold-highlight))',
              borderRadius: 999
            }}
          />
        </div>
        <p
          className="wl-body wl-muted"
          style={{
            textAlign: 'center',
            fontSize: '0.8rem',
            marginTop: 10,
            letterSpacing: '0.03em'
          }}
        >
          Membuka Peta Penjelajah...
        </p>
      </div>
    </div>
  );
}
