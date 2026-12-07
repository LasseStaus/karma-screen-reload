import { colors, snowScene } from '@/animations/christmas/shared';
import { Squirrel } from '@/animations/christmas/Squirrel';
import {
  bodyGlyph,
  bodyMax,
  FONT,
  scriptScale,
  tagStyle,
  useJulTheme,
  votesBox,
} from '@/animations/christmas/theme';
import { Asterisk, JulAvatar } from '@/animations/christmas/themed';
import { fallOut, fitFontSize, revealDuration, RevealText } from '@/animations/lab/shared';
import { Tag } from '@/animations/shared/Tag';
import { defineAnimation, type SlideProps } from '@/animations/types';
import { easings, springs, timeline } from '@/lib/motion';
import { cn } from '@/lib/utils';
import type { KarmaNominee } from '@/types';
import { motion } from 'motion/react';

const PER_WORD = 0.08;
const TEXT_EXIT = 0.5;
const APEX = { x: 540, y: 1110 };
const TIERS = [
  { top: 1110, bottom: 1350, half: 180, color: '#2f7d4a' },
  { top: 1250, bottom: 1570, half: 300, color: '#246a3e' },
  { top: 1450, bottom: 1800, half: 430, color: '#1b5a34' },
];
const GROUND = 1718;
const SQUIRREL = 150;
const STAR = { size: 130, cx: APEX.x, cy: APEX.y - 30 };
const PHOTO = { size: 440, cx: 540, cy: 870 };
const CLIMB_TOP = { x: 370, y: 985 };
const BULB_COLORS = ['#ffe500', '#e8412f', '#fdf9f0', '#5bc0eb'];
const STAR_PATH =
  'M12 1 L14.9 8.6 L23 9 L16.7 14 L18.9 22 L12 17.5 L5.1 22 L7.3 14 L1 9 L9.1 8.6 Z';
const VOTES_BOX = { width: 936, height: 330 };
const GIFT_FLOOR = 1885;
const GIFTS = [
  { x: 300, w: 150, h: 120, paper: '#c62a22', ribbon: '#e8b93c' },
  { x: 430, w: 110, h: 170, paper: '#fdf9f0', ribbon: '#c62a22' },
  { x: 570, w: 170, h: 100, paper: '#e8b93c', ribbon: '#1f6b45' },
  { x: 720, w: 120, h: 140, paper: '#2f7d4a', ribbon: '#fdf9f0' },
];

type Point = { x: number; y: number };
type Key = Point & { t: number; r?: number };

const pseudoRandom = (i: number, salt: number) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const at = (x: number, y: number, extra = '') => `translate(${x}px, ${y}px) ${extra}`;

const hopPath = (
  start: number,
  duration: number,
  from: Point,
  to: Point,
  hops: number,
  lift: number,
  r = 0,
): Key[] =>
  Array.from({ length: hops * 2 }, (_, i) => {
    const f = (i + 1) / (hops * 2);
    return {
      t: start + f * duration,
      x: from.x + (to.x - from.x) * f,
      y: from.y + (to.y - from.y) * f - (i % 2 === 0 ? lift : 0),
      r,
    };
  });

const keyframes = (keys: Key[]) => {
  const first = keys[0].t;
  const span = keys[keys.length - 1].t - first;
  return {
    animate: { transform: keys.map((k) => at(k.x, k.y, `rotate(${k.r ?? 0}deg)`)) },
    transition: {
      delay: first,
      duration: span,
      times: keys.map((k) => (k.t - first) / span),
      ease: 'easeInOut' as const,
    },
  };
};

const garland = (y: number, half: number, count: number) =>
  Array.from({ length: count }, (_, i) => {
    const t = (i + 0.5) / count;
    return { x: APEX.x - half + t * half * 2, y: y - 24 + t * 48 + Math.sin(t * Math.PI) * 26 };
  });

const bulbs = [...garland(1300, 120, 4), ...garland(1515, 235, 7), ...garland(1745, 365, 10)];

const ornaments = Array.from({ length: 8 }, (_, i) => {
  const tier = TIERS[1 + (i % 2)];
  const side = i % 4 < 2 ? -1 : 1;
  return {
    x: APEX.x + side * tier.half * (0.45 + pseudoRandom(i, 1) * 0.35),
    y: tier.bottom - 34 - pseudoRandom(i, 2) * 50,
    color: i % 3 === 0 ? '#c62a22' : i % 3 === 1 ? '#e8b93c' : '#fdf9f0',
  };
});

