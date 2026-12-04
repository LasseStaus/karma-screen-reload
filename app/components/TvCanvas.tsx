'use client';

import { cn } from '@/lib/utils';
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';

export const TV_WIDTH = 1080;
export const TV_HEIGHT = 1920;

const BEZEL = 22;
const SPEAKER = 180;
const FRAME_GUTTER = 48;

type Props = {
  children: ReactNode;
  className?: string;
  fit?: 'contain' | 'width';
  frame?: boolean;
};

export default function TvCanvas({ children, className, fit = 'contain', frame = false }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ scale: 0, height: TV_HEIGHT });
  const framed = frame && fit === 'contain';
  const outerWidth = framed ? TV_WIDTH + BEZEL * 2 : TV_WIDTH;
  const gutter = framed ? FRAME_GUTTER * 2 : 0;
  const outerHeight = framed ? TV_HEIGHT + BEZEL * 2 + SPEAKER : TV_HEIGHT;

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const { clientWidth: w, clientHeight: h } = el;
      if (fit === 'width') {
        const scale = w / TV_WIDTH;
        setSize({ scale, height: h / scale });
      } else {
        setSize({
          scale: Math.min(w / (outerWidth + gutter), h / (outerHeight + gutter)),
          height: TV_HEIGHT,
        });
      }
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [fit, outerWidth, outerHeight, gutter]);

  const screen = (
    <div
      className="relative overflow-hidden bg-reload-secondary"
      style={{ width: TV_WIDTH, height: size.height }}
    >
      {children}
    </div>
  );

  return (
    <div ref={ref} className={cn('relative w-full h-full overflow-hidden bg-black', className)}>
      <div
        className="absolute left-1/2 top-1/2"
        style={{
          width: outerWidth,
          height: framed ? outerHeight : size.height,
          transform: `translate(-50%, -50%) scale(${size.scale})`,
        }}
      >
        {framed ? (
          <div className="flex flex-col">
            <div
              className="rounded-[18px] bg-[#0c0c0e]"
              style={{
                padding: BEZEL,
                boxShadow: 'inset 0 0 0 2px rgb(255 255 255 / 0.06), 0 30px 60px rgb(0 0 0 / 0.35)',
              }}
            >
              {screen}
            </div>
            <div
              aria-hidden
              className="mx-[6px] rounded-b-[28px] bg-[#1d2747]"
              style={{
                height: SPEAKER,
                backgroundImage:
                  'radial-gradient(circle, rgb(0 0 0 / 0.28) 1.6px, transparent 2px), linear-gradient(to bottom, rgb(0 0 0 / 0.35), transparent 24px)',
                backgroundSize: '9px 9px, 100% 100%',
              }}
            />
          </div>
        ) : (
          screen
        )}
      </div>
    </div>
  );
}
