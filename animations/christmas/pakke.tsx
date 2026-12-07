import { colors, snowScene } from '@/animations/christmas/shared';
import {
  bodyGlyph,
  bodyMax,
  FONT,
  scriptScale,
  tagStyle,
  useJulTheme,
  votesBox,
} from '@/animations/christmas/theme';
import { Asterisk } from '@/animations/christmas/themed';
import { fallOut, fitFontSize, revealDuration, RevealText } from '@/animations/lab/shared';
import { Tag } from '@/animations/shared/Tag';
import { defineAnimation, type SlideProps } from '@/animations/types';
import { easings, springs, timeline } from '@/lib/motion';
import { cn } from '@/lib/utils';
import type { KarmaNominee } from '@/types';
import { motion } from 'motion/react';

const PER_WORD = 0.08;
const TEXT_EXIT = 0.5;
const BOX = { left: 300, top: 860, width: 620, height: 300 };
const BOX_CENTER = BOX.left + BOX.width / 2;
const BOX_BOTTOM = BOX.top + BOX.height;
const LID = { width: 680, height: 96, overlap: 14 };
const LID_TOP = BOX.top - LID.height + LID.overlap;
const LID_LANDING = { x: -400, y: 6, rotate: -75 };
const PHOTO = { size: 540, top: 330 };
const VOTES_BOX = { width: 936, height: 380 };
const PAPER = '#b3221d';
const GOLD = '#e8b93c';
const GOLD_DARK = '#b8862b';
const CONFETTI_COLORS = ['#ffe500', '#fdf9f0', '#e8412f', GOLD];

const pseudoRandom = (i: number, salt: number) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const confetti = Array.from({ length: 30 }, (_, i) => ({
  x: (pseudoRandom(i, 1) - 0.5) * 1000,
  peak: 360 + pseudoRandom(i, 2) * 520,
  fall: 260 + pseudoRandom(i, 3) * 700,
  rotate: (pseudoRandom(i, 4) - 0.5) * 900,
  color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
  wide: pseudoRandom(i, 5) > 0.5,
}));

const sparkles = Array.from({ length: 14 }, (_, i) => {
  const angle = (i / 14) * Math.PI * 2 + pseudoRandom(i, 6) * 0.4;
  const radius = PHOTO.size * 0.56 + pseudoRandom(i, 7) * 90;
  return {
    x: BOX_CENTER + Math.cos(angle) * radius,
    y: PHOTO.top + PHOTO.size / 2 + Math.sin(angle) * radius * 0.92,
    size: 22 + pseudoRandom(i, 8) * 26,
    delay: pseudoRandom(i, 9) * 0.6,
  };
});

type Wrapping = { paper: string; gold: string; goldDark: string };

const CLASSIC_WRAPPING: Wrapping = { paper: PAPER, gold: GOLD, goldDark: GOLD_DARK };

const wrappingStyles = ({ paper, gold, goldDark }: Wrapping) => ({
  paper: {
    background: `radial-gradient(circle, rgba(253,249,240,0.22) 0 5px, transparent 6px) 0 0 / 56px 56px, ${paper}`,
  },
  goldBand: `linear-gradient(90deg, ${goldDark} 0 8px, ${gold} 8px calc(100% - 8px), ${goldDark} calc(100% - 8px))`,
  goldBandHorizontal: `linear-gradient(180deg, ${goldDark} 0 8px, ${gold} 8px calc(100% - 8px), ${goldDark} calc(100% - 8px))`,
});

const pakkeTimeline = (nominee: KarmaNominee) =>
  timeline({
    box: { duration: 0.8 },
    wiggle: { at: '+0.1', duration: 0.9 },
    lid: { duration: 1.1 },
    photo: { at: '-0.85', duration: 0.9 },
    tag: { at: '-0.2', duration: 0.5 },
    name: { at: '-0.3', duration: 0.5 },
    votes: { at: '-0.1', duration: revealDuration(nominee.votes, PER_WORD) },
  });

type Keys = keyof ReturnType<typeof pakkeTimeline>['steps'];

