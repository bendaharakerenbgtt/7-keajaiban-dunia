export type AppScreen =
  | 'SPLASH'
  | 'GUIDE'
  | 'MENU'
  | 'AR_SCAN'
  | 'ZAPPAR_SCAN'
  | 'EXPLORER_3D'
  | 'QUIZ'
  | 'SETTINGS';

export interface AppSettings {
  bgmEnabled: boolean;
  sfxEnabled: boolean;
  autoNarrate: boolean;
  ttsSpeed: number;
}

export const DEFAULT_SETTINGS: AppSettings = {
  bgmEnabled: true,
  sfxEnabled: true,
  autoNarrate: true,
  ttsSpeed: 1.0
};
