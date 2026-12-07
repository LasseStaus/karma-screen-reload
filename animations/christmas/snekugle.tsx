import { colors, snowScene } from '@/animations/christmas/shared';
import {
  bodyGlyph,
  FONT,
  scriptScale,
  tagStyle,
  useJulTheme,
  votesBox,
} from '@/animations/christmas/theme';
import { easeIn, fitFontSize, revealDuration, RevealText } from '@/animations/lab/shared';
import { Tag } from '@/animations/shared/Tag';
import { defineAnimation, type SlideProps } from '@/animations/types';
import { easings, springs, timeline } from '@/lib/motion';
import { cn } from '@/lib/utils';
import type { KarmaNominee } from '@/types';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import Snowfall from 'react-snowfall';

const PER_WORD = 0.08;
const TEXT_EXIT = 0.5;
const GLOBE = 820;
const GLOBE_TOP = 150;
const PHOTO_INSET = 70;
const STORM_TAIL = 0.8;
const VOTES_BOX = { width: 936, height: 470 };

const snekugleTimeline = (nominee: KarmaNominee) =>
  timeline({
    globe: { duration: 0.9 },
    shake: { at: '+0.1', duration: 1.1 },
    tag: { at: '-0.2', duration: 0.5 },
    name: { at: '-0.2', duration: 0.5 },
    votes: { at: '-0.1', duration: revealDuration(nominee.votes, PER_WORD) },
  });

type Keys = keyof ReturnType<typeof snekugleTimeline>['steps'];

function SnekugleCard({ nominee, timeline: tl }: SlideProps<Keys>) {
  const t = useJulTheme();
  const fontSize = fitFontSize(nominee.votes, votesBox(VOTES_BOX, t), {
    max: 84,
    min: 30,
    glyph: bodyGlyph(t),
    gap: 22,
  });
  const textExit = { opacity: 0, y: -24, transition: { duration: TEXT_EXIT, ease: easings.inOut } };
  const shakeStart = tl.steps.shake.start;
  const shakeEnd = tl.steps.shake.end;
  const [storm, setStorm] = useState(false);

  useEffect(() => {
    const start = setTimeout(() => setStorm(true), shakeStart * 1000);
    const end = setTimeout(() => setStorm(false), (shakeEnd + STORM_TAIL) * 1000);
    return () => {
      clearTimeout(start);
      clearTimeout(end);
    };
  }, [shakeStart, shakeEnd]);

  return (
    <div className={cn('relative h-full', !t && 'text-reload-secondary')}>
      <motion.div
        className="absolute left-1/2"
        style={{ top: GLOBE_TOP, width: GLOBE, marginLeft: -GLOBE / 2 }}
        initial={{ y: -1400 }}
        animate={{ y: 0 }}
        exit={{
          x: [0, 24, -1400],
          rotate: [0, 6, -150],
          transition: {
            delay: TEXT_EXIT * 0.6,
            duration: 1.3,
            times: [0, 0.25, 1],
            ease: ['easeOut', easeIn],
          },
        }}
        transition={tl.transition('globe', springs.soft)}
      >
        <motion.div
          className="origin-bottom"
          initial={{ rotate: 0, x: 0 }}
          animate={{ rotate: [0, -10, 9, -7, 5, -2, 0], x: [0, -24, 22, -14, 8, -2, 0] }}
          transition={{ delay: shakeStart, duration: tl.steps.shake.duration, ease: 'easeInOut' }}
        >
          <div
            className="relative overflow-hidden rounded-full border-[10px] border-white/60 bg-[#cfe3ea]"
            style={{ width: GLOBE, height: GLOBE }}
          >
            <div className="absolute overflow-hidden rounded-full" style={{ inset: PHOTO_INSET }}>
              <img
                src={nominee.avatar_url}
                alt={nominee.full_name}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="absolute -bottom-[60px] left-1/2 h-[200px] w-[110%] -translate-x-1/2 rounded-[50%] bg-white" />
            <Snowfall
              color="#ffffff"
              snowflakeCount={storm ? 220 : 90}
              speed={storm ? [6, 14] : [0.4, 1.4]}
              wind={storm ? [-8, 8] : [-0.4, 0.8]}
              radius={[3, 9]}
              style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
            />
            <div className="pointer-events-none absolute left-[14%] top-[10%] h-[34%] w-[22%] -rotate-[30deg] rounded-[50%] bg-white/25" />
          </div>
          <div
            className="relative mx-auto -mt-[70px] h-[170px] w-[640px]"
            style={{
              background: t?.primaryDark ?? '#7a1a16',
              clipPath: 'polygon(8% 0, 92% 0, 100% 100%, 0 100%)',
            }}
          >
            <div
              className="absolute inset-x-0 top-[70px] h-[14px] bg-reload-primary"
              style={t ? { background: t.accent } : undefined}
            />
          </div>
        </motion.div>
      </motion.div>

      <motion.div
        className="absolute inset-x-[72px] bottom-[72px] top-[1170px] flex flex-col"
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

export const snekugle = defineAnimation({
  id: 'jul-snekugle',
  name: 'Snekugle',
  group: 'Jul',
  timeline: snekugleTimeline,
  Component: SnekugleCard,
  Scene: snowScene(colors.red),
});
