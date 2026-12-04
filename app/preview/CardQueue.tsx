'use client';

import { getAnimation, groupAnimations } from '@/animations/registry';
import { cn } from '@/lib/utils';
import { Reorder } from 'motion/react';
import { useRef } from 'react';
import { focusRing, Select } from './ui';

export const MAX_QUEUE = 5;

type Props = {
  queue: string[];
  activeId: string;
  onChange: (queue: string[]) => void;
};

export function CardQueue({ queue, activeId, onChange }: Props) {
  const listRef = useRef<HTMLUListElement>(null);
  const available = groupAnimations()
    .map(([group, list]) => [group, list.filter((a) => !queue.includes(a.id))] as const)
    .filter(([, list]) => list.length);

  const move = (from: number, to: number) => {
    if (to < 0 || to >= queue.length) return;
    const next = [...queue];
    next.splice(to, 0, next.splice(from, 1)[0]);
    onChange(next);
    requestAnimationFrame(() =>
      listRef.current?.querySelectorAll<HTMLElement>('[data-keyboard-owner]')[to]?.focus(),
    );
  };

  return (
    <div className="space-y-[8px]">
      <Reorder.Group
        ref={listRef}
        axis="y"
        values={queue}
        onReorder={onChange}
        aria-label="Kort i rækkefølge"
        className="space-y-[6px]"
      >
        {queue.map((id, i) => {
          const name = getAnimation(id).name;
          return (
            <Reorder.Item
              key={id}
              value={id}
              tabIndex={0}
              data-keyboard-owner
              aria-label={`${i + 1}. ${name}`}
              aria-current={id === activeId ? 'true' : undefined}
              onKeyDown={(e: React.KeyboardEvent<HTMLLIElement>) => {
                if (e.target !== e.currentTarget) return;
                if (e.key === 'ArrowUp') move(i, i - 1);
                else if (e.key === 'ArrowDown') move(i, i + 1);
                else if ((e.key === 'Delete' || e.key === 'Backspace') && queue.length > 1)
                  onChange(queue.filter((x) => x !== id));
                else return;
                e.preventDefault();
              }}
              className={cn(
                'flex cursor-grab touch-none items-center gap-[10px] rounded-[6px] border bg-ui-control px-[10px] py-[6px] active:cursor-grabbing',
                id === activeId ? 'border-ui-accent-text' : 'border-ui-control-border',
                focusRing,
              )}
            >
              <span aria-hidden className="select-none text-ui-subtle">
                ⋮⋮
              </span>
              <span aria-hidden className="w-[14px] text-[12px] text-ui-muted">
                {i + 1}
              </span>
              <span className="flex-1 truncate">{name}</span>
              {queue.length > 1 && (
                <button
                  type="button"
                  className={cn(
                    '-my-[4px] -mr-[6px] flex size-[28px] shrink-0 items-center justify-center rounded-[6px] text-[20px] leading-none text-ui-muted hover:bg-ui-hover hover:text-ui-fg',
                    focusRing,
                  )}
                  aria-label={`Fjern ${name}`}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => onChange(queue.filter((x) => x !== id))}
                >
                  <span aria-hidden>×</span>
                </button>
              )}
            </Reorder.Item>
          );
        })}
      </Reorder.Group>

      {queue.length < MAX_QUEUE && (
        <Select
          aria-label="Tilføj kort"
          className="border-dashed bg-transparent text-ui-muted"
          value=""
          onChange={(e) => e.target.value && onChange([...queue, e.target.value])}
        >
          <option value="">+ Tilføj kort …</option>
          {available.map(([group, list]) => (
            <optgroup key={group} label={group}>
              {list.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </optgroup>
          ))}
        </Select>
      )}
      <p className="text-[12px] text-ui-subtle">
        Træk for at ændre rækkefølgen, eller vælg et kort og brug pil op/ned. Kortene spiller efter
        tur, ligesom på TV&apos;et.
      </p>
    </div>
  );
}
