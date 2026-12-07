import { GLYPH_WIDTH } from '@/animations/lab/shared';
import { createContext, useContext, type CSSProperties } from 'react';

export const palette = {
  beige: '#F6F5EF',
  gul: '#FFE44E',
  postIt: '#FFFFB4',
  suomisvej: '#BBAC76',
  soerne: '#4D2E38',
  desertSand: '#2D472D',
  pinkFloyd: '#F2CEE6',
  dirtyDieter: '#FA5A0A',
  neonYellow: '#FFFF00',
  neonPink: '#FF00AA',
  neonGreen: '#00FF00',
  grey: '#E4E2D8',
  black: '#000000',
  white: '#FFFFFF',
};

export type AvatarStyle = 'fade' | 'sun' | 'babysun';

export type SnowStyle = 'flakes' | 'asterisks' | false;

type Wrap = { paper: string; ribbon: string };

export type JulTheme = {
  id: string;
  group: string;
  label: string;
  background: string;
  ink: string;
  accent: string;
  paper: string;
  paperInk: string;
  primary: string;
  primaryDark: string;
  primaryInk: string;
  tag: { background: string; color: string };
  bulbs: string[];
  wire: string;
  stars: string[];
  dust: string[];
  gifts: Wrap[];
  wrap: Wrap;
  avatar: AvatarStyle;
  sun: { core: string; rays: string[] };
  snow: SnowStyle;
  scriptScale?: number;
  bodyScale?: number;
};

const soerne: JulTheme = {
  id: 'soerne',
  group: 'Jul · Søerne',
  label: 'Søerne',
  background: palette.soerne,
  ink: palette.beige,
  accent: palette.gul,
  paper: palette.beige,
  paperInk: palette.soerne,
  primary: palette.pinkFloyd,
  primaryDark: '#c99bb7',
  primaryInk: palette.soerne,
  tag: { background: palette.pinkFloyd, color: palette.soerne },
  bulbs: [palette.pinkFloyd, palette.neonPink, palette.pinkFloyd, palette.beige],
  wire: 'rgba(246,245,239,0.35)',
  stars: [palette.beige, palette.pinkFloyd, palette.gul],
  dust: [palette.pinkFloyd, palette.beige, palette.gul],
  gifts: [
    { paper: palette.pinkFloyd, ribbon: palette.soerne },
    { paper: palette.beige, ribbon: palette.neonPink },
    { paper: palette.gul, ribbon: palette.soerne },
    { paper: palette.dirtyDieter, ribbon: palette.pinkFloyd },
  ],
  wrap: { paper: palette.pinkFloyd, ribbon: palette.gul },
  avatar: 'fade',
  sun: { core: palette.gul, rays: [palette.gul, palette.pinkFloyd] },
  snow: 'flakes',
};

const nat: JulTheme = {
  id: 'nat',
  group: 'Jul · Nat',
  label: 'Nat',
  background: '#0d1526',
  ink: palette.beige,
  accent: palette.gul,
  paper: palette.beige,
  paperInk: palette.black,
  primary: palette.gul,
  primaryDark: '#c9ad1f',
  primaryInk: palette.black,
  tag: { background: palette.gul, color: palette.black },
  bulbs: [palette.gul, palette.beige, palette.dirtyDieter, palette.postIt],
  wire: 'rgba(246,245,239,0.3)',
  stars: [palette.gul, palette.beige, palette.postIt],
  dust: [palette.gul, palette.postIt, palette.beige],
  gifts: [
    { paper: palette.gul, ribbon: palette.black },
    { paper: palette.beige, ribbon: palette.dirtyDieter },
    { paper: palette.dirtyDieter, ribbon: palette.gul },
    { paper: palette.suomisvej, ribbon: palette.beige },
  ],
  wrap: { paper: palette.gul, ribbon: palette.dirtyDieter },
  avatar: 'sun',
  sun: { core: palette.gul, rays: [palette.gul, palette.postIt, palette.dirtyDieter] },
  snow: false,
};

const gul: JulTheme = {
  id: 'gul',
  group: 'Jul · Gul',
  label: 'Gul',
  background: palette.gul,
  ink: palette.black,
  accent: palette.neonPink,
  paper: palette.beige,
  paperInk: palette.black,
  primary: palette.neonPink,
  primaryDark: '#b30077',
  primaryInk: palette.white,
  tag: { background: palette.black, color: palette.gul },
  bulbs: [palette.neonPink, palette.neonGreen, palette.white, palette.dirtyDieter],
  wire: palette.black,
  stars: [palette.black, palette.neonPink, palette.white],
  dust: [palette.neonPink, palette.white, palette.dirtyDieter],
  gifts: [
    { paper: palette.neonPink, ribbon: palette.white },
    { paper: palette.black, ribbon: palette.gul },
    { paper: palette.white, ribbon: palette.neonPink },
    { paper: palette.dirtyDieter, ribbon: palette.black },
  ],
  wrap: { paper: palette.black, ribbon: palette.neonPink },
  avatar: 'sun',
  sun: { core: palette.postIt, rays: [palette.neonPink, palette.dirtyDieter, palette.white] },
  snow: false,
};

const sort: JulTheme = {
  ...nat,
  id: 'sort',
  group: 'Jul · Valgt',
  label: 'Sort · Valgt',
  background: palette.black,
  bulbs: [palette.gul, palette.pinkFloyd, palette.beige, palette.dirtyDieter],
  stars: [palette.beige, palette.gul, palette.pinkFloyd],
  dust: [palette.gul, palette.pinkFloyd, palette.beige],
  avatar: 'babysun',
  snow: 'asterisks',
  scriptScale: 2,
};

export const JUL_THEMES = [soerne, nat, gul];

export const JUL_PICKS = {
  sort,
  gul: {
    ...gul,
    id: 'gul-valgt',
    group: 'Jul · Valgt',
    label: 'Gul · Valgt',
    scriptScale: 2.3,
    bodyScale: 0.72,
  },
  nat: {
    ...nat,
    id: 'nat-valgt',
    group: 'Jul · Valgt',
    label: 'Nat · Valgt',
    snow: 'asterisks',
    scriptScale: 2,
  },
  soerne: {
    ...soerne,
    id: 'soerne-valgt',
    group: 'Jul · Valgt',
    label: 'Søerne · Valgt',
    snow: 'asterisks',
    stars: [palette.beige, palette.beige, palette.pinkFloyd],
    scriptScale: 2,
  },
} satisfies Record<string, JulTheme>;

const JulThemeContext = createContext<JulTheme | null>(null);

export const JulThemeProvider = JulThemeContext.Provider;

export const useJulTheme = () => useContext(JulThemeContext);

export const FONT = {
  name: 'font-script font-normal',
  body: 'font-grotesk',
  label: 'font-grotesk font-bold tracking-[0.06em]',
};

export const SCRIPT_SCALE = 1.6;

export const bodyGlyph = (t: JulTheme | null) => (t ? GLYPH_WIDTH.grotesk : GLYPH_WIDTH.serif);

export const scriptScale = (t: JulTheme) => t.scriptScale ?? SCRIPT_SCALE;

export const bodyMax = (max: number, t: JulTheme | null) =>
  t ? Math.round(max * (t.bodyScale ?? 1)) : max;

export const votesBox = (box: { width: number; height: number }, t: JulTheme | null) =>
  t ? { ...box, height: box.height - 50 - 72 * (scriptScale(t) - SCRIPT_SCALE) } : box;

export const tagStyle = (t: JulTheme | null): CSSProperties | undefined =>
  t ? { background: t.tag.background, color: t.tag.color } : undefined;
