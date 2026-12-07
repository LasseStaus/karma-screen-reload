'use client';

import type { KarmaAnimation } from '@/animations/types';
import { usePreloadedImages } from '@/lib/preload';
import { shuffleRound } from '@/lib/shuffle';
import type { KarmaNominee } from '@/types';
import { AnimatePresence } from 'motion/react';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';

type SlideProps = {
  animation: KarmaAnimation;
  nominee: KarmaNominee;
  onDone?: () => void;
};

function Slide({ animation, nominee, onDone }: SlideProps) {
  const timeline = useMemo(() => animation.timeline(nominee), [animation, nominee]);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    const id = setTimeout(() => onDoneRef.current?.(), timeline.duration * 1000);
    return () => clearTimeout(id);
  }, [timeline]);

  return <animation.Component nominee={nominee} timeline={timeline} />;
}

type SlidePlayerProps = SlideProps & {
  slideKey: string | number;
  show?: boolean;
  onExitComplete?: () => void;
};

export function SlidePlayer({ slideKey, show = true, onExitComplete, ...props }: SlidePlayerProps) {
  const Scene = props.animation.Scene ?? Fragment;
  return (
    <Scene>
      <AnimatePresence mode="wait" onExitComplete={onExitComplete}>
        {show && <Slide key={slideKey} {...props} />}
      </AnimatePresence>
    </Scene>
  );
}

type SlideshowProps = {
  animations: KarmaAnimation[];
  nominees: KarmaNominee[];
  shuffle?: boolean;
};

export default function Slideshow({ animations, nominees, shuffle = false }: SlideshowProps) {
  const [step, setStep] = useState(0);
  const [round, setRound] = useState(() => (shuffle ? shuffleRound(animations) : animations));
  const ready = usePreloadedImages(nominees.map((n) => n.avatar_url));
  const nominee = nominees[step % nominees.length];
  const position = step % round.length;
  const animation = round[position];

  const next = () => {
    if (shuffle && position === round.length - 1)
      setRound(shuffleRound(animations, round[position]));
    setStep((s) => s + 1);
  };

  if (!ready) return null;

  return <SlidePlayer slideKey={step} animation={animation} nominee={nominee} onDone={next} />;
}
