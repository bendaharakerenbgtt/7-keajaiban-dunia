import { ExplorerMascot } from '../components/ExplorerMascot';

interface GuideScreenProps {
  onAccept: () => void;
}

const STEPS = [
  {
    number: '1',
    title: 'Buka Buku & Arahkan Kamera',
    detail:
      'Pilih menu Scan AR lalu arahkan kamera ke gambar salah satu dari 7 Keajaiban Dunia. Pastikan pencahayaan cukup terang.'
  },
  {
    number: '2',
    title: 'Scan Universal atau Mode 3D',
    detail:
      'Satu kamera mengenali semua 7 gambar secara otomatis. Jika sedang tanpa buku, pakai mode Jelajah 3D tanpa kamera!'
  },
  {
    number: '3',
    title: 'Dengarkan Narasi & Mainkan Kuis',
    detail:
      'Baca kartu cerita yang muncul atau tekan tombol putar suara untuk mendengarkan kisahnya, lalu uji pengetahuanmu di menu Kuis!'
  }
];

export function GuideScreen({ onAccept }: GuideScreenProps) {
  return (
    <div
      style={{
        position: 'relative',
        flex: 1,
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 'max(20px, env(safe-area-inset-top)) 20px max(22px, env(safe-area-inset-bottom))',
        overflowY: 'auto'
      }}
    >
      {/* Monument backdrop */}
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
            'linear-gradient(180deg, rgba(39,11,0,0.6) 0%, rgba(39,11,0,0.84) 48%, rgba(39,11,0,0.97) 100%)',
          zIndex: 1
        }}
      />

      <div style={{ position: 'relative', zIndex: 2 }}>
        <h1 className="wl-headline" style={{ textAlign: 'center', marginTop: 6 }}>
          Petunjuk Penjelajah
        </h1>
        <p
          className="wl-body wl-muted"
          style={{ textAlign: 'center', fontSize: '0.88rem', marginTop: 4 }}
        >
          Ikuti langkah berikut sebelum memindai buku
        </p>

        {/* Mascot inside compass rings */}
        <div
          style={{
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            marginTop: 10
          }}
        >
          <div
            style={{
              position: 'relative',
              width: 210,
              height: 210,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: '50%',
                background:
                  'radial-gradient(circle, rgba(200,147,63,0.34), transparent 70%)',
                border: '1.5px solid rgba(200,147,63,0.24)'
              }}
            />
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                width: 174,
                height: 174,
                borderRadius: '50%',
                border: '1.5px solid rgba(247,188,100,0.38)'
              }}
            />
            <ExplorerMascot
              type="TEROPONG"
              style={{ width: 150, height: 200, zIndex: 1 }}
            />
          </div>

          <div className="wl-card" style={{ marginTop: -36, position: 'relative', zIndex: 2 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {STEPS.map((step) => (
                <div
                  key={step.number}
                  style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}
                >
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: '50%',
                      background: 'var(--wl-caramel-gold)',
                      color: 'var(--wl-surface-deep)',
                      fontWeight: 800,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    {step.number}
                  </div>
                  <div>
                    <div
                      className="wl-title-sans"
                      style={{
                        color: 'var(--wl-gold-highlight)',
                        fontSize: '0.96rem'
                      }}
                    >
                      {step.title}
                    </div>
                    <p
                      className="wl-body"
                      style={{ fontSize: '0.86rem', marginTop: 2 }}
                    >
                      {step.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div style={{ position: 'relative', zIndex: 2, marginTop: 18 }}>
        <button type="button" className="wl-btn-primary" onClick={onAccept}>
          Oke, Saya Mengerti!
        </button>
      </div>
    </div>
  );
}
