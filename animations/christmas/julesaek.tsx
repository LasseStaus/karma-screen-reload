import { colors, snowScene } from '@/animations/christmas/shared';
import {
  bodyGlyph,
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
import { easings, timeline } from '@/lib/motion';
import { cn } from '@/lib/utils';
import type { KarmaNominee } from '@/types';
import { motion } from 'motion/react';
import type { CSSProperties } from 'react';

const PER_WORD = 0.08;
const TEXT_EXIT = 0.5;
const SANTA = { x: 240, y: 1100, width: 600, height: 880 };
const SHOULDER = { x: 396, y: 1452 };
const HOLD_HAND = { x: 744, y: 1716 };
const ARM = { width: 120, height: 390, pivot: 36, reach: 300 };
const SACK = { x: 300, y: 1650, width: 520, height: 480 };
const GIFT = 160;
const REST = -34;
const RAISED = -182;
const PHOTO = { size: 500, cx: 540, cy: 860 };
const WALK_FROM = -900;
const DUST_COLORS = ['#ffe500', '#fdf9f0', '#ffd27a'];
const VOTES_BOX = { width: 936, height: 330 };
const PEEKING = [
  { size: 150, paper: '#c62a22', ribbon: '#e8b93c', x: 400, y: 1574, rotate: -12 },
  { size: 120, paper: '#e8b93c', ribbon: '#c62a22', x: 530, y: 1594, rotate: 5 },
  { size: 130, paper: '#fdf9f0', ribbon: '#c62a22', x: 630, y: 1570, rotate: 14 },
];

const pseudoRandom = (i: number, salt: number) => {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const handAt = (angle: number) => {
  const rad = (angle * Math.PI) / 180;
  return {
    x: SHOULDER.x - ARM.reach * Math.sin(rad),
    y: SHOULDER.y + ARM.reach * Math.cos(rad),
  };
};

const burst = Array.from({ length: 34 }, (_, i) => {
  const angle = (i / 34) * Math.PI * 2 + pseudoRandom(i, 1) * 0.3;
  const distance = 280 + pseudoRandom(i, 2) * 280;
  return {
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance,
    size: 16 + pseudoRandom(i, 3) * 28,
    color: DUST_COLORS[i % DUST_COLORS.length],
    star: i % 4 === 0,
    delay: pseudoRandom(i, 4) * 0.12,
  };
});

const at = (x: number, y: number, scale = 1) => `translate(${x}px, ${y}px) scale(${scale})`;

const julesaekTimeline = (nominee: KarmaNominee) =>
  timeline({
    walk: { duration: 1.3 },
    rummage: { duration: 1 },
    pull: { duration: 0.7 },
    shake: { duration: 0.5 },
    burst: { duration: 0.9 },
    tag: { at: '-0.3', duration: 0.5 },
    name: { at: '-0.2', duration: 0.5 },
    votes: { at: '-0.1', duration: revealDuration(nominee.votes, PER_WORD) },
  });

type Keys = keyof ReturnType<typeof julesaekTimeline>['steps'];

function Santa({ style }: { style: CSSProperties }) {
  return (
    <svg viewBox="0 0 300 440" className="absolute" style={style} fill="none">
      <rect x="84" y="396" width="62" height="40" rx="14" fill="#1a1a1a" />
      <rect x="156" y="396" width="62" height="40" rx="14" fill="#1a1a1a" />
      <rect x="94" y="330" width="48" height="80" fill="#8e1b17" />
      <rect x="160" y="330" width="48" height="80" fill="#8e1b17" />
      <path d="M78 176 Q150 150 222 176 L252 348 Q150 366 48 348 Z" fill="#c62a22" />
      <rect x="140" y="170" width="22" height="176" fill="#fdf9f0" />
      <rect x="44" y="334" width="212" height="26" rx="13" fill="#fdf9f0" />
      <rect x="54" y="268" width="192" height="28" fill="#1a1a1a" />
      <rect x="132" y="264" width="38" height="36" rx="4" stroke="#ffe500" strokeWidth="7" />
      <circle cx="150" cy="116" r="50" fill="#f2c9a5" />
      <path
        d="M98 112 Q102 214 150 224 Q198 214 202 112 Q176 140 150 138 Q124 140 98 112 Z"
        fill="#ffffff"
      />
      <ellipse cx="134" cy="136" rx="20" ry="11" fill="#fdf9f0" />
      <ellipse cx="166" cy="136" rx="20" ry="11" fill="#fdf9f0" />
      <circle cx="150" cy="124" r="10" fill="#e8826b" />
      <circle cx="132" cy="104" r="5" fill="#1a1a1a" />
      <circle cx="168" cy="104" r="5" fill="#1a1a1a" />
      <path
        d="M100 82 Q130 8 196 22 Q236 34 250 78 L214 84 Q200 52 176 56 L200 84 Z"
        fill="#c62a22"
      />
      <rect x="92" y="70" width="118" height="28" rx="14" fill="#fdf9f0" />
      <circle cx="250" cy="80" r="17" fill="#fdf9f0" />
    </svg>
  );
}

function SackBack() {
  return (
    <svg
      viewBox="0 0 520 480"
      className="absolute"
      style={{ left: SACK.x, top: SACK.y, width: SACK.width, height: SACK.height }}
    >
      <ellipse cx="260" cy="42" rx="168" ry="36" fill="#5e3d22" />
    </svg>
  );
}

function SackFront() {
  return (
    <svg
      viewBox="0 0 520 480"
      className="absolute"
      style={{ left: SACK.x, top: SACK.y, width: SACK.width, height: SACK.height }}
      fill="none"
    >
      <path
        d="M92 42 Q260 76 428 42 Q412 92 384 112 Q522 200 502 340 Q482 474 260 482 Q38 474 18 340 Q-2 200 136 112 Q108 92 92 42 Z"
        fill="#a0703f"
      />
      <path d="M92 42 Q260 78 428 42" stroke="#7a5230" strokeWidth="12" strokeLinecap="round" />
      <path d="M136 108 Q260 138 384 108" stroke="#e8d3a0" strokeWidth="11" strokeLinecap="round" />
      <path
        d="M304 124 Q292 170 270 204 M304 124 Q322 170 338 210"
        stroke="#e8d3a0"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <circle cx="304" cy="124" r="12" fill="#e8d3a0" />
      <path
        d="M180 200 Q196 300 166 430 M344 204 Q326 300 356 430 M246 150 Q250 196 238 236"
        stroke="#7a5230"
        strokeWidth="7"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
}

function GiftBox({
  size,
  paper,
  ribbon,
  style,
}: {
  size: number;
  paper: string;
  ribbon: string;
  style?: CSSProperties;
}) {
  return (
    <div style={{ ...style, width: size, height: size * 0.85 }}>
      <div className="relative h-full w-full rounded-[6px]" style={{ background: paper }}>
        <div
          className="absolute inset-y-0 left-1/2 -translate-x-1/2"
          style={{ width: size * 0.16, background: ribbon }}
        />
        <div
          className="absolute inset-x-0 top-1/2 -translate-y-1/2"
          style={{ height: size * 0.16, background: ribbon }}
        />
        <div
          className="absolute left-1/2 -translate-x-1/2 rounded-full"
          style={{
            top: -size * 0.2,
            width: size * 0.5,
            height: size * 0.26,
            border: `${size * 0.08}px solid ${ribbon}`,
          }}
        />
      </div>
    </div>
  );
}

function Dust({ size, color, star }: { size: number; color: string; star: boolean }) {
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

function JulesaekCard({ nominee, timeline: tl }: SlideProps<Keys>) {
  const t = useJulTheme();
  const fontSize = fitFontSize(nominee.votes, votesBox(VOTES_BOX, t), {
    max: 76,
    min: 30,
    glyph: bodyGlyph(t),
    gap: 22,
  });
  const { walk, rummage, pull, shake, burst: pop } = tl.steps;
  const hand = handAt(RAISED);
  const textExit = { opacity: 0, y: -24, transition: { duration: TEXT_EXIT, ease: easings.inOut } };

  const keys = [
    { t: walk.start, arm: REST, gift: 0 },
    { t: walk.end, arm: REST, gift: 0 },
    { t: rummage.start + 0.2, arm: REST - 10, gift: 0 },
    { t: rummage.start + 0.45, arm: REST + 6, gift: 0 },
    { t: rummage.start + 0.7, arm: REST - 12, gift: 0 },
    { t: rummage.end, arm: REST, gift: 1 },
    { t: pull.start + pull.duration * 0.65, arm: RAISED - 12, gift: 1 },
    { t: pull.end, arm: RAISED, gift: 1 },
    { t: pop.start, arm: RAISED, gift: 1 },
    { t: pop.start + 0.3, arm: RAISED, gift: 0 },
    { t: pop.start + 0.7, arm: -165, gift: 0 },
    { t: pop.start + 1, arm: -192, gift: 0 },
    { t: pop.start + 1.3, arm: -165, gift: 0 },
    { t: pop.start + 1.6, arm: -190, gift: 0 },
    { t: pop.start + 2.1, arm: REST, gift: 0 },
  ];
  const span = keys[keys.length - 1].t - keys[0].t;
  const times = keys.map((k) => (k.t - keys[0].t) / span);
  const timing = { delay: keys[0].t, duration: span, times, ease: 'easeInOut' } as const;

  return (
    <div className={cn('relative h-full', !t && 'text-reload-secondary')}>
      <motion.div
        className="absolute inset-x-[72px] top-[80px] flex h-[540px] flex-col"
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
            className={cn('space-y-[22px] leading-[1.2]', t ? FONT.body : 'font-serif')}
            style={{ fontSize }}
          />
        </div>
      </motion.div>

      <motion.div
        className="absolute inset-0"
        initial={{ transform: `translateX(${WALK_FROM}px)` }}
        animate={{
          transform: [0, 0.2, 0.4, 0.6, 0.8, 1].map(
            (p, i) => `translate(${WALK_FROM * (1 - p)}px, ${i % 2 ? -20 : 0}px)`,
          ),
        }}
        exit={{
          transform: ['translateX(0px)', 'translateX(-1200px)'],
          transition: { delay: TEXT_EXIT, duration: 1.4, ease: easings.inOut },
        }}
        transition={{ delay: walk.start, duration: walk.duration, ease: 'linear' }}
      >
        <Santa style={{ left: SANTA.x, top: SANTA.y, width: SANTA.width, height: SANTA.height }} />
        <SackBack />
        {PEEKING.map((g, i) => (
          <GiftBox
            key={i}
            size={g.size}
            paper={t?.gifts[i].paper ?? g.paper}
            ribbon={t?.gifts[i].ribbon ?? g.ribbon}
            style={{ position: 'absolute', left: g.x, top: g.y, rotate: `${g.rotate}deg` }}
          />
        ))}

        <motion.div
          className="absolute"
          style={{
            left: SHOULDER.x - ARM.width / 2,
            top: SHOULDER.y - ARM.pivot,
            width: ARM.width,
            height: ARM.height,
            transformOrigin: `${ARM.width / 2}px ${ARM.pivot}px`,
          }}
          initial={{ rotate: keys[0].arm }}
          animate={{ rotate: keys.map((k) => k.arm) }}
          transition={timing}
        >
          <motion.div
            className="absolute"
            style={{
              left: ARM.width / 2 - GIFT / 2,
              top: ARM.pivot + ARM.reach - GIFT * 0.4,
              width: GIFT,
            }}
            initial={{ opacity: 0, rotate: -keys[0].arm }}
            animate={{
              opacity: keys.map((k) => k.gift),
              rotate: keys.map((k) => -k.arm),
            }}
            transition={timing}
          >
            <motion.div
              initial={{ rotate: 0, scale: 1 }}
              animate={{
                rotate: [0, -12, 12, -14, 14, -8, 0],
                scale: [1, 1.05, 1, 1.08, 1, 1.12, 1.25],
              }}
              transition={{
                delay: shake.start,
                duration: shake.duration,
                times: [0, 0.15, 0.3, 0.45, 0.6, 0.75, 1],
              }}
            >
              <GiftBox
                size={GIFT}
                paper={t?.gifts[3].paper ?? '#1f6b45'}
                ribbon={t?.gifts[3].ribbon ?? '#ffe500'}
              />
            </motion.div>
          </motion.div>
          <svg viewBox="0 0 120 390" className="absolute inset-0 h-full w-full">
            <rect x="16" y="0" width="88" height="310" rx="44" fill="#c62a22" />
            <rect x="8" y="282" width="104" height="36" rx="18" fill="#fdf9f0" />
            <circle cx="60" cy="336" r="40" fill="#1a1a1a" />
          </svg>
        </motion.div>

        <SackFront />

        <svg
          viewBox="0 0 1080 1920"
          className="pointer-events-none absolute left-0 top-0 h-[1920px] w-[1080px]"
          fill="none"
        >
          <path
            d={`M684 1452 Q770 1560 ${HOLD_HAND.x} ${HOLD_HAND.y}`}
            stroke="#c62a22"
            strokeWidth="86"
            strokeLinecap="round"
          />
          <path
            d={`M${HOLD_HAND.x + 20} ${HOLD_HAND.y - 46} L${HOLD_HAND.x - 30} ${HOLD_HAND.y - 22}`}
            stroke="#fdf9f0"
            strokeWidth="34"
            strokeLinecap="round"
          />
          <circle cx={HOLD_HAND.x - 20} cy={HOLD_HAND.y + 14} r="40" fill="#1a1a1a" />
        </svg>
      </motion.div>

      <motion.div
        className="absolute left-0 top-0 rounded-full"
        style={{
          width: 900,
          height: 900,
          background:
            'radial-gradient(circle, rgba(255,236,170,0.4) 0, rgba(253,249,240,0.1) 40%, transparent 68%)',
        }}
        initial={{ opacity: 0, transform: at(hand.x - 450, hand.y - 450, 0) }}
        animate={{
          opacity: [0, 1, 0],
          transform: [
            at(hand.x - 450, hand.y - 450, 0),
            at(hand.x - 450, hand.y - 450, 0.8),
            at(PHOTO.cx - 450, PHOTO.cy - 450, 1.3),
          ],
        }}
        transition={{ delay: pop.start, duration: 1, times: [0, 0.35, 1], ease: 'easeOut' }}
      />

      <motion.div
        className="absolute left-0 top-0"
        exit={fallOut({ delay: TEXT_EXIT * 0.6, rotate: -3 })}
      >
        <motion.div
          className={cn(!t && 'overflow-hidden rounded-full border-[18px] border-reload-secondary')}
          style={{ width: PHOTO.size, height: PHOTO.size }}
          initial={{
            opacity: 0,
            transform: at(hand.x - PHOTO.size / 2, hand.y - PHOTO.size / 2, 0.1),
          }}
          animate={{
            opacity: [0, 1, 1, 1],
            transform: [
              at(hand.x - PHOTO.size / 2, hand.y - PHOTO.size / 2, 0.1),
              at(hand.x - PHOTO.size / 2, hand.y - PHOTO.size / 2, 0.3),
              at(PHOTO.cx - PHOTO.size / 2, PHOTO.cy - PHOTO.size / 2, 1.06),
              at(PHOTO.cx - PHOTO.size / 2, PHOTO.cy - PHOTO.size / 2, 1),
            ],
          }}
          transition={{
            delay: pop.start + 0.1,
            duration: pop.duration,
            times: [0, 0.15, 0.75, 1],
            ease: 'easeOut',
          }}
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
      </motion.div>

      <div className="pointer-events-none absolute inset-0">
        {burst.map((p, i) => (
          <motion.div
            key={i}
            className="absolute left-0 top-0"
            initial={{ opacity: 0, transform: at(hand.x, hand.y, 0.4) }}
            animate={{
              opacity: [0, 1, 1, 0],
              transform: [
                at(hand.x, hand.y, 0.4),
                at(hand.x + p.x * 0.6, hand.y + p.y * 0.6, 1.2),
                at(hand.x + p.x, hand.y + p.y + 40, 0.8),
                at(hand.x + p.x, hand.y + p.y + 100, 0),
              ],
            }}
            transition={{
              delay: pop.start + p.delay,
              duration: 1.5,
              times: [0, 0.25, 0.7, 1],
              ease: 'easeOut',
            }}
          >
            <Dust size={p.size} color={p.color} star={p.star} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}

export const julesaek = defineAnimation({
  id: 'jul-julesaek',
  name: 'Julesækken',
  group: 'Jul',
  timeline: julesaekTimeline,
  Component: JulesaekCard,
  Scene: snowScene(colors.night),
});