const sparks = Array.from({ length: 16 }, (_, i) => {
  const angle = (i / 16) * Math.PI * 2;
  const distance = 130 + pseudoRandom(i, 3) * 110;
  return { x: Math.cos(angle) * distance, y: Math.sin(angle) * distance };
});

const tierPath = ({ top, bottom, half }: (typeof TIERS)[number]) => {
  const right = APEX.x + half;
  const scallops = Array.from({ length: 6 }, (_, i) => {
    const x2 = right - ((i + 1) / 6) * half * 2;
    return `Q ${x2 + half / 6} ${bottom + 22} ${x2} ${bottom}`;
  }).join(' ');
  const mid = (top + bottom) / 2;
  return `M ${APEX.x} ${top} Q ${APEX.x + half * 0.35} ${mid} ${right} ${bottom} ${scallops} Q ${APEX.x - half * 0.35} ${mid} ${APEX.x} ${top} Z`;
};

const juletraeTimeline = (nominee: KarmaNominee) =>
  timeline({
    tree: { duration: 0.9 },
    lights: { at: '-0.2', duration: 0.6 },
    walk: { at: '-0.2', duration: 1.6 },
    climb: { duration: 1.3 },
    place: { duration: 0.5 },
    morph: { duration: 0.9 },
    tag: { at: '-0.2', duration: 0.5 },
    name: { at: '-0.2', duration: 0.5 },
    votes: { at: '-0.1', duration: revealDuration(nominee.votes, PER_WORD) },
  });

type Keys = keyof ReturnType<typeof juletraeTimeline>['steps'];

function Star({ className }: { className?: string }) {
  const t = useJulTheme();
  if (t) return <Asterisk color={t.accent} className={className} />;
  return (
    <svg viewBox="0 0 24 24" className={className}>
      <path d={STAR_PATH} fill="#ffe500" stroke="#e8b93c" strokeWidth="0.8" />
    </svg>
  );
}

