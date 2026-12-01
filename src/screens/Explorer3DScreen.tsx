import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { WonderStoryHud } from '../components/WonderStoryHud';
import { WONDER_ITEMS, type WonderItem } from '../data/wonders';
import { audioManager, type MouthLevel } from '../services/audioManager';
import type { AppSettings } from '../types';

interface Explorer3DScreenProps {
  settings: AppSettings;
  onVoicePlayingChanged: (playing: boolean) => void;
  onBackToMenu: () => void;
}

export function Explorer3DScreen({
  settings,
  onVoicePlayingChanged,
  onBackToMenu
}: Explorer3DScreenProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const modelRootRef = useRef<THREE.Group | null>(null);
  const autoRotateRef = useRef(true);

  const [selectedWonder, setSelectedWonder] = useState<WonderItem>(WONDER_ITEMS[0]);
  const [isLoadingModel, setIsLoadingModel] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [autoRotate, setAutoRotate] = useState(true);

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [mouthLevel, setMouthLevel] = useState<MouthLevel>(0);
  const [selectedQuestionIndex, setSelectedQuestionIndex] = useState(-1);
  const [activeText, setActiveText] = useState('');
  const [activeAudioPath, setActiveAudioPath] = useState('');

  useEffect(() => {
    autoRotateRef.current = autoRotate;
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  const playClip = useCallback(
    (assetPath: string, text: string, qIndex: number) => {
      setSelectedQuestionIndex(qIndex);
      setActiveText(text);
      setActiveAudioPath(assetPath);
      audioManager.playVoice(assetPath, settings.ttsSpeed, (playing) => {
        setIsSpeaking(playing);
        onVoicePlayingChanged(playing);
        if (!playing) {
          setMouthLevel(0);
        }
      });
    },
    [onVoicePlayingChanged, settings.ttsSpeed]
  );

  // 40ms lip-sync polling while voiceover is playing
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

  // Trigger intro narration when selecting a new Wonder
  useEffect(() => {
    setSelectedQuestionIndex(-1);
    setActiveText(selectedWonder.description);
    setActiveAudioPath(selectedWonder.introAudioAssetPath);

    if (settings.autoNarrate) {
      playClip(selectedWonder.introAudioAssetPath, selectedWonder.description, -1);
    } else {
      audioManager.stopVoice();
      setIsSpeaking(false);
      onVoicePlayingChanged(false);
    }
  }, [selectedWonder, settings.autoNarrate, playClip, onVoicePlayingChanged]);

  // Cleanup audio on exit
  useEffect(() => {
    return () => {
      audioManager.stopVoice();
      onVoicePlayingChanged(false);
    };
  }, [onVoicePlayingChanged]);

  // Initialize Three.js scene
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x270b00);
    scene.fog = new THREE.FogExp2(0x270b00, 0.045);

    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      100
    );
    camera.position.set(0, 1.9, 4.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 1.6;
    controls.maxDistance = 8.5;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.target.set(0, 0.45, 0);
    controls.autoRotate = autoRotateRef.current;
    controls.autoRotateSpeed = 1.1;
    controlsRef.current = controls;

    // Warm golden-hour studio lighting
    const hemiLight = new THREE.HemisphereLight(0xfff4dc, 0x3b1a08, 1.35);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xffdfb0, 2.2);
    dirLight.position.set(4, 7, 5);
    scene.add(dirLight);

    const rimLight = new THREE.DirectionalLight(0xe8782a, 0.9);
    rimLight.position.set(-5, 3, -4);
    scene.add(rimLight);

    // Subtle circular pedestal
    const pedestalGeo = new THREE.CylinderGeometry(1.55, 1.72, 0.14, 48);
    const pedestalMat = new THREE.MeshStandardMaterial({
      color: 0x3b1a08,
      roughness: 0.7,
      metalness: 0.25
    });
    const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
    pedestal.position.y = -0.07;
    scene.add(pedestal);

    const ringGeo = new THREE.RingGeometry(1.56, 1.62, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xc8933f,
      side: THREE.DoubleSide
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.005;
    scene.add(ring);

    const modelRoot = new THREE.Group();
    scene.add(modelRoot);
    modelRootRef.current = modelRoot;

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      controlsRef.current = null;
      modelRootRef.current = null;
    };
  }, []);

  // Load selected Wonder .glb into modelRoot
  useEffect(() => {
    const modelRoot = modelRootRef.current;
    if (!modelRoot) return;

    let cancelled = false;
    setIsLoadingModel(true);
    setLoadError(null);

    // Clear previous model
    while (modelRoot.children.length > 0) {
      const child = modelRoot.children[0];
      modelRoot.remove(child);
    }

    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('./draco/');

    const loader = new GLTFLoader();
    loader.setDRACOLoader(dracoLoader);

    loader.load(
      `./${selectedWonder.modelAssetPath}`,
      (gltf) => {
        if (cancelled) {
          dracoLoader.dispose();
          return;
        }
        const root = gltf.scene;
        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        const maxDim = Math.max(size.x, size.y, size.z, 0.001);
        const scale = 2.2 / maxDim;
        root.scale.setScalar(scale);

        // Recompute bounds after scale so base rests neatly on pedestal y=0
        root.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
        modelRoot.add(root);
        setIsLoadingModel(false);
        dracoLoader.dispose();
      },
      undefined,
      () => {
        if (cancelled) return;
        setIsLoadingModel(false);
        setLoadError('Gagal memuat model 3D. Periksa koneksi lalu coba lagi.');
        dracoLoader.dispose();
      }
    );

    return () => {
      cancelled = true;
    };
  }, [selectedWonder]);

  const handleBack = () => {
    audioManager.stopVoice();
    setIsSpeaking(false);
    setMouthLevel(0);
    onVoicePlayingChanged(false);
    onBackToMenu();
  };

  return (
    <div className="wl-full-viewport">
      {/* Three.js Canvas */}
      <div
        ref={containerRef}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      />

      {/* Top Navigation & Wonder Selector */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 10,
          padding: 'max(14px, env(safe-area-inset-top)) 14px 8px',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          pointerEvents: 'none'
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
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
              maxWidth: 320,
              padding: '8px 14px',
              borderRadius: 21,
              background: 'rgba(39, 11, 0, 0.82)',
              border: '1px solid rgba(200, 147, 63, 0.55)',
              backdropFilter: 'blur(6px)',
              textAlign: 'center',
              fontSize: '0.84rem',
              fontWeight: 700,
              color: '#ffffff'
            }}
          >
            {isLoadingModel
              ? `Memuat ${selectedWonder.name}...`
              : `Mode Jelajah 3D • Putar & Zoom`}
          </div>

          <button
            type="button"
            className="wl-icon-circle"
            onClick={() => setAutoRotate((v) => !v)}
            aria-label={autoRotate ? 'Jeda putar otomatis' : 'Putar otomatis'}
            title={autoRotate ? 'Jeda putar otomatis' : 'Putar otomatis'}
            style={{
              borderColor: autoRotate
                ? 'var(--wl-gold-highlight)'
                : 'rgba(200, 147, 63, 0.4)'
            }}
          >
            {autoRotate ? '⟳' : '❚❚'}
          </button>
        </div>

        {/* Horizontal Wonder Tabs */}
        <div
          style={{
            display: 'flex',
            gap: 8,
            overflowX: 'auto',
            paddingBottom: 4,
            pointerEvents: 'auto',
            scrollbarWidth: 'none'
          }}
        >
          {WONDER_ITEMS.map((item) => {
            const active = item.id === selectedWonder.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedWonder(item)}
                style={{
                  flexShrink: 0,
                  padding: '7px 14px',
                  borderRadius: 999,
                  fontSize: '0.8rem',
                  fontWeight: 800,
                  background: active
                    ? 'linear-gradient(180deg, var(--wl-caramel-light), var(--wl-caramel-gold))'
                    : 'rgba(39, 11, 0, 0.82)',
                  color: active
                    ? 'var(--wl-surface-deep)'
                    : 'var(--wl-parchment-cream)',
                  border: `1.5px solid ${
                    active ? 'var(--wl-gold-highlight)' : 'rgba(200, 147, 63, 0.45)'
                  }`
                }}
              >
                {item.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Loading / Error Badge */}
      {(isLoadingModel || loadError) && (
        <div
          style={{
            position: 'absolute',
            top: '42%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 8,
            padding: '12px 20px',
            borderRadius: 20,
            background: 'rgba(39, 11, 0, 0.88)',
            border: '1.5px solid var(--wl-caramel-gold)',
            fontSize: '0.88rem',
            fontWeight: 700,
            color: loadError ? 'var(--wl-error-light)' : 'var(--wl-gold-highlight)',
            textAlign: 'center'
          }}
        >
          {loadError || `Menyiapkan model 3D ${selectedWonder.name}...`}
        </div>
      )}

      {/* Bottom Story & Q&A HUD */}
      <WonderStoryHud
        wonder={selectedWonder}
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
            const path = activeAudioPath || selectedWonder.introAudioAssetPath;
            const text = activeText || selectedWonder.description;
            playClip(path, text, selectedQuestionIndex);
          }
        }}
        onSelectQuestion={(idx) => {
          const q = selectedWonder.questions[idx];
          if (q) {
            playClip(q.audioAssetPath, q.answerText, idx);
          }
        }}
      />
    </div>
  );
}
