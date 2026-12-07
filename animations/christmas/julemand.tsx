import { colors, snowScene } from '@/animations/christmas/shared';
import { Sleigh } from '@/animations/christmas/Sleigh';
import {
  bodyGlyph,
  FONT,
  scriptScale,
  tagStyle,
  useJulTheme,
  votesBox,
} from '@/animations/christmas/theme';
import { Asterisk, JulAvatar } from '@/animations/christmas/themed';
import {
  FALL_DURATION,
  fallOut,
  fitFontSize,
  revealDuration,
  RevealText,
} from '@/animations/lab/shared';
import { Tag } from '@/animations/shared/Tag';
import { defineAnimation, type SlideProps } from '@/animations/types';
import { easings, springs, timeline } from '@/lib/motion';
import { cn } from '@/lib/utils';
import type { KarmaNominee } from '@/types';
import { motion } from 'motion/react';

const PER_WORD = 0.08;
const TEXT_EXIT = 0.5;
const PHOTO = { size: 700, cx: 540, cy: 760 };
const SLEIGH = { width: 540, x: 270, startY: 1960, hoverY: 1130, exitX: -900, exitY: 760 };
const SACK = { x: 390, y: 95 };
const RUNNER = { x: 300, y: 290 };
const DUST_COLORS = ['#ffe500', '#fdf9f0', '#ffd27a'];
const VOTES_BOX = { width: 936, height: 470 };
const SWOOP = { from: { x: 1180, y: 260 }, to: { x: -640, y: 1560 }, duration: 2.2 };

const riseEase = (t: number) => 1 - (1 - t) ** 3;

const pseudoRandom = (i: number, salt: number) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const at = (x: number, y: number, scale = 1) => `translate(${x}px, ${y}px) scale(${scale})`;

type Particle = { size: number; color: string; star: boolean };

const particle = (i: number, salt: number, min: number, max: number): Particle => ({
  size: min + pseudoRandom(i, salt) * (max - min),
  color: DUST_COLORS[i % DUST_COLORS.length],
  star: i % 4 === 0,
});

const TRAIL = 40;
const PLUME = 30;

const trail = Array.from({ length: TRAIL }, (_, i) => ({
  ...particle(i, 1, 16, 38),
  progress: i / TRAIL,
  dx: (pseudoRandom(i, 2) - 0.5) * 260,
  dy: pseudoRandom(i, 3) * 60,
  drift: 40 + pseudoRandom(i, 4) * 80,
}));

const plume = Array.from({ length: PLUME }, (_, i) => ({
  ...particle(i, 5, 20, 44),
  delay: (i / PLUME) * 0.4,
  bend: (pseudoRandom(i, 6) - 0.5) * 360,
  tx: (pseudoRandom(i, 7) - 0.5) * 120,
  ty: (pseudoRandom(i, 8) - 0.5) * 120,
}));

const burst = Array.from({ length: 32 }, (_, i) => {
  const angle = (i / 32) * Math.PI * 2 + pseudoRandom(i, 9) * 0.3;
  const distance = 380 + pseudoRandom(i, 10) * 200;
  return {
    ...particle(i, 11, 12, 34),
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance,
    delay: pseudoRandom(i, 12) * 0.15,
  };
});

const julemandTimeline = (nominee: KarmaNominee) =>
  timeline({
    rise: { duration: 1.5 },
    throw: { at: '-0.1', duration: 0.75 },
    reveal: { at: '-0.1', duration: 0.8 },
    leave: { at: '<', duration: 1.3 },
    tag: { after: 'reveal', at: '+0.1', duration: 0.5 },
    name: { at: '-0.2', duration: 0.5 },
    votes: { at: '-0.1', duration: revealDuration(nominee.votes, PER_WORD) },
  });

type Keys = keyof ReturnType<typeof julemandTimeline>['steps'];

