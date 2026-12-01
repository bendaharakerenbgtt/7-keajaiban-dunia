export type MouthLevel = 0 | 1 | 2;

class WonderlandAudioManager {
  private envelopes: Record<string, string> = {};
  private envelopesLoaded = false;

  private bgmAudio: HTMLAudioElement | null = null;
  private wantBgmPlaying = false;
  private currentBgmVolume = 0.35;

  private voiceAudio: HTMLAudioElement | null = null;
  private currentVoiceKey: string | null = null;
  private voiceCallback: ((playing: boolean) => void) | null = null;

  private sfxAudio: HTMLAudioElement | null = null;
  private unlocked = false;

  constructor() {
    this.setupAutoplayUnlock();
  }

  private setupAutoplayUnlock() {
    if (typeof window === 'undefined') return;
    const unlock = () => {
      if (this.unlocked) return;
      this.unlocked = true;
      if (this.wantBgmPlaying && this.bgmAudio && this.bgmAudio.paused) {
        this.bgmAudio.volume = this.currentBgmVolume;
        void this.bgmAudio.play().catch(() => {
          this.unlocked = false;
        });
      }
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
  }

  async preloadEnvelopes(): Promise<void> {
    if (this.envelopesLoaded) return;
    this.envelopesLoaded = true;
    try {
      const response = await fetch('./audio/lipsync.json');
      if (response.ok) {
        const data = (await response.json()) as Record<string, string>;
        this.envelopes = data;
      }
    } catch {
      this.envelopes = {};
    }
  }

  preloadAsync(): void {
    void this.preloadEnvelopes();
    this.ensureBgmAudio();
  }

  private ensureBgmAudio(): HTMLAudioElement | null {
    if (typeof Audio === 'undefined') return null;
    if (this.bgmAudio) return this.bgmAudio;

    const audio = new Audio('./audio/bgm_menu.mp3');
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = this.currentBgmVolume;
    this.bgmAudio = audio;
    return audio;
  }

  setBgmState(enabled: boolean, duckedVolume: number): void {
    const clamped = Math.min(1, Math.max(0, duckedVolume));
    this.currentBgmVolume = clamped;
    this.wantBgmPlaying = enabled && clamped > 0.001;

    const bgm = this.ensureBgmAudio();
    if (!bgm) return;

    if (!this.wantBgmPlaying) {
      if (!bgm.paused) {
        bgm.pause();
      }
      return;
    }

    bgm.volume = clamped;
    if (bgm.paused) {
      void bgm.play().catch(() => {
        // Browser blocked autoplay before first gesture; setupAutoplayUnlock will resume it.
      });
    }
  }

  playVoice(
    assetPath: string,
    speed: number,
    onPlayingChanged: (playing: boolean) => void
  ): void {
    this.stopVoice();
    this.voiceCallback = onPlayingChanged;
    this.currentVoiceKey = assetPath;

    if (typeof Audio === 'undefined') {
      onPlayingChanged(false);
      return;
    }

    const safeSpeed = Math.min(1.35, Math.max(0.75, speed));
    const audio = new Audio(`./${assetPath}`);
    audio.playbackRate = safeSpeed;
    this.voiceAudio = audio;

    const finish = () => {
      if (this.voiceAudio !== audio) return;
      this.currentVoiceKey = null;
      const cb = this.voiceCallback;
      this.voiceCallback = null;
      this.voiceAudio = null;
      cb?.(false);
    };

    audio.addEventListener('ended', finish);
    audio.addEventListener('error', finish);

    void audio
      .play()
      .then(() => {
        if (this.voiceAudio === audio) {
          onPlayingChanged(true);
        }
      })
      .catch(() => {
        finish();
      });
  }

  stopVoice(): void {
    const prev = this.voiceAudio;
    const cb = this.voiceCallback;
    this.voiceAudio = null;
    this.currentVoiceKey = null;
    this.voiceCallback = null;

    if (prev) {
      try {
        prev.pause();
        prev.currentTime = 0;
      } catch {
        // Ignore cleanup errors
      }
    }
    cb?.(false);
  }

  getCurrentMouthLevel(): MouthLevel {
    const audio = this.voiceAudio;
    const key = this.currentVoiceKey;
    if (!audio || !key || audio.paused || audio.ended) return 0;

    const env = this.envelopes[key];
    if (!env || env.length === 0) {
      // Subtle fallback oscillation if lipsync.json hasn't loaded yet
      return Math.floor(audio.currentTime * 10) % 2 === 0 ? 1 : 2;
    }

    const ms = Math.floor(audio.currentTime * 1000);
    const idx = Math.min(env.length - 1, Math.max(0, Math.floor(ms / 50)));
    const ch = env[idx];
    if (ch === '2') return 2;
    if (ch === '1') return 1;
    return 0;
  }

  playSfx(assetPath: string, volume = 0.85): void {
    this.stopSfx();
    if (typeof Audio === 'undefined') return;
    const audio = new Audio(`./${assetPath}`);
    audio.volume = Math.min(1, Math.max(0, volume));
    this.sfxAudio = audio;
    audio.addEventListener('ended', () => {
      if (this.sfxAudio === audio) {
        this.sfxAudio = null;
      }
    });
    void audio.play().catch(() => {
      // Autoplay policies may block pre-gesture SFX on splash
    });
  }

  stopSfx(): void {
    if (this.sfxAudio) {
      try {
        this.sfxAudio.pause();
        this.sfxAudio.currentTime = 0;
      } catch {
        // Ignore
      }
      this.sfxAudio = null;
    }
  }

  pauseAll(): void {
    if (this.bgmAudio && !this.bgmAudio.paused) {
      this.bgmAudio.pause();
    }
    this.stopVoice();
  }
}

export const audioManager = new WonderlandAudioManager();
