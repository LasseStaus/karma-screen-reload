'use client';

import { cn } from '@/lib/utils';
import { useRef, type ReactNode, type SelectHTMLAttributes } from 'react';

export const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ui-ring focus-visible:ring-offset-2 focus-visible:ring-offset-ui-bg';

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative min-w-0 flex-1">
      <select
        className={cn(
          'h-[34px] w-full appearance-none truncate rounded-[6px] border border-ui-control-border bg-ui-control pl-[10px] pr-[30px] text-[14px] text-ui-fg disabled:cursor-not-allowed disabled:opacity-50',
          focusRing,
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <svg
        aria-hidden
        className="pointer-events-none absolute right-[10px] top-1/2 size-[14px] -translate-y-1/2 text-ui-muted"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m7 15 5 5 5-5" />
        <path d="m7 9 5-5 5 5" />
      </svg>
    </div>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block space-y-[6px]">
      <span className="block text-[12px] font-medium text-ui-muted">{label}</span>
      {children}
    </label>
  );
}

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  size = 'md',
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  size?: 'sm' | 'md';
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        'grid rounded-[8px] border border-ui-border bg-ui-track p-[3px]',
        size === 'sm' ? 'text-[12px]' : 'text-[13px]',
      )}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          className={cn(
            'rounded-[6px] px-[8px] font-medium transition-colors',
            size === 'sm' ? 'py-[3px]' : 'py-[6px]',
            value === o.value
              ? 'bg-ui-selected text-ui-selected-fg'
              : 'text-ui-muted hover:bg-ui-hover hover:text-ui-fg',
            focusRing,
          )}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Switch({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={cn(
        'flex w-full items-center justify-between gap-[12px] rounded-[6px] text-[14px]',
        focusRing,
      )}
    >
      <span>{label}</span>
      <span
        aria-hidden
        className={cn(
          'relative h-[20px] w-[36px] shrink-0 rounded-full border transition-colors',
          checked ? 'border-ui-selected bg-ui-selected' : 'border-ui-control-border bg-ui-track',
        )}
      >
        <span
          className={cn(
            'absolute top-[2px] size-[14px] rounded-full transition-[left,background-color]',
            checked ? 'left-[18px] bg-ui-selected-fg' : 'left-[2px] bg-ui-muted',
          )}
        />
      </span>
    </button>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-[4px] border border-ui-border bg-ui-track px-[4px] font-sans text-[11px] text-ui-muted">
      {children}
    </kbd>
  );
}

export function ResizeHandle({
  value,
  min,
  max,
  onChange,
  onReset,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (width: number) => void;
  onReset: () => void;
}) {
  const dragging = useRef(false);

  const end = () => {
    dragging.current = false;
    document.body.style.removeProperty('cursor');
    document.body.style.removeProperty('user-select');
  };

  return (
    <div
      role="separator"
      aria-orientation="vertical"
      aria-label="Sidebarens bredde"
      aria-valuenow={Math.round(value)}
      aria-valuemin={min}
      aria-valuemax={Math.round(max)}
      tabIndex={0}
      title="Træk for at ændre bredden · dobbeltklik for at nulstille"
      className={cn(
        'group absolute inset-y-0 right-[-6px] z-20 flex w-[12px] cursor-col-resize touch-none justify-center',
        focusRing,
      )}
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        dragging.current = true;
        document.body.style.cursor = 'col-resize';
        document.body.style.userSelect = 'none';
      }}
      onPointerMove={(e) => dragging.current && onChange(e.clientX)}
      onPointerUp={end}
      onPointerCancel={end}
      onDoubleClick={onReset}
      onKeyDown={(e) => {
        const step = e.shiftKey ? 64 : 16;
        if (e.key === 'ArrowLeft') onChange(value - step);
        else if (e.key === 'ArrowRight') onChange(value + step);
        else if (e.key === 'Home') onChange(min);
        else if (e.key === 'End') onChange(max);
        else return;
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      <div className="h-full w-[1px] bg-ui-border transition-[width,background-color] group-hover:w-[3px] group-hover:bg-ui-subtle group-focus-visible:w-[3px] group-focus-visible:bg-ui-accent group-active:w-[3px] group-active:bg-ui-accent" />
    </div>
  );
}
