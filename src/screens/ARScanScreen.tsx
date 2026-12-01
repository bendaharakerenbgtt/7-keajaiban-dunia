import { useCallback, useEffect, useRef, useState } from 'react';
import { MindARThree } from 'mind-ar/dist/mindar-image-three.prod.js';
import * as THREE from 'three';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MarkersModal } from '../components/MarkersModal';
import { WonderStoryHud } from '../components/WonderStoryHud';
import { WONDER_ITEMS, type WonderItem } from '../data/wonders';
import { audioManager, type MouthLevel } from '../services/audioManager';
import type { AppSettings } from '../types';

interface ARScanScreenProps {
  settings: AppSettings;
  onVoicePlayingChanged: (playing: boolean) => void;
  onOpenExplorer3D: () => void;
  onBackToMenu: () => void;
}

export function ARScanScreen({
  settings,
  onVoicePlayingChanged,
  onOpenExplorer3D,
  onBackToMenu
}: ARScanScreenProps) {
  const arContainerRef = useRef<HTMLDivElement | null>(null);
  const autoNarrateRef = useRef(settings.autoNarrate);
  const sfxEnabledRef = useRef(settings.sfxEnabled);
  const ttsSpeedRef = useRef(settings.ttsSpeed);

  const [arReady, setArReady] = useState(false);
  const [arError, setArError] = useState<string | null>(null);
  const [detectedWonder, setDetectedWonder] = useState<WonderItem | null>(null);
  const [isLoadingModel, setIsLoadingModel] = useState(false);
  const [showMarkers, setShowMarkers] = useState(false);

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [mouthLevel, setMouthLevel] = useState<MouthLevel>(0);
  const [selectedQuestionIndex, setSelectedQuestionIndex] = useState(-1);
  const [activeText, setActiveText] = useState('');
  const [activeAudioPath, setActiveAudioPath] = useState('');

  useEffect(() => {
    autoNarrateRef.current = settings.autoNarrate;
    sfxEnabledRef.current = settings.sfxEnabled;
    ttsSpeedRef.current = settings.ttsSpeed;
  }, [settings]);

  const playClip = useCallback(
    (assetPath: string, text: string, qIndex: number) => {
      setSelectedQuestionIndex(qIndex);
      setActiveText(text);
      setActiveAudioPath(assetPath);
      audioManager.playVoice(assetPath, ttsSpeedRef.current, (playing) => {
        setIsSpeaking(playing);
        onVoicePlayingChanged(playing);
        if (!playing) {
          setMouthLevel(0);
        }
      });
    },
    [onVoicePlayingChanged]
  );

  // 40ms lip-sync polling while speaking
  useEffect(() => {
    if (!isSpeaking) {
      setMouthLevel(0);
      return;
    }
    const id = window.setInterval(() => {
      setMouthLevel(audioManager.getCurrentMouthLevel());
    }, 40);
    return () => window.clearInterval(id);
  }, [isSpeaking]);

  useEffect(() => {
    const container = arContainerRef.current;
    if (!container) return;

    let disposed = false;
    let mindarThree: MindARThree | null = null;
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('./draco/');
    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(dracoLoader);

    const loadedGroups = new Map<number, THREE.Group>();
    const loadingSet = new Set<number>();
    const spinners: THREE.Group[] = [];

    const onUnhandledRejection = (event: PromiseRejectionEvent) => {
      if (disposed) return;
      const reason =
        event.reason instanceof Error
          ? event.reason.message
          : String(event.reason || 'Gagal memuat mesin WebAR');
      setArError(
        `Kamera WebAR gagal dimulai (${reason}). Coba muat ulang atau gunakan Mode Jelajah 3D.`
      );
    };
    window.addEventListener('unhandledrejection', onUnhandledRejection);

    const startAR = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setArError(
          'Browser atau alamat saat ini tidak mendukung akses kamera. Pastikan membuka lewat HTTPS atau localhost.'
        );
        return;
      }

      try {
        mindarThree = new MindARThree({
          container,
          imageTargetSrc: './markers/targets.mind',
          maxTrack: 1,
          uiLoading: 'no',
          uiScanning: 'no',
          uiError: 'no',
          filterMinCF: 0.0005,
          filterBeta: 0.01
        });

        const { renderer, scene, camera } = mindarThree;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.15;

        const hemiLight = new THREE.HemisphereLight(0xfff4dc, 0x3b1a08, 1.45);
        scene.add(hemiLight);

        const dirLight = new THREE.DirectionalLight(0xffdfb0, 2.2);
        dirLight.position.set(2, 4, 5);
        scene.add(dirLight);

        for (const wonder of WONDER_ITEMS) {
          const anchor = mindarThree.addAnchor(wonder.targetIndex);
          // Orient monument upright on top of the book marker (+Z out of page)
          const uprightGroup = new THREE.Group();
          uprightGroup.rotation.x = Math.PI / 2;
          anchor.group.add(uprightGroup);

          const spinGroup = new THREE.Group();
          uprightGroup.add(spinGroup);
          spinners.push(spinGroup);

          anchor.onTargetFound = () => {
            if (disposed) return;
            setDetectedWonder(wonder);
            setSelectedQuestionIndex(-1);
            setActiveText(wonder.description);
            setActiveAudioPath(wonder.introAudioAssetPath);

            if (sfxEnabledRef.current) {
              audioManager.playSfx('audio/splash_whoosh.mp3', 0.65);
            }
            if (autoNarrateRef.current) {
              playClip(wonder.introAudioAssetPath, wonder.description, -1);
            }

            if (
              !loadedGroups.has(wonder.targetIndex) &&
              !loadingSet.has(wonder.targetIndex)
            ) {
              loadingSet.add(wonder.targetIndex);
              setIsLoadingModel(true);

              gltfLoader.load(
                `./${wonder.modelAssetPath}`,
                (gltf) => {
                  loadingSet.delete(wonder.targetIndex);
                  if (disposed) return;

                  const root = gltf.scene;
                  const box = new THREE.Box3().setFromObject(root);
                  const size = new THREE.Vector3();
                  const center = new THREE.Vector3();
                  box.getSize(size);
                  box.getCenter(center);

                  const maxDim = Math.max(size.x, size.y, size.z, 0.001);
                  const scale = 1.05 / maxDim;
                  root.scale.setScalar(scale);
                  root.position.set(
                    -center.x * scale,
                    -box.min.y * scale,
                    -center.z * scale
                  );

                  spinGroup.add(root);
                  loadedGroups.set(wonder.targetIndex, root);
                  setIsLoadingModel(false);
                },
                undefined,
                () => {
                  loadingSet.delete(wonder.targetIndex);
                  if (!disposed) {
                    setIsLoadingModel(false);
                  }
                }
              );
            }
          };

          anchor.onTargetLost = () => {
            if (disposed) return;
            // Keep story card visible until user switches or closes, matching Android UX
          };
        }

        await mindarThree.start();
        if (disposed) {
          try {
            mindarThree.stop();
          } catch {
            // Ignore
          }
          return;
        }

        setArReady(true);

        // Ensure video playback starts cleanly on mobile browsers
        container.querySelectorAll('video').forEach((video) => {
          if (video.paused) {
            void video.play().catch(() => {});
          }
        });

        const clock = new THREE.Clock();
        renderer.setAnimationLoop(() => {
          const dt = clock.getDelta();
          for (const s of spinners) {
            s.rotation.y += dt * 0.45;
          }
          renderer.render(scene, camera);
        });
      } catch (err) {
        if (disposed) return;
        const msg =
          err instanceof Error && err.message
            ? err.message
            : 'Izin kamera ditolak atau kamera tidak tersedia.';
        setArError(
          `Tidak dapat membuka kamera WebAR (${msg}). Pastikan izin kamera diizinkan dan dibuka lewat HTTPS.`
        );
      }
    };

    void startAR();

    return () => {
      disposed = true;
      window.removeEventListener('unhandledrejection', onUnhandledRejection);
      audioManager.stopVoice();
      onVoicePlayingChanged(false);

      if (mindarThree) {
        try {
          mindarThree.renderer.setAnimationLoop(null);
        } catch {
          // Ignore
        }
        try {
          mindarThree.stop();
        } catch {
          // Ignore if video stream wasn't initialized yet
        }
        try {
          mindarThree.renderer.dispose();
        } catch {
          // Ignore
        }
      }

      // Ensure any camera stream tracks are fully stopped
      container.querySelectorAll('video').forEach((video) => {
        const stream = video.srcObject as MediaStream | null;
        stream?.getTracks().forEach((track) => track.stop());
        video.remove();
      });
      container.innerHTML = '';
      dracoLoader.dispose();
    };
  }, [onVoicePlayingChanged, playClip]);

  const handleBack = () => {
    audioManager.stopVoice();
    setIsSpeaking(false);
    setMouthLevel(0);
    onVoicePlayingChanged(false);
    onBackToMenu();
  };

  const statusText = arError
    ? 'Kamera tidak tersedia'
    : !arReady
      ? 'Menyiapkan kamera AR...'
      : isLoadingModel
        ? `Memuat ${detectedWonder?.name ?? ''}...`
        : detectedWonder
          ? detectedWonder.name
          : 'Arahkan kamera ke gambar marker';

  const statusDotColor = arError
    ? 'var(--wl-error-light)'
    : detectedWonder
      ? 'var(--wl-explorer-green)'
      : 'var(--wl-gold-highlight)';

  return (
    <div className="wl-full-viewport">
      {/* MindAR Camera + WebGL Container */}
      <div ref={arContainerRef} className="wl-ar-stage" />

      {/* Top HUD */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 12,
          padding: 'max(14px, env(safe-area-inset-top)) 14px 8px',
          display: 'flex',
          alignItems: 'center',
          gap: 10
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

        <div
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '9px 14px',
            borderRadius: 21,
            background: 'rgba(39, 11, 0, 0.80)',
            border: `1px solid ${
              arError
                ? 'rgba(255, 180, 171, 0.75)'
                : detectedWonder
                  ? 'rgba(107, 191, 59, 0.75)'
                  : 'rgba(255, 255, 255, 0.25)'
            }`,
            backdropFilter: 'blur(6px)',
            minWidth: 0
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: statusDotColor,
              flexShrink: 0
            }}
          />
          <span
            style={{
              fontSize: '0.84rem',
              fontWeight: 600,
              color: '#ffffff',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}
          >
            {statusText}
          </span>
        </div>

        <button
          type="button"
          className="wl-icon-circle"
          onClick={() => setShowMarkers(true)}
          aria-label="Lihat marker buku"
          title="Lihat Marker"
          style={{ fontSize: '0.95rem' }}
        >
          🖼
        </button>
      </div>

      {/* Concentric AR Targeting Reticle */}
      {!arError && (
        <div
          aria-hidden="true"
          className={`wl-reticle ${detectedWonder ? 'is-detected' : ''}`}
        />
      )}

      {/* Camera Error / Fallback Overlay */}
      {arError && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 15,
            background: 'rgba(39, 11, 0, 0.94)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24
          }}
        >
          <div className="wl-card" style={{ maxWidth: 420, textAlign: 'center' }}>
            <h2 className="wl-title-serif" style={{ marginBottom: 10 }}>
              Izin Kamera Diperlukan
            </h2>
            <p className="wl-body" style={{ fontSize: '0.9rem', marginBottom: 20 }}>
              {arError}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button
                type="button"
                className="wl-btn-primary"
                onClick={onOpenExplorer3D}
              >
                Buka Mode Jelajah 3D (Tanpa Kamera)
              </button>
              <button
                type="button"
                className="wl-btn-secondary"
                onClick={handleBack}
              >
                Kembali ke Menu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Floating Story & Q&A HUD */}
      {detectedWonder && !arError && (
        <WonderStoryHud
          wonder={detectedWonder}
          isSpeaking={isSpeaking}
          mouthLevel={mouthLevel}
          selectedQuestionIndex={selectedQuestionIndex}
          activeText={activeText}
          onToggleSpeak={() => {
            if (isSpeaking) {
              audioManager.stopVoice();
              setIsSpeaking(false);
              setMouthLevel(0);
              onVoicePlayingChanged(false);
            } else {
              const path = activeAudioPath || detectedWonder.introAudioAssetPath;
              const text = activeText || detectedWonder.description;
              playClip(path, text, selectedQuestionIndex);
            }
          }}
          onSelectQuestion={(idx) => {
            const q = detectedWonder.questions[idx];
            if (q) {
              playClip(q.audioAssetPath, q.answerText, idx);
            }
          }}
          onDismiss={() => {
            audioManager.stopVoice();
            setIsSpeaking(false);
            setMouthLevel(0);
            onVoicePlayingChanged(false);
            setDetectedWonder(null);
          }}
        />
      )}

      <MarkersModal open={showMarkers} onClose={() => setShowMarkers(false)} />
    </div>
  );
}
