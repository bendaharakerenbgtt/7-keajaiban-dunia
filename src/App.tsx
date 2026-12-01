import { useCallback, useEffect, useState } from 'react';
import { preloadMascotImages } from './components/ExplorerMascot';
import { ARScanScreen } from './screens/ARScanScreen';
import { Explorer3DScreen } from './screens/Explorer3DScreen';
import { GuideScreen } from './screens/GuideScreen';
import { MainMenuScreen } from './screens/MainMenuScreen';
import { QuizScreen } from './screens/QuizScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { SplashScreen } from './screens/SplashScreen';
import { ZapparARScreen } from './screens/ZapparARScreen';
import { audioManager } from './services/audioManager';
import { DEFAULT_SETTINGS, type AppScreen, type AppSettings } from './types';

const STORAGE_KEYS = {
  hasSeenGuide: 'wonderland_has_seen_guide',
  settings: 'wonderland_settings_v1'
};

function loadInitialSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.settings);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      bgmEnabled: parsed.bgmEnabled ?? DEFAULT_SETTINGS.bgmEnabled,
      sfxEnabled: parsed.sfxEnabled ?? DEFAULT_SETTINGS.sfxEnabled,
      autoNarrate: parsed.autoNarrate ?? DEFAULT_SETTINGS.autoNarrate,
      ttsSpeed:
        typeof parsed.ttsSpeed === 'number'
          ? Math.min(1.35, Math.max(0.75, parsed.ttsSpeed))
          : DEFAULT_SETTINGS.ttsSpeed
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function App() {
  const [currentScreen, setCurrentScreen] = useState<AppScreen>('SPLASH');
  const [settings, setSettings] = useState<AppSettings>(loadInitialSettings);
  const [isVoicePlaying, setIsVoicePlaying] = useState(false);
  const [hasSeenGuide, setHasSeenGuide] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.hasSeenGuide) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    preloadMascotImages();
    audioManager.preloadAsync();

    const onVisibilityChange = () => {
      if (document.hidden) {
        audioManager.pauseAll();
        setIsVoicePlaying(false);
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  // Duck BGM whenever voiceover is active or on Splash screen
  useEffect(() => {
    const shouldPlayBgm =
      settings.bgmEnabled && currentScreen !== 'SPLASH';
    const duckedVolume = isVoicePlaying ? 0.1 : 0.35;
    audioManager.setBgmState(shouldPlayBgm, duckedVolume);
  }, [currentScreen, settings.bgmEnabled, isVoicePlaying]);

  const handleUpdateSettings = useCallback((updated: AppSettings) => {
    setSettings(updated);
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(updated));
    } catch {
      // Ignore storage quota issues
    }
  }, []);

  const handleSplashShown = useCallback(() => {
    if (settings.sfxEnabled) {
      audioManager.playSfx('audio/intro_transition.wav', 0.92);
    }
  }, [settings.sfxEnabled]);

  const handleSplashFinished = useCallback(() => {
    setCurrentScreen(hasSeenGuide ? 'MENU' : 'GUIDE');
  }, [hasSeenGuide]);

  const handleAcceptGuide = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.hasSeenGuide, 'true');
    } catch {
      // Ignore
    }
    setHasSeenGuide(true);
    setCurrentScreen('MENU');
  }, []);

  const handleResetGuide = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.hasSeenGuide, 'false');
    } catch {
      // Ignore
    }
    setHasSeenGuide(false);
  }, []);

  if (currentScreen === 'AR_SCAN') {
    return (
      <ARScanScreen
        settings={settings}
        onVoicePlayingChanged={setIsVoicePlaying}
        onOpenExplorer3D={() => setCurrentScreen('EXPLORER_3D')}
        onBackToMenu={() => setCurrentScreen('MENU')}
      />
    );
  }

  if (currentScreen === 'ZAPPAR_SCAN') {
    return (
      <ZapparARScreen
        settings={settings}
        onVoicePlayingChanged={setIsVoicePlaying}
        onOpenExplorer3D={() => setCurrentScreen('EXPLORER_3D')}
        onBackToMenu={() => setCurrentScreen('MENU')}
      />
    );
  }

  if (currentScreen === 'EXPLORER_3D') {
    return (
      <Explorer3DScreen
        settings={settings}
        onVoicePlayingChanged={setIsVoicePlaying}
        onBackToMenu={() => setCurrentScreen('MENU')}
      />
    );
  }

  return (
    <div className="wl-app-shell">
      <div className="wl-mobile-frame">
        {currentScreen === 'SPLASH' && (
          <SplashScreen
            onSplashShown={handleSplashShown}
            onFinished={handleSplashFinished}
          />
        )}
        {currentScreen === 'GUIDE' && (
          <GuideScreen onAccept={handleAcceptGuide} />
        )}
        {currentScreen === 'MENU' && (
          <MainMenuScreen
            onStartScan={() => setCurrentScreen('AR_SCAN')}
            onStartZapparScan={() => setCurrentScreen('ZAPPAR_SCAN')}
            onStartExplorer3D={() => setCurrentScreen('EXPLORER_3D')}
            onStartQuiz={() => setCurrentScreen('QUIZ')}
            onOpenGuide={() => setCurrentScreen('GUIDE')}
            onOpenSettings={() => setCurrentScreen('SETTINGS')}
          />
        )}
        {currentScreen === 'QUIZ' && (
          <QuizScreen onBackToMenu={() => setCurrentScreen('MENU')} />
        )}
        {currentScreen === 'SETTINGS' && (
          <SettingsScreen
            settings={settings}
            onVoicePlayingChanged={setIsVoicePlaying}
            onUpdateSettings={handleUpdateSettings}
            onResetGuide={handleResetGuide}
            onBackToMenu={() => setCurrentScreen('MENU')}
          />
        )}
      </div>
    </div>
  );
}