function JuletraeCard({ nominee, timeline: tl }: SlideProps<Keys>) {
  const t = useJulTheme();
  const fontSize = fitFontSize(nominee.votes, votesBox(VOTES_BOX, t), {
    max: bodyMax(72, t),
    min: 28,
    glyph: bodyGlyph(t),
    gap: 20,
  });
  const { tree, lights, walk, climb, place, morph } = tl.steps;
  const ground = { x: 70, y: GROUND };

  const carrier = keyframes([
    { t: walk.start, x: -220, y: GROUND },
    ...hopPath(walk.start, walk.duration, { x: -220, y: GROUND }, ground, 6, 16),
    { t: climb.start + 0.15, ...ground, r: -35 },
    ...hopPath(climb.start + 0.15, climb.duration - 0.15, ground, CLIMB_TOP, 5, 12, -35),
    { t: place.start + 0.1, ...CLIMB_TOP },
    { t: place.end, ...CLIMB_TOP },
    { t: place.end + 0.3, x: 250, y: 880, r: -12 },
    { t: place.end + 0.8, x: 60, y: GROUND },
  ]);

  const helper = keyframes([
    { t: walk.start + 0.2, x: 1280, y: GROUND },
    ...hopPath(
      walk.start + 0.2,
      walk.duration,
      { x: 1280, y: GROUND },
      { x: 880, y: GROUND },
      6,
      16,
    ),
    { t: morph.start + 0.3, x: 880, y: GROUND },
    { t: morph.start + 0.55, x: 880, y: GROUND - 70 },
    { t: morph.start + 0.8, x: 880, y: GROUND },
    { t: morph.start + 1.05, x: 880, y: GROUND - 50 },
    { t: morph.start + 1.3, x: 880, y: GROUND },
  ]);

  const textExit = { opacity: 0, y: -24, transition: { duration: TEXT_EXIT, ease: easings.inOut } };
  const sceneExit = {
    opacity: 0,
    y: 80,
    transition: { delay: TEXT_EXIT * 0.6, duration: 0.8, ease: easings.inOut },
  };

  return (
    <div className={cn('relative h-full', !t && 'text-reload-secondary')}>
      <motion.div className="absolute inset-0" exit={sceneExit}>
        <div className="absolute left-[500px] top-[1790px] h-[70px] w-[80px] bg-[#6e4630]" />
        {TIERS.map((tier, i) => (
          <motion.svg
            key={i}
            viewBox="0 0 1080 1920"
            className="absolute left-0 top-0 h-[1920px] w-[1080px]"
            style={{ transformOrigin: `540px ${tier.bottom}px` }}
            initial={{ opacity: 0, scale: 0.2 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              ...springs.soft,
              delay: tree.start + (TIERS.length - 1 - i) * 0.18,
              visualDuration: 0.6,
            }}
          >
            <path d={tierPath(tier)} fill={tier.color} />
            <path
              d={`M ${APEX.x - tier.half * 0.9} ${tier.bottom - 6} Q ${APEX.x} ${tier.bottom + 16} ${APEX.x + tier.half * 0.9} ${tier.bottom - 6}`}
              stroke="#fdf9f0"
              strokeOpacity="0.55"
              strokeWidth="9"
              strokeLinecap="round"
            />
          </motion.svg>
        ))}

        {GIFTS.map((g, i) => ({ ...g, ...t?.gifts[i] })).map((g, i) => (
          <motion.div
            key={`g${i}`}
            className="absolute origin-bottom"
            style={{
              left: g.x,
              top: GIFT_FLOOR - g.h,
              width: g.w,
              height: g.h,
              background: g.paper,
            }}
            initial={{ opacity: 0, y: -60, scale: 0.6 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              ...springs.soft,
              delay: lights.start + 0.1 + i * 0.1,
              visualDuration: 0.5,
            }}
          >
            <div
              className="absolute inset-y-0 left-1/2 w-[18px] -translate-x-1/2"
              style={{ background: g.ribbon }}
            />
            <div
              className="absolute inset-x-0 top-[26px] h-[18px]"
              style={{ background: g.ribbon }}
            />
            <div
              className="absolute -top-[22px] left-1/2 h-[30px] w-[24px] -translate-x-[110%] -rotate-[30deg] rounded-[50%] border-[7px]"
              style={{ borderColor: g.ribbon }}
            />
            <div
              className="absolute -top-[22px] left-1/2 h-[30px] w-[24px] translate-x-[10%] rotate-[30deg] rounded-[50%] border-[7px]"
              style={{ borderColor: g.ribbon }}
            />
          </motion.div>
        ))}

        {ornaments.map((o, i) => (
          <motion.div
            key={`o${i}`}
            className="absolute left-0 top-0 h-[40px] w-[40px] rounded-full"
            style={{ background: t ? t.dust[i % t.dust.length] : o.color }}
            initial={{ opacity: 0, transform: at(o.x - 20, o.y - 20, 'scale(0)') }}
            animate={{ opacity: 1, transform: at(o.x - 20, o.y - 20, 'scale(1)') }}
            transition={{ delay: lights.start + i * 0.05, duration: 0.4, ease: easings.out }}
          />
        ))}

        {bulbs.map((b, i) => (
          <motion.div
            key={`b${i}`}
            className="absolute left-0 top-0"
            style={{ transform: at(b.x - 10, b.y - 10) }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{
              delay: lights.start + (i / bulbs.length) * lights.duration,
              duration: 0.2,
            }}
          >
            <div
              className="h-[20px] w-[20px] rounded-full"
              style={{
                background: (t?.bulbs ?? BULB_COLORS)[i % BULB_COLORS.length],
                boxShadow: t ? `0 0 18px 4px ${t.bulbs[i % t.bulbs.length]}88` : undefined,
                animation: `twinkle ${2.2 + (i % 3) * 0.6}s ease-in-out ${((i * 0.37) % 2).toFixed(2)}s infinite`,
              }}
            />
          </motion.div>
        ))}

        <motion.div
          className="absolute left-0 top-0"
          style={{ width: STAR.size, height: STAR.size }}
          initial={{
            opacity: 0,
            transform: at(STAR.cx - STAR.size / 2, STAR.cy - STAR.size / 2, 'scale(0)'),
          }}
          animate={{
            opacity: [0, 1, 1, 0],
            transform: [
              at(STAR.cx - STAR.size / 2, STAR.cy - STAR.size / 2, 'scale(0.6) rotate(0deg)'),
              at(STAR.cx - STAR.size / 2, STAR.cy - STAR.size / 2, 'scale(1) rotate(0deg)'),
              at(STAR.cx - STAR.size / 2, STAR.cy - STAR.size / 2, 'scale(1.15) rotate(0deg)'),
              at(PHOTO.cx - STAR.size / 2, PHOTO.cy - STAR.size / 2, 'scale(3) rotate(180deg)'),
            ],
          }}
          transition={{
            delay: place.start,
            duration: morph.end - place.start,
            times: [0, 0.15, (place.end - place.start) / (morph.end - place.start), 1],
            ease: 'easeInOut',
          }}
        >
          <Star className="h-full w-full" />
        </motion.div>

        {sparks.map((s, i) => (
          <motion.div
            key={`s${i}`}
            className="absolute left-0 top-0 h-[22px] w-[22px] rounded-full"
            style={{
              background: `radial-gradient(circle, ${t?.accent ?? '#ffe500'} 0 35%, transparent 70%)`,
            }}
            initial={{ opacity: 0, transform: at(PHOTO.cx - 11, PHOTO.cy - 11, 'scale(0.4)') }}
            animate={{
              opacity: [0, 1, 0],
              transform: [
                at(STAR.cx - 11, STAR.cy - 11, 'scale(0.4)'),
                at(PHOTO.cx - 11 + s.x * 1.2, PHOTO.cy - 11 + s.y * 1.2, 'scale(1.3)'),
                at(PHOTO.cx - 11 + s.x * 1.8, PHOTO.cy - 11 + s.y * 1.8 + 40, 'scale(0)'),
              ],
            }}
            transition={{ delay: morph.start, duration: 1.3, ease: 'easeOut' }}
          />
        ))}

        <motion.div
          className="absolute left-0 top-0"
          style={{ width: SQUIRREL }}
          initial={{ transform: at(1280, GROUND) }}
          {...helper}
        >
          <Squirrel className="w-full -scale-x-100" scarf />
        </motion.div>
      </motion.div>

      <motion.div
        className={cn(
          'absolute',
          !t && 'overflow-hidden rounded-full border-[16px] border-[#e8b93c]',
        )}
        style={{
          left: PHOTO.cx - PHOTO.size / 2,
          top: PHOTO.cy - PHOTO.size / 2,
          width: PHOTO.size,
          height: PHOTO.size,
        }}
        initial={{
          opacity: 0,
          x: STAR.cx - PHOTO.cx,
          y: STAR.cy - PHOTO.cy,
          scale: 0.15,
          rotate: -90,
        }}
        animate={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }}
        exit={fallOut({ delay: TEXT_EXIT * 0.6, rotate: -3 })}
        transition={tl.transition('morph', springs.soft)}
      >
        {t ? (
          <JulAvatar src={nominee.avatar_url} alt={nominee.full_name} theme={t} />
        ) : (
          <div
            role="img"
            aria-label={nominee.full_name}
            className="h-full w-full bg-cover bg-center"
            style={{ backgroundImage: `url(${nominee.avatar_url})` }}
          />
        )}
      </motion.div>

      <motion.div
        className="absolute left-0 top-0"
        style={{ width: SQUIRREL }}
        initial={{ transform: at(-220, GROUND) }}
        exit={sceneExit}
        {...carrier}
      >
        <motion.div
          className="absolute left-[40px] top-[-70px] h-[90px] w-[90px]"
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ delay: place.start, duration: 0.1 }}
        >
          <Star className="h-full w-full" />
        </motion.div>
        <Squirrel className="w-full" hat />
      </motion.div>

      <motion.div
        className="absolute inset-x-[72px] top-[90px] flex h-[520px] flex-col"
        exit={textExit}
      >
        <Tag
          delay={tl.steps.tag.start}
          duration={tl.steps.tag.duration}
          tone={t ? undefined : 'green'}
          style={tagStyle(t)}
          className={cn(
            'self-start rounded-[12px] px-[24px] py-[10px] text-[28px] uppercase',
            t ? FONT.label : 'font-mono',
          )}
        >
          {nominee.title} · uge {nominee.week}
        </Tag>
        <motion.h1
          className={cn('mt-[18px] leading-[1.05]', t ? FONT.name : 'font-serif font-semibold')}
          style={{ fontSize: t ? 68 * scriptScale(t) : 68 }}
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={tl.transition('name')}
        >
          {nominee.full_name}
        </motion.h1>
        <div className="flex flex-1 items-center">
          <RevealText
            texts={nominee.votes}
            start={tl.steps.votes.start}
            perWord={PER_WORD}
            className={cn('space-y-[20px] leading-[1.2]', t ? FONT.body : 'font-serif')}
            style={{ fontSize }}
          />
        </div>
      </motion.div>
    </div>
  );
}

export const juletrae = defineAnimation({
  id: 'jul-juletrae',
  name: 'Juletræ',
  group: 'Jul',
  timeline: juletraeTimeline,
  Component: JuletraeCard,
  Scene: snowScene(colors.night),
});