function Dust({ size, color, star }: Particle) {
  const t = useJulTheme();
  if (t) {
    const tint = t.dust[DUST_COLORS.indexOf(color)] ?? color;
    if (star) return <Asterisk color={tint} size={size * 1.3} />;
    color = tint;
  }
  if (star)
    return (
      <svg viewBox="0 0 24 24" width={size * 1.4} height={size * 1.4} fill={color}>
        <path d="M12 0 L14 10 L24 12 L14 14 L12 24 L10 14 L0 12 L10 10 Z" />
      </svg>
    );
  return (
    <div
      className="rounded-full"
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle, ${color} 0 35%, transparent 70%)`,
      }}
    />
  );
}

function JulemandCard({ nominee, timeline: tl }: SlideProps<Keys>) {
  const t = useJulTheme();
  const fontSize = fitFontSize(nominee.votes, votesBox(VOTES_BOX, t), {
    max: 84,
    min: 30,
    glyph: bodyGlyph(t),
    gap: 22,
  });
  const { rise, throw: toss, reveal, leave } = tl.steps;
  const flight = leave.end - rise.start;
  const keyTime = (t: number) => (t - rise.start) / flight;
  const sack = { x: SLEIGH.x + SACK.x, y: SLEIGH.hoverY + SACK.y };
  const photoBox = {
    left: PHOTO.cx - PHOTO.size / 2,
    top: PHOTO.cy - PHOTO.size / 2,
    width: PHOTO.size,
    height: PHOTO.size,
  };
  const textExit = { opacity: 0, y: -24, transition: { duration: TEXT_EXIT, ease: easings.inOut } };

  return (
    <div className={cn('relative h-full', !t && 'text-reload-secondary')}>
      <motion.div
        className="absolute rounded-full"
        style={{
          ...photoBox,
          background:
            'radial-gradient(circle, rgba(255,229,0,0.6) 0, rgba(253,249,240,0.25) 45%, transparent 70%)',
        }}
        initial={{ opacity: 0, transform: 'scale(0)' }}
        animate={{ opacity: [0, 1, 0], transform: ['scale(0)', 'scale(1.3)', 'scale(1.7)'] }}
        transition={{ delay: reveal.start, duration: 0.9, times: [0, 0.4, 1], ease: 'easeOut' }}
      />

      <motion.div
        className={cn(
          'absolute',
          !t && 'overflow-hidden rounded-full border-[18px] border-reload-secondary',
        )}
        style={photoBox}
        initial={{ opacity: 0, scale: 0.1, rotate: -12 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        exit={fallOut({ delay: TEXT_EXIT * 0.6, rotate: -3 })}
        transition={tl.transition('reveal', springs.soft)}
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

      <div className="pointer-events-none absolute inset-0">
        {trail.map((p, i) => {
          const y = SLEIGH.startY + (SLEIGH.hoverY - SLEIGH.startY) * riseEase(p.progress);
          const x = SLEIGH.x + RUNNER.x + p.dx - p.size / 2;
          const top = y + RUNNER.y + p.dy;
          return (
            <motion.div
              key={`t${i}`}
              className="absolute left-0 top-0"
              initial={{ opacity: 0, transform: at(x, top, 0) }}
              animate={{
                opacity: [0, 1, 0],
                transform: [at(x, top, 0), at(x, top + p.drift / 2, 1), at(x, top + p.drift, 0.3)],
              }}
              transition={{ delay: rise.start + p.progress * rise.duration, duration: 1.7 }}
            >
              <Dust {...p} />
            </motion.div>
          );
        })}

        {plume.map((p, i) => {
          const end = { x: PHOTO.cx + p.tx, y: PHOTO.cy + p.ty };
          const mid = { x: (sack.x + end.x) / 2 + p.bend, y: (sack.y + end.y) / 2 - 80 };
          return (
            <motion.div
              key={`p${i}`}
              className="absolute left-0 top-0"
              initial={{ opacity: 0, transform: at(sack.x, sack.y, 0.4) }}
              animate={{
                opacity: [0, 1, 1, 0],
                transform: [
                  at(sack.x, sack.y, 0.4),
                  at(mid.x, mid.y, 1.1),
                  at(end.x, end.y, 0.8),
                  at(end.x, end.y, 0),
                ],
              }}
              transition={{
                delay: toss.start + p.delay,
                duration: toss.duration - p.delay + 0.15,
                times: [0, 0.45, 0.85, 1],
                ease: 'easeOut',
              }}
            >
              <Dust {...p} />
            </motion.div>
          );
        })}

        {burst.map((p, i) => (
          <motion.div
            key={`b${i}`}
            className="absolute left-0 top-0"
            initial={{ opacity: 0, transform: at(PHOTO.cx, PHOTO.cy, 0.4) }}
            animate={{
              opacity: [0, 1, 1, 0],
              transform: [
                at(PHOTO.cx, PHOTO.cy, 0.4),
                at(PHOTO.cx + p.x * 0.6, PHOTO.cy + p.y * 0.6, 1.2),
                at(PHOTO.cx + p.x, PHOTO.cy + p.y + 40, 0.8),
                at(PHOTO.cx + p.x, PHOTO.cy + p.y + 90, 0),
              ],
            }}
            transition={{
              delay: reveal.start + p.delay,
              duration: 1.4,
              times: [0, 0.25, 0.7, 1],
              ease: 'easeOut',
            }}
          >
            <Dust {...p} />
          </motion.div>
        ))}
      </div>

      <motion.div
        className="absolute left-0 top-0"
        style={{ width: SLEIGH.width }}
        initial={{ transform: `translate(${SLEIGH.x}px, ${SLEIGH.startY}px) rotate(12deg)` }}
        animate={{
          transform: [
            `translate(${SLEIGH.x}px, ${SLEIGH.startY}px) rotate(12deg)`,
            `translate(${SLEIGH.x}px, ${SLEIGH.hoverY}px) rotate(0deg)`,
            `translate(${SLEIGH.x + 10}px, ${SLEIGH.hoverY + 24}px) rotate(-6deg)`,
            `translate(${SLEIGH.x}px, ${SLEIGH.hoverY}px) rotate(0deg)`,
            `translate(${SLEIGH.exitX}px, ${SLEIGH.exitY}px) rotate(14deg)`,
          ],
        }}
        transition={{
          delay: rise.start,
          duration: flight,
          times: [0, keyTime(rise.end), keyTime(toss.start + 0.2), keyTime(leave.start), 1],
          ease: [riseEase, easings.out, easings.inOut, [0.5, 0, 0.75, 0]],
        }}
        exit={{
          transform: [
            `translate(${SWOOP.from.x}px, ${SWOOP.from.y}px) rotate(-18deg)`,
            `translate(${SWOOP.to.x}px, ${SWOOP.to.y}px) rotate(-24deg)`,
          ],
          transition: {
            delay: TEXT_EXIT * 0.6 + FALL_DURATION,
            duration: SWOOP.duration,
            ease: easings.inOut,
          },
        }}
      >
        <Sleigh className="w-full" />
      </motion.div>

      <motion.div
        className="absolute inset-x-[72px] bottom-[72px] top-[1190px] flex flex-col"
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
          className={cn('mt-[20px] leading-[1.05]', t ? FONT.name : 'font-serif font-semibold')}
          style={{ fontSize: t ? 72 * scriptScale(t) : 72 }}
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
            className={cn('space-y-[22px] leading-[1.2]', t ? FONT.body : 'font-serif')}
            style={{ fontSize }}
          />
        </div>
      </motion.div>
    </div>
  );
}

export const julemand = defineAnimation({
  id: 'jul-julemand',
  name: 'Julemanden',
  group: 'Jul',
  timeline: julemandTimeline,
  Component: JulemandCard,
  Scene: snowScene(colors.night),
});
