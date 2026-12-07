import { useJulTheme } from '@/animations/christmas/theme';
import { GLYPH_WIDTH, fitFontSize } from '@/animations/lab/shared';
import { springs } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { motion } from 'motion/react';
import type { CSSProperties, ReactNode } from 'react';

export const colors = {
  green: '#0f3b2b',
  red: '#a3201c',
  night: '#14181f',
};

const pseudoRandom = (i: number, salt: number) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

type SnowLayer = {
  tile: number;
  flakes: number;
  size: [number, number];
  opacity: number;
  fall: number;
  sway: number;
  swayDuration: number;
  salt: number;
  asterisk: [number, number];
};

const LAYERS: Record<'back' | 'front', SnowLayer[]> = {
  back: [
    {
      tile: 420,
      flakes: 14,
      size: [2, 4],
      opacity: 0.45,
      fall: 26,
      sway: 14,
      swayDuration: 7,
      salt: 1,
      asterisk: [10, 18],
    },
    {
      tile: 560,
      flakes: 10,
      size: [3, 6],
      opacity: 0.7,
      fall: 18,
      sway: 22,
      swayDuration: 9,
      salt: 2,
      asterisk: [20, 32],
    },
  ],
  front: [
    {
      tile: 900,
      flakes: 6,
      size: [6, 10],
      opacity: 0.9,
      fall: 11,
      sway: 30,
      swayDuration: 6,
      salt: 3,
      asterisk: [46, 70],
    },
  ],
};

const flakeGradients = ({ tile, flakes, size, opacity, salt }: SnowLayer) =>
  Array.from({ length: flakes }, (_, i) => {
    const x = Math.round(pseudoRandom(i, salt) * tile);
    const y = Math.round(pseudoRandom(i, salt + 10) * tile);
    const r = size[0] + pseudoRandom(i, salt + 20) * (size[1] - size[0]);
    return `radial-gradient(circle at ${x}px ${y}px, rgba(255,255,255,${opacity}) 0 ${r.toFixed(1)}px, transparent ${(r + 1.5).toFixed(1)}px)`;
  }).join(',');

const asteriskTile = ({ tile, flakes, asterisk, opacity, salt }: SnowLayer, colors: string[]) => {
  const shapes = Array.from({ length: flakes }, (_, i) => {
    const x = pseudoRandom(i, salt) * tile;
    const y = pseudoRandom(i, salt + 10) * tile;
    const size = asterisk[0] + pseudoRandom(i, salt + 20) * (asterisk[1] - asterisk[0]);
    const rotate = Math.round(pseudoRandom(i, salt + 30) * 60);
    const shape = `<g stroke="${colors[i % colors.length]}" transform="rotate(${rotate}) scale(${(size / 24).toFixed(3)})"><path d="M0-9.5V9.5M-8.2-4.75L8.2 4.75M-8.2 4.75L8.2-4.75"/></g>`;
    return [-tile, 0, tile].flatMap((dx) =>
      [-tile, 0, tile]
        .filter((dy) => {
          const cx = x + dx;
          const cy = y + dy;
          return cx > -size && cx < tile + size && cy > -size && cy < tile + size;
        })
        .map(
          (dy) =>
            `<g transform="translate(${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)})">${shape}</g>`,
        ),
    );
  }).flat();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${tile}" height="${tile}" fill="none" stroke-width="4" stroke-linecap="round" opacity="${opacity}">${shapes.join('')}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};

export function Snow({
  layer = 'back',
  asterisks,
}: {
  layer?: keyof typeof LAYERS;
  asterisks?: string[];
}) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {LAYERS[layer].map((l) => (
        <div
          key={l.salt}
          className="absolute -inset-x-[60px] inset-y-0"
          style={
            {
              '--snow-sway': `${l.sway}px`,
              animation: `snow-sway ${l.swayDuration}s ease-in-out infinite alternate`,
            } as CSSProperties
          }
        >
          <div
            className="absolute inset-x-0 top-0 will-change-transform"
            style={
              {
                '--snow-tile': `${l.tile}px`,
                height: `calc(100% + ${l.tile}px)`,
                backgroundImage: asterisks ? asteriskTile(l, asterisks) : flakeGradients(l),
                backgroundSize: `${l.tile}px ${l.tile}px`,
                animation: `snow-fall ${l.fall}s linear infinite`,
              } as CSSProperties
            }
          />
        </div>
      ))}
    </div>
  );
}

export function snowScene(background: string, { lights = false } = {}) {
  return function SnowScene({ children }: { children: ReactNode }) {
    return (
      <div className="relative h-full w-full overflow-hidden" style={{ background }}>
        <Snow layer="back" />
        <div className="relative h-full w-full">{children}</div>
        <Snow layer="front" />
        {lights && <Lights className="absolute left-0 top-0" />}
      </div>
    );
  };
}

