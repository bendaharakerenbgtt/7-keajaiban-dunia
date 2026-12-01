import { useState } from 'react';
import { WonderDialog } from '../components/WonderDialog';
import { audioManager } from '../services/audioManager';
import type { AppSettings } from '../types';

interface SettingsScreenProps {
  settings: AppSettings;
  onVoicePlayingChanged: (playing: boolean) => void;
  onUpdateSettings: (updated: AppSettings) => void;
  onResetGuide: () => void;
  onBackToMenu: () => void;
}

type PolicyDialogType = 'PRIVACY' | 'TERMS' | 'ABOUT' | null;

export function SettingsScreen({
  settings,
  onVoicePlayingChanged,
  onUpdateSettings,
  onResetGuide,
  onBackToMenu
}: SettingsScreenProps) {
  const [activeDialog, setActiveDialog] = useState<PolicyDialogType>(null);
  const [guideResetNotif, setGuideResetNotif] = useState(false);
  const [isTestingVoice, setIsTestingVoice] = useState(false);

  const handleBack = () => {
    audioManager.stopVoice();
    setIsTestingVoice(false);
    onVoicePlayingChanged(false);
    onBackToMenu();
  };

  const dialogContent =
    activeDialog === 'PRIVACY'
      ? {
          title: 'Kebijakan Privasi',
          body:
            '1. Penggunaan Kamera: WonderlandAR Web menggunakan kamera perangkat secara real-time khusus untuk memindai gambar marker buku menggunakan MindAR.js di browser Anda.\n\n' +
            '2. Pemrosesan Lokal: Seluruh deteksi gambar berjalan langsung di perangkat Anda. Aplikasi tidak merekam, menyimpan, maupun mengunggah foto atau video kamera ke server mana pun.\n\n' +
            '3. Data Pribadi & Keamanan Anak: Aplikasi ini tidak mengumpulkan data pribadi, lokasi, maupun pelacakan pengguna, serta bebas dari iklan sehingga aman digunakan oleh anak-anak.'
        }
      : activeDialog === 'TERMS'
        ? {
            title: 'Syarat & Ketentuan',
            body:
              "1. Aplikasi Pendamping Edukasi: WonderlandAR dirancang sebagai pendamping buku 'Sejarah 7 Keajaiban Dunia' untuk pembelajaran interaktif.\n\n" +
              '2. Penggunaan Non-Komersial: Seluruh konten teks sejarah, ilustrasi karakter, model 3D, dan narasi suara disediakan untuk keperluan edukasi.\n\n' +
              '3. Pengawasan Orang Tua: Anak-anak disarankan menggunakan fitur AR di tempat yang cukup terang dan aman.'
          }
        : activeDialog === 'ABOUT'
          ? {
              title: 'Tentang Aplikasi',
              body:
                'WonderlandAR Web (Versi 1.0)\n' +
                '7 Keajaiban Peradaban Manusia\n\n' +
                'Karya: Adila Ahmad Ramdani & Riski Raditiya\n\n' +
                'Teknologi Web: React + TypeScript, MindAR.js (WebAR Image Tracking), Three.js (WebGL 3D + Draco), serta Web Audio API.'
            }
          : null;

  return (
    <div
      style={{
        flex: 1,
        minHeight: '100dvh',
        padding: 'max(18px, env(safe-area-inset-top)) 20px max(22px, env(safe-area-inset-bottom))',
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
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
          onClick={handleBack}
          aria-label="Kembali ke menu"
        >
          ←
        </button>
        <h1 className="wl-headline">Pengaturan</h1>
        <div style={{ width: 44 }} />
      </div>

      {/* Section 1: Suara & Narasi */}
      <div className="wl-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h2
          className="wl-title-serif"
          style={{ color: 'var(--wl-gold-highlight)' }}
        >
          Pengaturan Suara & Narasi
        </h2>

        <ToggleRow
          title="Musik Latar (BGM)"
          subtitle="Putar musik latar petualangan di aplikasi"
          checked={settings.bgmEnabled}
          onChange={(bgmEnabled) => onUpdateSettings({ ...settings, bgmEnabled })}
        />

        <Divider />

        <ToggleRow
          title="Efek Suara (SFX)"
          subtitle="Efek suara transisi & deteksi AR"
          checked={settings.sfxEnabled}
          onChange={(sfxEnabled) => onUpdateSettings({ ...settings, sfxEnabled })}
        />

        <Divider />

        <ToggleRow
          title="Narasi Suara Otomatis"
          subtitle="Otomatis membacakan perkenalan saat marker atau model dibuka"
          checked={settings.autoNarrate}
          onChange={(autoNarrate) => onUpdateSettings({ ...settings, autoNarrate })}
        />

        <Divider />

        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 8
            }}
          >
            <span className="wl-title-sans" style={{ fontSize: '0.96rem' }}>
              Kecepatan Narasi Suara
            </span>
            <span
              className="wl-title-sans"
              style={{ color: 'var(--wl-gold-highlight)' }}
            >
              {settings.ttsSpeed.toFixed(2)}x
            </span>
          </div>
          <input
            type="range"
            min={0.75}
            max={1.35}
            step={0.05}
            value={settings.ttsSpeed}
            onChange={(e) =>
              onUpdateSettings({
                ...settings,
                ttsSpeed: parseFloat(e.target.value)
              })
            }
            aria-label="Kecepatan Narasi Suara"
            className="wl-slider"
          />
          <button
            type="button"
            className={`wl-btn-secondary ${isTestingVoice ? 'wl-btn-orange' : ''}`}
            style={{
              marginTop: 12,
              backgroundColor: isTestingVoice
                ? 'rgba(232, 120, 42, 0.25)'
                : 'var(--wl-surface-deep)'
            }}
            onClick={() => {
              if (isTestingVoice) {
                audioManager.stopVoice();
                setIsTestingVoice(false);
                onVoicePlayingChanged(false);
              } else {
                audioManager.playVoice(
                  'audio/pyramida_intro.mp3',
                  settings.ttsSpeed,
                  (playing) => {
                    setIsTestingVoice(playing);
                    onVoicePlayingChanged(playing);
                  }
                );
              }
            }}
          >
            {isTestingVoice ? 'Stop Tes Suara' : 'Tes Suara Narasi'}
          </button>
        </div>
      </div>

      {/* Section 2: Informasi & Kebijakan */}
      <div className="wl-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <h2
          className="wl-title-serif"
          style={{ color: 'var(--wl-gold-highlight)' }}
        >
          Informasi & Kebijakan
        </h2>

        <ActionRow
          title="Kebijakan Privasi"
          subtitle="Pemrosesan kamera lokal, bebas iklan & aman untuk anak"
          onClick={() => setActiveDialog('PRIVACY')}
        />
        <Divider />
        <ActionRow
          title="Syarat & Ketentuan"
          subtitle="Ketentuan penggunaan buku pendamping WonderlandAR"
          onClick={() => setActiveDialog('TERMS')}
        />
        <Divider />
        <ActionRow
          title="Tentang Aplikasi"
          subtitle="WonderlandAR Web v1.0 • 7 Keajaiban Peradaban Manusia"
          onClick={() => setActiveDialog('ABOUT')}
        />
      </div>

      <button
        type="button"
        className="wl-btn-secondary wl-btn-orange"
        onClick={() => {
          onResetGuide();
          setGuideResetNotif(true);
        }}
      >
        Reset Petunjuk Awal
      </button>

      {guideResetNotif && (
        <p
          className="wl-body"
          style={{
            color: 'var(--wl-explorer-green)',
            textAlign: 'center',
            fontSize: '0.86rem'
          }}
        >
          Petunjuk awal akan ditampilkan lagi saat aplikasi dimuat ulang.
        </p>
      )}

      {dialogContent && (
        <WonderDialog
          open={activeDialog !== null}
          onClose={() => setActiveDialog(null)}
          title={dialogContent.title}
          footer={
            <button
              type="button"
              className="wl-btn-primary"
              style={{ width: 'auto', minHeight: 42, padding: '8px 22px' }}
              onClick={() => setActiveDialog(null)}
            >
              Tutup
            </button>
          }
        >
          <p className="wl-body" style={{ whiteSpace: 'pre-line', fontSize: '0.9rem' }}>
            {dialogContent.body}
          </p>
        </WonderDialog>
      )}
    </div>
  );
}