function Bow({
  className,
  gold = GOLD,
  goldDark = GOLD_DARK,
}: {
  className?: string;
  gold?: string;
  goldDark?: string;
}) {
  return (
    <svg viewBox="0 0 260 150" className={className}>
      <path d="M122 118 L84 150 L70 134 L108 112 Z" fill={goldDark} />
      <path d="M138 118 L176 150 L190 134 L152 112 Z" fill={goldDark} />
      <path d="M126 104 C80 140 8 128 14 74 C20 26 86 40 126 98 Z" fill={gold} />
      <path d="M134 104 C180 140 252 128 246 74 C240 26 174 40 134 98 Z" fill={gold} />
      <path d="M118 98 C86 70 50 62 40 80 C56 72 88 84 118 104 Z" fill={goldDark} />
      <path d="M142 98 C174 70 210 62 220 80 C204 72 172 84 142 104 Z" fill={goldDark} />
      <rect x="110" y="86" width="40" height="36" rx="12" fill={goldDark} />
      <rect x="116" y="90" width="28" height="26" rx="9" fill={gold} />
    </svg>
  );
}

const at = (x: number, y: number, rotate = 0, scale = 1) =>
  `translate(${x}px, ${y}px) rotate(${rotate}deg) scale(${scale})`;

function PakkeCard({ nominee, timeline: tl }: SlideProps<Keys>) {
  const t = useJulTheme();
  const fontSize = fitFontSize(nominee.votes, votesBox(VOTES_BOX, t), {
    max: bodyMax(84, t),
    min: 30,
    glyph: bodyGlyph(t),
    gap: 22,
  });
  const textExit = { opacity: 0, y: -24, transition: { duration: TEXT_EXIT, ease: easings.inOut } };
  const { lid, photo } = tl.steps;
  const wrapping = t
    ? { paper: t.wrap.paper, gold: t.wrap.ribbon, goldDark: t.wrap.ribbon }
    : CLASSIC_WRAPPING;
  const { paper, goldBand, goldBandHorizontal } = wrappingStyles(wrapping);

  return (
    <div className={cn('relative h-full', !t && 'text-reload-secondary')}>
      <motion.div
        className="absolute inset-x-0 top-0"
        style={{ height: BOX_BOTTOM + 40 }}
        exit={fallOut({ delay: TEXT_EXIT * 0.6, distance: 1800 })}
      >
        <div
          className="absolute rounded-[50%]"
          style={{
            left: BOX.left - 120,
            width: BOX.width + 200,
            top: BOX_BOTTOM - 30,
            height: 70,
            background: 'radial-gradient(closest-side, rgba(0,0,0,0.35), transparent)',
          }}
        />

        <div className="absolute inset-x-0 top-0 overflow-hidden" style={{ height: BOX_BOTTOM }}>
          <motion.div
            className="absolute overflow-hidden rounded-[20px] border-[16px] border-reload-secondary"
            style={{
              top: PHOTO.top,
              left: BOX_CENTER - PHOTO.size / 2,
              width: PHOTO.size,
              height: PHOTO.size,
            }}
            initial={{ y: BOX.top + 30 - PHOTO.top, rotate: 0, opacity: 0 }}
            animate={{ y: 0, rotate: -2, opacity: 1 }}
            transition={{
              ...tl.transition('photo', springs.soft),
              opacity: { delay: photo.start, duration: 0.01 },
            }}
          >
            <div
              role="img"
              aria-label={nominee.full_name}
              className="h-full w-full bg-cover bg-center"
              style={{ backgroundImage: `url(${nominee.avatar_url})` }}
            />
          </motion.div>
        </div>

        {confetti.map((c, i) => (
          <motion.div
            key={`c${i}`}
            className="absolute left-0 top-0"
            style={{
              width: c.wide ? 26 : 14,
              height: c.wide ? 12 : 22,
              background: t ? t.dust[i % t.dust.length] : c.color,
            }}
            initial={{ opacity: 0, transform: at(BOX_CENTER, BOX.top) }}
            animate={{
              opacity: [0, 1, 1, 0],
              transform: [
                at(BOX_CENTER, BOX.top),
                at(BOX_CENTER + c.x * 0.7, BOX.top - c.peak, c.rotate * 0.5),
                at(BOX_CENTER + c.x, BOX.top - c.peak + c.fall, c.rotate),
                at(BOX_CENTER + c.x, BOX.top - c.peak + c.fall + 60, c.rotate),
              ],
            }}
            transition={{
              delay: lid.start + 0.1,
              duration: 1.9,
              times: [0, 0.35, 0.88, 1],
              ease: ['easeOut', 'easeIn', 'linear'],
            }}
          />
        ))}

        <motion.div
          className="absolute inset-0"
          initial={{ y: -1500 }}
          animate={{ y: 0 }}
          transition={tl.transition('box', springs.soft)}
        >
          <motion.div
            className="absolute inset-0"
            style={{ transformOrigin: `${BOX_CENTER}px ${BOX_BOTTOM}px` }}
            initial={{ rotate: 0 }}
            animate={{ rotate: [0, -4, 4, -3, 2, 0] }}
            transition={{ delay: tl.steps.wiggle.start, duration: tl.steps.wiggle.duration }}
          >
            <div
              className="absolute overflow-hidden"
              style={{
                left: BOX.left,
                top: BOX.top,
                width: BOX.width,
                height: BOX.height,
                ...paper,
              }}
            >
              <div className="absolute inset-y-0 right-0 w-[22%] bg-[rgba(0,0,0,0.18)]" />
              <div className="absolute inset-x-0 top-0 h-[26px] bg-[rgba(0,0,0,0.28)]" />
              <div
                className="absolute inset-y-0 left-1/2 w-[84px] -translate-x-1/2"
                style={{ background: goldBand }}
              />
              <div
                className="absolute inset-x-0 top-[46%] h-[64px]"
                style={{ background: goldBandHorizontal }}
              />
            </div>

            <motion.div
              className="absolute"
              style={{
                left: BOX_CENTER - LID.width / 2,
                top: LID_TOP,
                width: LID.width,
                height: LID.height,
              }}
              initial={{ transform: at(0, 0) }}
              animate={{
                transform: [
                  at(0, 0),
                  at(-140, -560, -150),
                  at(LID_LANDING.x, LID_LANDING.y - 20, LID_LANDING.rotate - 6),
                  at(LID_LANDING.x, LID_LANDING.y, LID_LANDING.rotate),
                ],
              }}
              transition={{
                delay: lid.start,
                duration: lid.duration,
                times: [0, 0.4, 0.82, 1],
                ease: [easings.out, [0.5, 0, 0.75, 0], easings.out],
              }}
            >
              <div className="absolute inset-0 overflow-hidden rounded-[6px]" style={paper}>
                <div className="absolute inset-x-0 bottom-0 h-[30%] bg-[rgba(0,0,0,0.22)]" />
                <div
                  className="absolute inset-y-0 left-1/2 w-[84px] -translate-x-1/2"
                  style={{ background: goldBand }}
                />
              </div>
              <Bow
                className="absolute -top-[132px] left-1/2 w-[280px] -translate-x-1/2"
                gold={wrapping.gold}
                goldDark={t ? t.wrap.paper : wrapping.goldDark}
              />
            </motion.div>
          </motion.div>
        </motion.div>

        {sparkles.map((s, i) => (
          <motion.svg
            key={`s${i}`}
            viewBox="0 0 24 24"
            className="absolute left-0 top-0"
            style={{ width: s.size, height: s.size }}
            fill={t ? 'none' : i % 3 === 0 ? '#fdf9f0' : '#ffe500'}
            initial={{ opacity: 0, transform: at(s.x, s.y, 0, 0) }}
            animate={{
              opacity: [0, 1, 0.3, 1, 0],
              transform: [
                at(s.x, s.y, 0, 0),
                at(s.x, s.y, 45, 1.1),
                at(s.x, s.y, 70, 0.7),
                at(s.x, s.y, 100, 1),
                at(s.x, s.y, 140, 0),
              ],
            }}
            transition={{ delay: photo.end - 0.3 + s.delay, duration: 2.4 }}
          >
            {t ? (
              <Asterisk color={t.dust[i % t.dust.length]} size={24} />
            ) : (
              <path d="M12 0 L14 10 L24 12 L14 14 L12 24 L10 14 L0 12 L10 10 Z" />
            )}
          </motion.svg>
        ))}
      </motion.div>

      <motion.div
        className="absolute inset-x-[72px] bottom-[72px] top-[1230px] flex flex-col items-start"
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
          className={cn('mt-[24px] leading-[1.05]', t ? FONT.name : 'font-serif font-semibold')}
          style={{ fontSize: t ? 68 * scriptScale(t) : 68 }}
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={tl.transition('name')}
        >
          {nominee.full_name}
        </motion.h1>
        <div className="flex w-full flex-1 items-center">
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

export const pakke = defineAnimation({
  id: 'jul-pakke',
  name: 'Gavepakke',
  group: 'Jul',
  timeline: pakkeTimeline,
  Component: PakkeCard,
  Scene: snowScene(colors.green),
});
