import { WONDER_ITEMS } from '../data/wonders';
import { WonderDialog } from './WonderDialog';

interface MarkersModalProps {
  open: boolean;
  onClose: () => void;
}

export function MarkersModal({ open, onClose }: MarkersModalProps) {
  return (
    <WonderDialog
      open={open}
      onClose={onClose}
      title="Gambar Marker Buku (7 Keajaiban)"
      footer={
        <button
          type="button"
          className="wl-btn-primary"
          style={{ width: 'auto', minHeight: 44, padding: '10px 22px' }}
          onClick={onClose}
        >
          Tutup
        </button>
      }
    >
      <p className="wl-body wl-muted" style={{ fontSize: '0.86rem', marginBottom: 14 }}>
        Arahkan kamera Mode Scan AR ke salah satu gambar di bawah ini (bisa dibuka di
        layar perangkat lain atau dicetak).
      </p>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(165px, 1fr))',
          gap: 12
        }}
      >
        {WONDER_ITEMS.map((item) => (
          <div
            key={item.id}
            style={{
              background: 'var(--wl-surface-deep)',
              border: '1px solid rgba(200, 147, 63, 0.5)',
              borderRadius: 16,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            <img
              src={`./${item.markerAssetPath}`}
              alt={`Marker ${item.name}`}
              loading="lazy"
              style={{
                width: '100%',
                aspectRatio: '4 / 3',
                objectFit: 'cover',
                display: 'block'
              }}
            />
            <div style={{ padding: '8px 10px', flex: 1 }}>
              <div
                style={{
                  fontWeight: 800,
                  fontSize: '0.82rem',
                  color: '#ffffff'
                }}
              >
                {item.name}
              </div>
              <div
                style={{
                  fontSize: '0.74rem',
                  color: 'var(--wl-gold-highlight)',
                  marginBottom: 6
                }}
              >
                {item.country}
              </div>
              <a
                href={`./${item.markerAssetPath}`}
                download={`${item.id}_marker.jpg`}
                style={{
                  display: 'inline-block',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: 'var(--wl-parchment-cream)',
                  textDecoration: 'underline'
                }}
              >
                Unduh Marker
              </a>
            </div>
          </div>
        ))}
      </div>
    </WonderDialog>
  );
}
