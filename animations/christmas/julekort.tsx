import {
  colors,
  giftTagFontSize,
  GiftTags,
  giftTagsDuration,
  snowScene,
  Swing,
} from '@/animations/christmas/shared';
import { FONT, scriptScale, tagStyle, useJulTheme } from '@/animations/christmas/theme';
import { GLYPH_WIDTH, liftOut, Polaroid } from '@/animations/lab/shared';
import { Tag } from '@/animations/shared/Tag';
import { defineAnimation, type SlideProps } from '@/animations/types';
import { easings, springs, timeline } from '@/lib/motion';
import { cn } from '@/lib/utils';
import type { KarmaNominee } from '@/types';
import { motion } from 'motion/react';

const TEXT_EXIT = 0.5;
const CARD = 700;
const TEXT_BOX = { width: 936, height: 560 };
const CAPTION_SIZE = Math.round(CARD * 0.085);
const CAPTION_WIDTH = CARD - 2 * Math.round(CARD * 0.035);
const CAPTION_LEADING = 1.05;

const lineCount = (text: string, fontSize: number, glyph: number) => {
  const perLine = Math.max(1, Math.floor(CAPTION_WIDTH / (fontSize * glyph)));
  let lines = 1;
  let used = 0;
  for (const word of text.split(/\s+/)) {
    const next = used ? used + 1 + word.length : word.length;
    if (next > perLine && used) {
      lines += 1;
      used = word.length;
    } else used = next;
  }
  return lines;
};

const julekortTimeline = (nominee: KarmaNominee) =>
  timeline({
    card: { duration: 0.9 },
    tag: { at: '-0.2', duration: 0.5 },
    text: { at: '-0.1', duration: giftTagsDuration(nominee.votes.length) },
  });

type Keys = keyof ReturnType<typeof julekortTimeline>['steps'];

function JulekortCard({ nominee, timeline: tl }: SlideProps<Keys>) {
  const t = useJulTheme();
  const nameSize = t ? CAPTION_SIZE * scriptScale(t) : CAPTION_SIZE;
  const nameLines = lineCount(
    nominee.full_name,
    nameSize,
    t ? GLYPH_WIDTH.hand : GLYPH_WIDTH.serif,
  );
  const textSize = giftTagFontSize(
    nominee.votes,
    { ...TEXT_BOX, height: TEXT_BOX.height - (nameLines - 1) * nameSize * CAPTION_LEADING },
    64,
    t ? GLYPH_WIDTH.grotesk : GLYPH_WIDTH.serif,
  );

  return (
    <div className={cn('relative flex h-full flex-col', !t && 'text-reload-secondary')}>
      <motion.div
        className="relative mx-auto shrink-0"
        style={{ width: CARD }}
        initial={{ y: -1300 }}
        animate={{ y: 0 }}
        exit={liftOut({ delay: TEXT_EXIT * 0.6, distance: 1400 })}
        transition={tl.transition('card', springs.soft)}
      >
        <Swing degrees={3} duration={4.5}>
          <div
            className="mx-auto h-[190px] w-[4px] bg-[rgba(253,249,240,0.7)]"
            style={t ? { background: t.ink, opacity: 0.7 } : undefined}
          />
          <div className="relative">
            <div className="absolute -top-[34px] left-1/2 z-10 h-[70px] w-[30px] -translate-x-1/2 rounded-[4px] bg-[#c9a36b]" />
            <Polaroid
              src={nominee.avatar_url}
              alt={nominee.full_name}
              width={CARD}
              caption={
                t ? (
                  <span
                    className="block"
                    style={{ fontSize: `${scriptScale(t)}em`, lineHeight: CAPTION_LEADING }}
                  >
                    {nominee.full_name}
                  </span>
                ) : (
                  nominee.full_name
                )
              }
              className="rotate-[-1.5deg]"
              captionClassName={t ? FONT.name : 'font-serif'}
            />
          </div>
        </Swing>
      </motion.div>

      <motion.div
        className="mx-[72px] mb-[72px] mt-[60px] flex flex-1 flex-col items-center"
        exit={{ opacity: 0, y: -24, transition: { duration: TEXT_EXIT, ease: easings.inOut } }}
      >
        <Tag
          delay={tl.steps.tag.start}
          duration={tl.steps.tag.duration}
          tone={t ? undefined : 'green'}
          style={tagStyle(t)}
          className={cn(
            'rounded-[12px] px-[24px] py-[10px] text-[28px] uppercase',
            t ? FONT.label : 'font-mono',
          )}
        >
          {nominee.title} · uge {nominee.week}
        </Tag>
        <div className="flex w-full flex-1 items-center justify-center">
          <GiftTags
            texts={nominee.votes}
            start={tl.steps.text.start}
            fontSize={textSize}
            align="center"
          />
        </div>
      </motion.div>
    </div>
  );
}

export const julekort = defineAnimation({
  id: 'jul-julekort',
  name: 'Julekort',
  group: 'Jul',
  timeline: julekortTimeline,
  Component: JulekortCard,
  Scene: snowScene(colors.green, { lights: true }),
});
