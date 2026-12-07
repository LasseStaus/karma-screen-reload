import { Lights, Snow } from '@/animations/christmas/shared';
import { JulThemeProvider, type JulTheme } from '@/animations/christmas/theme';
import type { KarmaAnimation, SlideProps } from '@/animations/types';
import type { CSSProperties, ReactNode } from 'react';

const pseudoRandom = (i: number, salt: number) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

export function Asterisk({
  color,
  size,
  className,
  style,
}: {
  color: string;
  size?: number;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <svg
      viewBox="-12 -12 24 24"
      width={size}
      height={size}
      className={className}
      style={style}
      fill="none"
    >
      <g stroke={color} strokeWidth="4" strokeLinecap="round">
        {[0, 60, 120].map((r) => (
          <line key={r} x1="0" y1="-9.5" x2="0" y2="9.5" transform={`rotate(${r})`} />
        ))}
      </g>
    </svg>
  );
}

const STARS = Array.from({ length: 30 }, (_, i) => {
  const big = i % 7 === 0;
  return {
    x: pseudoRandom(i, 31) * 1080,
    y: pseudoRandom(i, 32) * 1920,
    size: big ? 70 + pseudoRandom(i, 33) * 50 : 18 + pseudoRandom(i, 34) * 34,
    opacity: big ? 0.2 : 0.6 + pseudoRandom(i, 35) * 0.4,
    twinkle: 2.4 + pseudoRandom(i, 36) * 2.6,
    delay: pseudoRandom(i, 37) * 3,
    spin: (30 + pseudoRandom(i, 38) * 50) * (i % 2 ? 1 : -1),
  };
});

export function Asterisks({ colors }: { colors: string[] }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {STARS.map((s, i) => (
        <div
          key={i}
          className="absolute"
          style={{ left: s.x - s.size / 2, top: s.y - s.size / 2, opacity: s.opacity }}
        >
          <div
            style={{
              animation: `twinkle ${s.twinkle.toFixed(2)}s ease-in-out ${s.delay.toFixed(2)}s infinite`,
            }}
          >
            <Asterisk
              color={colors[i % colors.length]}
              size={s.size}
              style={{
                animation: `jul-spin ${Math.abs(s.spin).toFixed(0)}s linear infinite ${s.spin < 0 ? 'reverse' : 'normal'}`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

const RAYS = 18;

function SunRays({ colors }: { colors: string[] }) {
  return (
    <svg viewBox="-100 -100 200 200" className="h-full w-full">
      {Array.from({ length: RAYS }, (_, i) => {
        const long = i % 2 === 0;
        const outer = long ? 98 : 78;
        const spread = long ? 5.5 : 4;
        return (
          <path
            key={i}
            d={`M ${-spread} -34 L 0 ${-outer} L ${spread} -34 Z`}
            fill={colors[i % colors.length]}
            strokeLinejoin="round"
            stroke={colors[i % colors.length]}
            strokeWidth="3"
            transform={`rotate(${(i / RAYS) * 360})`}
          />
        );
      })}
    </svg>
  );
}

const fadeMask = (solid: number) => {
  const mask = `radial-gradient(closest-side, #000 ${solid}%, transparent 100%)`;
  return { maskImage: mask, WebkitMaskImage: mask };
};

export function JulAvatar({ src, alt, theme }: { src: string; alt: string; theme: JulTheme }) {
  const photo = (
    <div
      role="img"
      aria-label={alt}
      className="absolute inset-0 bg-cover bg-center"
      style={{ backgroundImage: `url(${src})`, ...fadeMask(theme.avatar === 'sun' ? 66 : 58) }}
    />
  );

  if (theme.avatar === 'babysun')
    return (
      <div className="relative h-full w-full">
        <div
          className="absolute -inset-[22%]"
          style={{ animation: 'jul-spin 48s linear infinite' }}
        >
          <SunRays colors={theme.sun.rays} />
        </div>
        <div
          className="absolute -inset-[6%] rounded-full"
          style={{
            background: `radial-gradient(closest-side, ${theme.sun.core} 0 80%, transparent 100%)`,
            animation: 'jul-pulse 3.4s ease-in-out infinite',
          }}
        />
        <div
          role="img"
          aria-label={alt}
          className="absolute inset-0 rounded-full bg-cover bg-center"
          style={{ backgroundImage: `url(${src})` }}
        />
      </div>
    );

  if (theme.avatar === 'fade')
    return (
      <div className="relative h-full w-full">
        <div className="absolute -inset-[14%]">{photo}</div>
      </div>
    );

  return (
    <div className="relative h-full w-full">
      <div className="absolute -inset-[20%]" style={{ animation: 'jul-spin 48s linear infinite' }}>
        <SunRays colors={theme.sun.rays} />
      </div>
      <div
        className="absolute -inset-[8%] rounded-full"
        style={{
          background: `radial-gradient(closest-side, ${theme.sun.core} 0 62%, ${theme.sun.core}88 78%, transparent 100%)`,
          animation: 'jul-pulse 3.4s ease-in-out infinite',
        }}
      />
      <div className="absolute inset-[6%]">{photo}</div>
    </div>
  );
}

export function julScene(theme: JulTheme, { lights = false } = {}) {
  const snowColors = theme.snow === 'asterisks' ? theme.stars : undefined;
  return function JulScene({ children }: { children: ReactNode }) {
    return (
      <div
        className="relative h-full w-full overflow-hidden"
        style={{ background: theme.background, color: theme.ink }}
      >
        {theme.snow !== 'asterisks' && <Asterisks colors={theme.stars} />}
        {theme.snow && <Snow layer="back" asterisks={snowColors} />}
        <div className="relative h-full w-full">{children}</div>
        {theme.snow && <Snow layer="front" asterisks={snowColors} />}
        {lights && (
          <Lights className="absolute left-0 top-0" colors={theme.bulbs} wire={theme.wire} glow />
        )}
      </div>
    );
  };
}

export function themed(
  animation: KarmaAnimation,
  theme: JulTheme,
  options: { lights?: boolean } = {},
): KarmaAnimation {
  const Card = animation.Component;
  function ThemedCard(props: SlideProps) {
    return (
      <JulThemeProvider value={theme}>
        <Card {...props} />
      </JulThemeProvider>
    );
  }
  return {
    ...animation,
    id: `${animation.id}-${theme.id}`,
    name: `${animation.name} · ${theme.label}`,
    group: theme.group,
    Component: ThemedCard,
    Scene: julScene(theme, options),
  };
}
