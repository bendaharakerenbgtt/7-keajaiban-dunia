import { useState } from 'react';
import { ExplorerMascot } from '../components/ExplorerMascot';
import { MarkersModal } from '../components/MarkersModal';

interface MainMenuScreenProps {
  onStartScan: () => void;
  onStartZapparScan: () => void;
  onStartExplorer3D: () => void;
  onStartQuiz: () => void;
  onOpenGuide: () => void;
  onOpenSettings: () => void;
}

export function MainMenuScreen({
  onStartScan,
  onStartZapparScan,
  onStartExplorer3D,
  onStartQuiz,
  onOpenGuide,
  onOpenSettings
}: MainMenuScreenProps) {
  const [showMarkers, setShowMarkers] = useState(false);

  return (
    <div
      style={{
        position: 'relative',
        flex: 1,
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        overflow: 'hidden'
      }}
    >
      {/* Monument horizon backdrop */}
      <img
        src="./images/bg_menu_monuments.jpg"
        alt=""
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          zIndex: 0
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(39,11,0,0.32) 0%, rgba(39,11,0,0.10) 42%, rgba(39,11,0,0.72) 70%, rgba(39,11,0,0.97) 100%)',
          zIndex: 1
        }}
      />

      {/* Top Bar + Header */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          padding: 'max(14px, env(safe-area-inset-top)) 20px 10px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center'
        }}
      >
        <div
          style={{
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <button
            type="button"
            className="wl-icon-circle"
            onClick={onOpenSettings}
            aria-label="Pengaturan"
            title="Pengaturan"
          >
            ⚙
          </button>
          <button
            type="button"
            className="wl-icon-circle"
            onClick={onOpenGuide}
            aria-label="Petunjuk"
            title="Petunjuk"
          >
            ?
          </button>
        </div>

        <h1
          className="wl-display"
          style={{
            marginTop: 6,
            textAlign: 'center',
            textShadow: '0 4px 16px rgba(0, 0, 0, 0.7)'
          }}
        >
          WonderlandAR
        </h1>
        <div
          style={{
            marginTop: 6,
            padding: '5px 16px',
            borderRadius: 16,
            background: 'rgba(59, 26, 8, 0.88)',
            border: '1.5px solid var(--wl-caramel-gold)',
            fontSize: '0.84rem',
            fontWeight: 700,
            color: 'var(--wl-gold-highlight)'
          }}
        >
          Menjelajah 7 Keajaiban Dunia
        </div>
      </div>

      {/* Bottom Grounded Trio + Elevated Command Sheet */}
      <div style={{ position: 'relative', zIndex: 2 }}>
        <div
          style={{
            position: 'relative',
            height: 205,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            marginBottom: -44,
            pointerEvents: 'none'
          }}
        >
          <ExplorerMascot
            type="TEROPONG"
            style={{
              width: 145,
              height: 195,
              marginRight: -34,
              transform: 'translateY(14px)'
            }}
          />
          <ExplorerMascot
            type="PETA"
            style={{
              width: 162,
              height: 215,
              zIndex: 2
            }}
          />
          <ExplorerMascot
            type="PETUALANG"
            style={{
              width: 145,
              height: 195,
              marginLeft: -34,
              transform: 'translateY(14px)'
            }}
          />
        </div>

        <div
          style={{
            position: 'relative',
            zIndex: 3,
            borderTopLeftRadius: 32,
            borderTopRightRadius: 32,
            borderTop: '2px solid var(--wl-caramel-gold)',
            borderLeft: '2px solid var(--wl-caramel-gold)',
            borderRight: '2px solid var(--wl-caramel-gold)',
            background:
              'linear-gradient(180deg, var(--wl-surface-elevated) 0%, var(--wl-surface-deep) 55%, var(--wl-deep-cacao) 100%)',
            padding: '20px 20px max(20px, env(safe-area-inset-bottom))',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 11,
            boxShadow: '0 -10px 30px rgba(0, 0, 0, 0.5)'
          }}
        >
          <p
            className="wl-body"
            style={{
              color: 'var(--wl-gold-highlight)',
              fontWeight: 700,
              fontSize: '0.88rem',
              textAlign: 'center',
              marginBottom: 2
            }}
          >
            Siap memulai ekspedisi sejarah hari ini?
          </p>

          <button type="button" className="wl-btn-primary" onClick={onStartScan}>
            Mulai Scan AR (MindAR)
          </button>

          <button
            type="button"
            className="wl-btn-secondary"
            onClick={onStartZapparScan}
          >
            Scan AR — Zappar (Beta)
          </button>

          <button
            type="button"
            className="wl-btn-secondary"
            onClick={onStartExplorer3D}
          >
            Jelajah 3D (Tanpa Kamera)
          </button>

          <button
            type="button"
            className="wl-btn-secondary wl-btn-orange"
            onClick={onStartQuiz}
          >
            Kuis Penjelajah
          </button>

          <button
            type="button"
            onClick={() => setShowMarkers(true)}
            style={{
              marginTop: 2,
              padding: '6px 12px',
              fontSize: '0.84rem',
              fontWeight: 700,
              color: 'var(--wl-muted-parchment)',
              textDecoration: 'underline'
            }}
          >
            Lihat & Unduh 7 Marker Buku
          </button>
        </div>
      </div>

      <MarkersModal open={showMarkers} onClose={() => setShowMarkers(false)} />
    </div>
  );
}