export function Swing({
  children,
  degrees = 1.5,
  duration = 4,
  className,
}: {
  children: ReactNode;
  degrees?: number;
  duration?: number;
  className?: string;
}) {
  return (
    <div
      className={cn('origin-top will-change-transform', className)}
      style={
        {
          '--swing': `${degrees}deg`,
          animation: `swing ${duration}s ease-in-out infinite alternate`,
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}

const BULB_COLORS = ['#ffe500', '#e8412f', '#fdf9f0', '#3fa66b'];
const WIRE_SAG = 70;

const wireY = (t: number) => 24 + Math.sin(t * Math.PI * 2) ** 2 * WIRE_SAG;

export function Lights({
  count = 10,
  className,
  colors = BULB_COLORS,
  wire = '#0a0a0a',
  glow = false,
}: {
  count?: number;
  className?: string;
  colors?: string[];
  wire?: string;
  glow?: boolean;
}) {
  const points = Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    return `${(t * 1080).toFixed(0)},${wireY(t).toFixed(1)}`;
  }).join(' ');

  return (
    <div className={cn('pointer-events-none relative h-[160px] w-[1080px]', className)}>
      <svg viewBox="0 0 1080 160" className="absolute inset-0 h-full w-full" fill="none">
        <polyline points={points} stroke={wire} strokeWidth="4" />
      </svg>
      {Array.from({ length: count }, (_, i) => {
        const t = (i + 0.5) / count;
        return (
          <div
            key={i}
            className="absolute flex w-[28px] flex-col items-center"
            style={{ left: t * 1080 - 14, top: wireY(t) - 4 }}
          >
            <div className="h-[12px] w-[14px] rounded-[2px] bg-[#2a2a2a]" />
            <div
              className="h-[40px] w-[26px] rounded-[50%]"
              style={{
                background: colors[i % colors.length],
                boxShadow: glow ? `0 0 28px 6px ${colors[i % colors.length]}88` : undefined,
                animation: `twinkle ${2.4 + (i % 3) * 0.7}s ease-in-out ${((i * 0.37) % 2).toFixed(2)}s infinite`,
              }}
            />
          </div>
        );
      })}
    </div>
  );
}

const TAG_TILT = [-2, 1.5, -1, 2, -1.5];
export const TAG_STAGGER = 0.45;
const TAG_PADDING_Y = 22;
const TAG_GAP = 20;

export const giftTagsDuration = (count: number) => 0.8 + TAG_STAGGER * Math.max(0, count - 1);

export function giftTagFontSize(
  texts: string[],
  box: { width: number; height: number },
  max = 56,
  glyph = GLYPH_WIDTH.serif,
) {
  return fitFontSize(
    texts,
    { width: box.width - 150, height: box.height },
    {
      max,
      min: 24,
      glyph,
      lineHeight: 1.2,
      gap: TAG_GAP + TAG_PADDING_Y * 2,
    },
  );
}

export function GiftTags({
  texts,
  start,
  fontSize,
  className,
  align = 'start',
}: {
  texts: string[];
  start: number;
  fontSize: number;
  className?: string;
  align?: 'start' | 'center';
}) {
  const t = useJulTheme();
  return (
    <div
      className={cn(
        'flex flex-col',
        align === 'center' ? 'items-center' : 'items-start',
        className,
      )}
      style={{ gap: TAG_GAP }}
    >
      {texts.map((text, i) => (
        <motion.div
          key={i}
          className="relative max-w-full origin-left"
          style={{ marginLeft: align === 'start' ? (i % 2) * 36 : 0 }}
          initial={{ opacity: 0, y: -60, rotate: -16 }}
          animate={{ opacity: 1, y: 0, rotate: TAG_TILT[i % TAG_TILT.length] }}
          transition={{
            ...springs.soft,
            delay: start + i * TAG_STAGGER,
            visualDuration: 0.8,
            bounce: 0.35,
          }}
        >
          <div
            className={cn(
              'relative pl-[92px] pr-[40px] leading-[1.2]',
              t ? 'font-grotesk font-medium' : 'bg-[#fdf9f0] font-serif text-[#1a1a1a]',
            )}
            style={{
              ...(t && { background: t.paper, color: t.paperInk }),
              fontSize,
              paddingTop: TAG_PADDING_Y,
              paddingBottom: TAG_PADDING_Y,
              clipPath:
                'polygon(36px 0, 100% 0, 100% 100%, 36px 100%, 0 calc(100% - 30px), 0 30px)',
            }}
          >
            <div
              className="absolute left-[30px] top-1/2 h-[26px] w-[26px] -translate-y-1/2 rounded-full border-[5px] border-[#c9a36b] bg-[rgba(0,0,0,0.35)]"
              style={t ? { borderColor: t.primary } : undefined}
            />
            <div
              className="absolute inset-y-[10px] right-[10px] w-[3px] border-r-[3px] border-dotted border-[rgba(163,32,28,0.35)]"
              style={t ? { borderColor: t.primary } : undefined}
            />
            {text}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