function Divider() {
  return (
    <hr
      style={{
        width: '100%',
        border: 'none',
        borderTop: '1px solid rgba(200, 147, 63, 0.25)',
        margin: 0
      }}
    />
  );
}

function ToggleRow({
  title,
  subtitle,
  checked,
  onChange
}: {
  title: string;
  subtitle: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12
      }}
    >
      <div>
        <div className="wl-title-sans" style={{ fontSize: '0.96rem' }}>
          {title}
        </div>
        <div className="wl-body wl-muted" style={{ fontSize: '0.82rem' }}>
          {subtitle}
        </div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        className="wl-switch"
        onClick={() => onChange(!checked)}
      >
        <span className="wl-switch-thumb" />
      </button>
    </div>
  );
}

function ActionRow({
  title,
  subtitle,
  onClick
}: {
  title: string;
  subtitle: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 10,
        textAlign: 'left',
        padding: '6px 0'
      }}
    >
      <div>
        <div className="wl-title-sans" style={{ fontSize: '0.96rem' }}>
          {title}
        </div>
        <div className="wl-body wl-muted" style={{ fontSize: '0.82rem' }}>
          {subtitle}
        </div>
      </div>
      <span
        style={{
          fontSize: '1.5rem',
          lineHeight: 1,
          color: 'var(--wl-gold-highlight)'
        }}
      >
        ›
      </span>
    </button>
  );
}
