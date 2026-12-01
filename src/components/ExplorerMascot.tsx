import { useEffect, useState } from 'react';
import type { MascotType } from '../data/wonders';
import type { MouthLevel } from '../services/audioManager';

interface ExplorerMascotProps {
  type: MascotType;
  isTalking?: boolean;
  mouthLevel?: MouthLevel;
  className?: string;
  style?: React.CSSProperties;
  alt?: string;
  cropTop?: boolean;
}

const PREFIX_MAP: Record<MascotType, string> = {
  PETA: 'maskot_peta',
  PETUALANG: 'maskot_petualang',
  TEROPONG: 'maskot_teropong'
};

const BLINK_INTERVAL_MAP: Record<MascotType, number> = {
  PETA: 3100,
  PETUALANG: 3700,
  TEROPONG: 4300
};

let preloaded = false;

export function preloadMascotImages(): void {
  if (preloaded || typeof Image === 'undefined') return;
  preloaded = true;
  const types: MascotType[] = ['PETA', 'PETUALANG', 'TEROPONG'];
  const frames = ['idle', 'blink', 'talk1', 'talk2'];
  for (const t of types) {
    const prefix = PREFIX_MAP[t];
    for (const f of frames) {
      const img = new Image();
      img.src = `./images/${prefix}_${f}.png`;
    }
  }
}

export function ExplorerMascot({
  type,
  isTalking = false,
  mouthLevel = 0,
  className = '',
  style,
  alt = 'Maskot Penjelajah',
  cropTop = false
}: ExplorerMascotProps) {
  const [blinkFrame, setBlinkFrame] = useState(false);

  useEffect(() => {
    preloadMascotImages();
  }, []);

  useEffect(() => {
    if (isTalking) {
      setBlinkFrame(false);
      return;
    }

    let timeoutId: number | undefined;
    let blinkTimeoutId: number | undefined;
    let active = true;
    const interval = BLINK_INTERVAL_MAP[type];

    const schedule = () => {
      timeoutId = window.setTimeout(() => {
        if (!active) return;
        setBlinkFrame(true);
        blinkTimeoutId = window.setTimeout(() => {
          if (!active) return;
          setBlinkFrame(false);
          schedule();
        }, 150);
      }, interval);
    };

    schedule();

    return () => {
      active = false;
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
      if (blinkTimeoutId !== undefined) window.clearTimeout(blinkTimeoutId);
    };
  }, [type, isTalking]);

  const prefix = PREFIX_MAP[type];
  const idleSrc = `./images/${prefix}_idle.png`;

  let overlaySrc: string | null = null;
  if (isTalking) {
    if (mouthLevel === 1) overlaySrc = `./images/${prefix}_talk1.png`;
    else if (mouthLevel === 2) overlaySrc = `./images/${prefix}_talk2.png`;
  } else if (blinkFrame) {
    overlaySrc = `./images/${prefix}_blink.png`;
  }

  const activeSpeechMotion = isTalking && mouthLevel > 0;
  const animClass = activeSpeechMotion
    ? 'is-talking'
    : !isTalking
      ? 'is-breathing'
      : '';

  const imgStyle: React.CSSProperties = cropTop
    ? { objectFit: 'cover', objectPosition: '50% 0%' }
    : { objectFit: 'contain' };

  return (
    <div
      className={`wl-mascot-wrap ${animClass} ${className}`.trim()}
      style={style}
    >
      <img
        src={idleSrc}
        alt={alt}
        className="wl-mascot-img"
        style={imgStyle}
        draggable={false}
      />
      {overlaySrc && (
        <img
          src={overlaySrc}
          alt=""
          aria-hidden="true"
          className="wl-mascot-img is-overlay"
          style={imgStyle}
          draggable={false}
        />
      )}
    </div>
  );
}
