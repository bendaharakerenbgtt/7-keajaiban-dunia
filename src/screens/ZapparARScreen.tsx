import * as ZapparThree from '@zappar/zappar-threejs';
import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MarkersModal } from '../components/MarkersModal';
import { WonderStoryHud } from '../components/WonderStoryHud';
import { WONDER_ITEMS, type WonderItem } from '../data/wonders';
import { audioManager, type MouthLevel } from '../services/audioManager';
import type { AppSettings } from '../types';

interface ZapparARScreenProps {
  settings: AppSettings;
  onVoicePlayingChanged: (playing: boolean) => void;
  onOpenExplorer3D: () => void;
  onBackToMenu: () => void;
}

function getZptPath(markerAssetPath: string): string {
  const fileName = markerAssetPath.split('/').pop() ?? '';
  return `./markers/zappar/${fileName.replace(/\.jpg$/i, '.zpt')}`;
}

export function ZapparARScreen({
  settings,
  onVoicePlayingChanged,
  onOpenExplorer3D,
  onBackToMenu
}: ZapparARScreenProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const autoNarrateRef = useRef(settings.autoNarrate);
  const sfxEnabledRef = useRef(settings.sfxEnabled);
  const ttsSpeedRef = useRef(settings.ttsSpeed);
  const trackersRef = useRef<Map<string, ZapparThree.ImageTracker>>(new Map());

  const [selectedTargetId, setSelectedTargetId] = useState<string>(
    WONDER_ITEMS[2].id // Default: Candi Borobudur
  );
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

  // Enable only the selected ImageTracker so WASM tracks at full speed
  useEffect(() => {
    trackersRef.current.forEach((tracker, id) => {
      tracker.enabled = id === selectedTargetId;
    });
  }, [selectedTargetId]);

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
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let renderer: THREE.WebGLRenderer | null = null;
    let zapparCamera: ZapparThree.Camera | null = null;

    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('./draco/');
    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(dracoLoader);

    const loadedGroups = new Map<number, THREE.Group>();
    const loadingSet = new Set<number>();

    const startZappar = async () => {
      if (ZapparThree.browserIncompatible()) {
        setArError(
          'Browser ini belum kompatibel dengan Zappar WebAR. Coba gunakan Chrome/Safari terbaru atau buka Mode Jelajah 3D.'
        );
        return;
      }

      try {
        const granted = await ZapparThree.permissionRequestUI();
        if (disposed) return;
        if (!granted) {
          setArError(
            'Izin kamera ditolak. Izinkan akses kamera di browser untuk menggunakan Zappar WebAR.'
          );
          return;
        }

        renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(container.clientWidth, container.clientHeight);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.15;
        container.appendChild(renderer.domElement);

        ZapparThree.glContextSet(renderer.getContext());

        const scene = new THREE.Scene();
        zapparCamera = new ZapparThree.Camera();
        scene.background = zapparCamera.backgroundTexture;

        const hemiLight = new THREE.HemisphereLight(0xfff4dc, 0x3b1a08, 1.45);
        scene.add(hemiLight);

        const dirLight = new THREE.DirectionalLight(0xffdfb0, 2.2);
        dirLight.position.set(2, 4, 5);
        scene.add(dirLight);

        // Use standard THREE.LoadingManager so Zappar doesn't inject a blocking full-screen DOM loader
        const manager = new THREE.LoadingManager();
        const trackerLoader = new ZapparThree.ImageTrackerLoader(manager);

        for (const wonder of WONDER_ITEMS) {
          const tracker = trackerLoader.load(getZptPath(wonder.markerAssetPath));
          tracker.enabled = wonder.id === selectedTargetId;
          trackersRef.current.set(wonder.id, tracker);

          const anchorGroup = new ZapparThree.ImageAnchorGroup(
            zapparCamera,
            tracker
          );
          scene.add(anchorGroup);

          const uprightGroup = new THREE.Group();
          uprightGroup.rotation.x = Math.PI / 2;
          uprightGroup.visible = false;
          anchorGroup.add(uprightGroup);

          tracker.onVisible.bind(() => {
            if (disposed) return;
            uprightGroup.visible = true;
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
                  const scale = 2.45 / maxDim;
                  root.scale.setScalar(scale);
                  root.position.set(
                    -center.x * scale,
                    -box.min.y * scale,
                    -center.z * scale
                  );

                  uprightGroup.add(root);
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
          });

          tracker.onNotVisible.bind(() => {
            if (disposed) return;
            uprightGroup.visible = false;
          });
        }

        zapparCamera.start();
        if (disposed) return;
        setArReady(true);

        const handleResize = () => {
          if (!renderer || !container) return;
          renderer.setSize(container.clientWidth, container.clientHeight);
        };
        window.addEventListener('resize', handleResize);

        renderer.setAnimationLoop(() => {
          if (disposed || !renderer || !zapparCamera) return;
          zapparCamera.updateFrame(renderer);
          renderer.render(scene, zapparCamera);
        });

        return () => {
          window.removeEventListener('resize', handleResize);
        };
      } catch (err) {
        if (disposed) return;
        const msg =
          err instanceof Error && err.message
            ? err.message
            : 'Gagal memulai Zappar WebAR.';
        setArError(
          `Zappar WebAR tidak dapat dimulai (${msg}).`
        );
      }
    };

    let cleanupResize: (() => void) | undefined;
    void startZappar().then((fn) => {
      cleanupResize = fn;
    });

    return () => {
      disposed = true;
      cleanupResize?.();
      trackersRef.current.forEach((t) => {
        try {
          t.destroy();
        } catch {
          // Ignore
        }
      });
      trackersRef.current.clear();
      audioManager.stopVoice();
      onVoicePlayingChanged(false);

      if (renderer) {
        try {
          renderer.setAnimationLoop(null);
          renderer.dispose();
        } catch {
          // Ignore
        }
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      }

      if (zapparCamera) {
        try {
          zapparCamera.stop();
          zapparCamera.dispose();
        } catch {
          // Ignore
        }
      }

      container.querySelectorAll('video').forEach((video) => {
        const stream = video.srcObject as MediaStream | null;
        stream?.getTracks().forEach((t) => t.stop());
        video.remove();
      });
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
    ? 'Zappar tidak tersedia'
    : !arReady
      ? 'Menyiapkan Zappar WebAR...'
      : isLoadingModel
        ? `Memuat ${detectedWonder?.name ?? ''}...`
        : detectedWonder
          ? `${detectedWonder.name} (Zappar)`
          : 'Pilih target & arahkan ke marker';

  const statusDotColor = arError
    ? 'var(--wl-error-light)'
    : detectedWonder
      ? 'var(--wl-explorer-green)'
      : 'var(--wl-gold-highlight)';

  return (
    <div className="wl-full-viewport">
      <div
        ref={containerRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          overflow: 'hidden',
          zIndex: 1
        }}
      />

      {/* Top HUD + Target Selector */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 12,
          padding: 'max(14px, env(safe-area-inset-top)) 14px 8px',
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          pointerEvents: 'none'
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            pointerEvents: 'auto'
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

        {/* Single-target selector pills for fast Zappar tracking */}
        <div
          style={{
            display: 'flex',
            gap: 6,
            overflowX: 'auto',
            paddingBottom: 2,
            pointerEvents: 'auto',
            scrollbarWidth: 'none'
          }}
        >
          {WONDER_ITEMS.map((item) => {
            const active = item.id === selectedTargetId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedTargetId(item.id)}
                style={{
                  flexShrink: 0,
                  padding: '6px 12px',
                  borderRadius: 999,
                  fontSize: '0.76rem',
                  fontWeight: 800,
                  background: active
                    ? 'linear-gradient(180deg, var(--wl-caramel-light), var(--wl-caramel-gold))'
                    : 'rgba(39, 11, 0, 0.78)',
                  color: active
                    ? 'var(--wl-surface-deep)'
                    : 'var(--wl-parchment-cream)',
                  border: `1.5px solid ${
                    active ? 'var(--wl-gold-highlight)' : 'rgba(200, 147, 63, 0.4)'
                  }`
                }}
              >
                {item.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Concentric AR Targeting Reticle */}
      {!arError && (
        <div
          aria-hidden="true"
          className={`wl-reticle ${detectedWonder ? 'is-detected' : ''}`}
        />
      )}

      {/* Error Overlay */}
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
              Zappar WebAR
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
