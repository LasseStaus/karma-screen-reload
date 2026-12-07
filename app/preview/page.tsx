'use client';

import {
  animations,
  DEFAULT_ANIMATION_ID,
  getAnimation,
  groupAnimations,
} from '@/animations/registry';
import { SlidePlayer } from '@/app/components/Slideshow';
import TvCanvas, { TV_HEIGHT, TV_WIDTH } from '@/app/components/TvCanvas';
import { useNominees, type DataSource } from '@/lib/nominees';
import { shuffleRound } from '@/lib/shuffle';
import { cn } from '@/lib/utils';
import { motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { CardQueue, MAX_QUEUE } from './CardQueue';
import { Field, focusRing, Kbd, ResizeHandle, Segmented, Select, Switch } from './ui';

type AfterDone = 'replay' | 'next' | 'hold';
type Mode = 'single' | 'multi';
type Playback = 'sequence' | 'random' | 'together';
type Theme = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'karma-preview-animation';
const QUEUE_KEY = 'karma-preview-queue';
const MODE_KEY = 'karma-preview-mode';
const THEME_KEY = 'karma-preview-theme';
const FRAME_KEY = 'karma-preview-tv-frame';
const WIDTH_KEY = 'karma-preview-sidebar-width';
const PLAYBACK_KEY = 'karma-preview-playback';

const SIDEBAR_DEFAULT = 320;
const SIDEBAR_MIN = 260;
const SIDEBAR_MAX_RATIO = 0.3;

export default function Preview() {
  const [mode, setMode] = useState<Mode>('single');
  const [animationId, setAnimationId] = useState(DEFAULT_ANIMATION_ID);
  const [queue, setQueue] = useState<string[]>([DEFAULT_ANIMATION_ID]);
  const [activeId, setActiveId] = useState(DEFAULT_ANIMATION_ID);
  const [exiting, setExiting] = useState(false);
  const [playback, setPlayback] = useState<Playback>('sequence');
  const [done, setDone] = useState<string[]>([]);
  const [round, setRound] = useState<string[]>([]);
  const [source, setSource] = useState<DataSource>('live');
  const [index, setIndex] = useState(0);
  const [afterDone, setAfterDone] = useState<AfterDone>('next');
  const [replay, setReplay] = useState(0);
  const [theme, setTheme] = useState<Theme>('system');
  const [tvFrame, setTvFrame] = useState(true);
  const [sidebarWidth, setSidebarWidth] = useState(SIDEBAR_DEFAULT);
  const [sidebarMax, setSidebarMax] = useState(SIDEBAR_DEFAULT);

  useEffect(() => {
    const update = () =>
      setSidebarMax(Math.max(SIDEBAR_MIN, window.innerWidth * SIDEBAR_MAX_RATIO));
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setAnimationId(stored);
      const storedQueue = JSON.parse(localStorage.getItem(QUEUE_KEY) ?? '[]');
      if (Array.isArray(storedQueue) && storedQueue.length) {
        setQueue(storedQueue);
        setActiveId(storedQueue[0]);
      }
      if (localStorage.getItem(MODE_KEY) === 'multi') setMode('multi');
      const storedPlayback = localStorage.getItem(PLAYBACK_KEY);
      if (storedPlayback === 'together') setPlayback('together');
      if (storedPlayback === 'random') {
        setPlayback('random');
        const order = shuffleRound(
          Array.isArray(storedQueue) && storedQueue.length ? storedQueue : [DEFAULT_ANIMATION_ID],
        );
        setActiveId(order[0]);
        setRound(order.slice(1));
      }
      const storedTheme = localStorage.getItem(THEME_KEY);
      if (storedTheme === 'light' || storedTheme === 'dark') setTheme(storedTheme);
      if (localStorage.getItem(FRAME_KEY) === 'off') setTvFrame(false);
      const storedWidth = Number(localStorage.getItem(WIDTH_KEY));
      if (storedWidth) setSidebarWidth(storedWidth);
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, animationId);
      localStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
      localStorage.setItem(MODE_KEY, mode);
      localStorage.setItem(PLAYBACK_KEY, playback);
      localStorage.setItem(THEME_KEY, theme);
      localStorage.setItem(FRAME_KEY, tvFrame ? 'on' : 'off');
      localStorage.setItem(WIDTH_KEY, String(Math.round(sidebarWidth)));
    } catch {}
  }, [animationId, queue, mode, playback, theme, tvFrame, sidebarWidth]);

  const resizeSidebar = (width: number) =>
    setSidebarWidth(Math.min(Math.max(width, SIDEBAR_MIN), sidebarMax));

  const multi = mode === 'multi';
  const together = multi && playback === 'together';
  const random = multi && playback === 'random';
  const currentId = multi ? (queue.includes(activeId) ? activeId : queue[0]) : animationId;
  const { nominees, error } = useNominees(source);
  const animation = getAnimation(currentId);
  const nominee = nominees?.length ? nominees[index % nominees.length] : null;
  const timeline = useMemo(
    () => (nominee ? animation.timeline(nominee) : null),
    [animation, nominee],
  );
  const slideKey = `${currentId}-${source}-${index}-${replay}`;

  const restart = (id = currentId) => {
    setActiveId(id);
    setExiting(false);
    setDone([]);
    setReplay((r) => r + 1);
  };
  const startRound = (notFirst?: string) => {
    const order = shuffleRound(queue, notFirst);
    setRound(order.slice(1));
    restart(order[0]);
  };
  const changePlayback = (next: Playback) => {
    setPlayback(next);
    if (next === 'random') startRound();
    else restart(queue[0]);
  };

  useEffect(() => {
    if (!together || queue.some((id) => !done.includes(id))) return;
    setDone([]);
    if (afterDone === 'hold') return;
    if (afterDone === 'next') setIndex((i) => i + 1);
    setReplay((r) => r + 1);
  }, [together, done, queue, afterDone]);
  const stepQueue = (delta: number) => {
    if (random && delta > 0) {
      if (!round.length) return startRound(currentId);
      setRound(round.slice(1));
      return restart(round[0]);
    }
    const i = queue.indexOf(currentId);
    restart(queue[(i + delta + queue.length) % queue.length]);
  };
  const changeMode = (next: Mode) => {
    if (next === 'multi' && !queue.includes(animationId))
      setQueue([animationId, ...queue].slice(0, MAX_QUEUE));
    if (next === 'single') setAnimationId(currentId);
    setMode(next);
    restart(next === 'multi' ? animationId : currentId);
  };
  const changeQueue = (next: string[]) => {
    setQueue(next);
    setRound(round.filter((id) => next.includes(id)));
    if (!next.includes(currentId)) restart(next[0]);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target instanceof HTMLElement ? e.target : null;
      if (target?.closest('select, input, textarea, [role="separator"], [data-keyboard-owner]'))
        return;
      if (e.key === ' ' && target?.closest('button, summary, a')) return;
      const step = (delta: number) => {
        if (multi) return stepQueue(delta);
        const i = animations.findIndex((a) => a.id === animation.id);
        setAnimationId(animations[(i + delta + animations.length) % animations.length].id);
      };
      if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'ArrowDown') setIndex((i) => i + 1);
      else if (e.key === 'ArrowUp') setIndex((i) => Math.max(0, i - 1));
      else if ((e.key === ' ' || e.key === 'r') && multi) restart();
      else if (e.key === ' ' || e.key === 'r') setReplay((r) => r + 1);
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const onDone = multi
    ? afterDone === 'hold'
      ? undefined
      : () => setExiting(true)
    : afterDone === 'replay'
      ? () => setReplay((r) => r + 1)
      : afterDone === 'next'
        ? () => setIndex((i) => i + 1)
        : undefined;

  const onExitComplete = (id: string) => {
    if (id !== currentId || !exiting) return;
    if (afterDone === 'next') setIndex((i) => i + 1);
    stepQueue(1);
  };

  return (
    <main
      lang="da"
      data-theme={theme === 'system' ? undefined : theme}
      className="preview-ui grid h-screen grid-rows-[minmax(0,1fr)] bg-ui-bg text-ui-fg"
      style={{
        gridTemplateColumns: `clamp(${SIDEBAR_MIN}px, ${sidebarWidth}px, ${SIDEBAR_MAX_RATIO * 100}vw) minmax(0, 1fr)`,
      }}
    >
      <aside
        aria-label="Indstillinger"
        className="relative min-w-0 border-r border-ui-border text-[14px] leading-normal"
      >
        <div className="h-full space-y-[20px] overflow-y-auto p-[20px]">
          <header className="flex flex-wrap items-center justify-between gap-[10px]">
            <h1 className="text-[18px] font-bold">Karma · Forhåndsvisning</h1>
            <Segmented
              label="Tema"
              size="sm"
              value={theme}
              onChange={setTheme}
              options={[
                { value: 'system', label: 'Auto' },
                { value: 'light', label: 'Lys' },
                { value: 'dark', label: 'Mørk' },
              ]}
            />
          </header>

          <Segmented
            label="Visning"
            value={mode}
            onChange={changeMode}
            options={[
              { value: 'single', label: 'Ét kort' },
              { value: 'multi', label: 'Flere kort' },
            ]}
          />

          <Switch label="Vis TV-ramme" checked={tvFrame} onChange={setTvFrame} />

          {multi ? (
            <>
              <Segmented
                label="Afspilning"
                value={playback}
                onChange={changePlayback}
                options={[
                  { value: 'sequence', label: 'Én ad gangen' },
                  { value: 'random', label: 'Tilfældig' },
                  { value: 'together', label: 'Alle samtidig' },
                ]}
              />
              <CardQueue
                queue={queue}
                activeId={together ? '' : currentId}
                onChange={changeQueue}
              />
            </>
          ) : (
            <Field label="Animation">
              <Select value={animation.id} onChange={(e) => setAnimationId(e.target.value)}>
                {groupAnimations().map(([group, list]) => (
                  <optgroup key={group} label={group}>
                    {list.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </Select>
            </Field>
          )}

          <Field label="Data">
            <Select
              value={source}
              onChange={(e) => {
                setSource(e.target.value as DataSource);
                setIndex(0);
              }}
            >
              <option value="test">Testdata</option>
              <option value="live">Live (latestKings)</option>
            </Select>
          </Field>
          {error && (
            <p role="alert" className="text-[13px] text-ui-danger">
              Fejl: {error}
            </p>
          )}

          <Field label="Nominee">
            <Select
              value={nominees?.length ? index % nominees.length : 0}
              onChange={(e) => setIndex(Number(e.target.value))}
              disabled={!nominees?.length}
            >
              {nominees?.map((n, i) => (
                <option key={`${n.user_id}-${i}`} value={i}>
                  {n.full_name} · uge {n.week} · {n.votes.length} stemmer
                </option>
              ))}
            </Select>
          </Field>

          <div className="flex items-center gap-[12px]">
            <button
              type="button"
              className={cn(
                'h-[34px] shrink-0 rounded-[6px] bg-ui-accent px-[14px] text-[14px] font-bold text-black hover:brightness-95',
                focusRing,
              )}
              onClick={() => (multi ? restart(queue[0]) : setReplay((r) => r + 1))}
            >
              Replay
            </button>
            <Select
              aria-label="Når animationen er færdig"
              value={afterDone}
              onChange={(e) => setAfterDone(e.target.value as AfterDone)}
            >
              <option value="replay">{multi ? 'Samme nominee' : 'Loop samme'}</option>
              <option value="next">Næste nominee</option>
              <option value="hold">Stop</option>
            </Select>
          </div>
          <p className="flex flex-wrap items-center gap-x-[6px] gap-y-[4px] text-[12px] text-ui-subtle">
            <Kbd>←</Kbd>
            <Kbd>→</Kbd>
            <span>{multi ? 'forrige/næste kort' : 'animation'}</span>
            <span aria-hidden>·</span>
            <Kbd>↑</Kbd>
            <Kbd>↓</Kbd>
            <span>nominee</span>
            <span aria-hidden>·</span>
            <Kbd>mellemrum</Kbd>
            <span>replay</span>
          </p>

          {timeline && (
            <section aria-label="Timeline" className="space-y-[8px]">
              <div className="flex justify-between gap-[8px] text-[12px] font-medium text-ui-muted">
                <span className="truncate">Timeline{multi ? ` · ${animation.name}` : ''}</span>
                <span className="shrink-0">
                  {timeline.end.toFixed(1)}s animation · {timeline.duration.toFixed(1)}s i alt
                </span>
              </div>
              <ul className="relative space-y-[4px]">
                {Object.entries(timeline.steps).map(([key, span]) => (
                  <li key={key} className="grid grid-cols-[72px_1fr] items-center gap-[8px]">
                    <span className="truncate text-[12px] text-ui-muted">{key}</span>
                    <div className="relative h-[14px] rounded-[3px] bg-ui-track">
                      <div
                        role="img"
                        aria-label={`${span.start.toFixed(2)} til ${span.end.toFixed(2)} sekunder`}
                        className="absolute inset-y-0 rounded-[3px] bg-ui-accent"
                        style={{
                          left: `${(span.start / timeline.end) * 100}%`,
                          width: `${Math.max((span.duration / timeline.end) * 100, 1)}%`,
                        }}
                        title={`${span.start.toFixed(2)}s → ${span.end.toFixed(2)}s`}
                      />
                    </div>
                  </li>
                ))}
                <li
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 left-[80px] right-0"
                >
                  <motion.div
                    key={slideKey}
                    className="absolute inset-y-0 w-[2px] bg-ui-fg"
                    initial={{ left: '0%' }}
                    animate={{ left: '100%' }}
                    transition={{ duration: timeline.end, ease: 'linear' }}
                  />
                </li>
              </ul>
            </section>
          )}

          <p className="text-[12px] text-ui-subtle">
            Lærred: {TV_WIDTH}×{TV_HEIGHT}. Prod kan vise en anden animation med{' '}
            <code className="break-all">
              ?animation={multi ? queue.join(',') : animationId}
              {random && '&shuffle'}
            </code>
            .
          </p>

          {nominee && (
            <details className="text-[12px]">
              <summary className={cn('rounded-[4px] text-ui-muted hover:text-ui-fg', focusRing)}>
                Data
              </summary>
              <pre className="mt-[8px] whitespace-pre-wrap break-words text-ui-muted">
                {JSON.stringify(nominee, null, 2)}
              </pre>
            </details>
          )}
        </div>

        <ResizeHandle
          value={Math.min(sidebarWidth, sidebarMax)}
          min={SIDEBAR_MIN}
          max={sidebarMax}
          onChange={resizeSidebar}
          onReset={() => setSidebarWidth(SIDEBAR_DEFAULT)}
        />
      </aside>

      {multi ? (
        <div
          className="grid min-h-0 min-w-0 grid-rows-[minmax(0,1fr)] gap-[16px] p-[16px]"
          style={{ gridTemplateColumns: `repeat(${queue.length}, minmax(0, 1fr))` }}
        >
          {queue.map((id, i) => {
            const active = together || id === currentId;
            return (
              <div key={id} className="flex min-h-0 flex-col">
                <p
                  className={cn(
                    'px-[4px] pb-[6px] text-[13px]',
                    active ? 'font-medium text-ui-accent-text' : 'text-ui-subtle',
                  )}
                  aria-current={active ? 'true' : undefined}
                >
                  {i + 1} · {getAnimation(id).name}
                </p>
                <div
                  className={cn(
                    'min-h-0 flex-1 transition-opacity duration-500',
                    !active && 'opacity-40',
                  )}
                >
                  <TvCanvas className="bg-ui-stage" frame={tvFrame}>
                    {nominee && (
                      <SlidePlayer
                        slideKey={slideKey}
                        show={together || (active && !exiting)}
                        animation={getAnimation(id)}
                        nominee={nominee}
                        onDone={
                          together
                            ? () => setDone((d) => (d.includes(id) ? d : [...d, id]))
                            : active
                              ? onDone
                              : undefined
                        }
                        onExitComplete={() => onExitComplete(id)}
                      />
                    )}
                  </TvCanvas>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <TvCanvas className="bg-ui-stage" frame={tvFrame}>
          {nominee && (
            <SlidePlayer
              slideKey={slideKey}
              animation={animation}
              nominee={nominee}
              onDone={onDone}
            />
          )}
        </TvCanvas>
      )}
    </main>
  );
}
