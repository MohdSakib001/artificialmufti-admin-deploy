"use client";

import { useLayoutEffect, useRef, useState } from "react";

interface TabItem<T extends string> {
  label: string;
  value: T;
}

interface TabsProps<T extends string> {
  items: TabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

export default function Tabs<T extends string>({ items, value, onChange, className = "" }: TabsProps<T>) {
  const listRef = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      const active = list.querySelector<HTMLElement>('[aria-selected="true"]');
      setPill(active ? { left: active.offsetLeft, width: active.offsetWidth } : null);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, [value, items]);

  return (
    <div
      ref={listRef}
      role="tablist"
      className={`relative inline-flex max-w-full gap-0.5 overflow-x-auto rounded-full border border-border bg-surface p-[3px] [scrollbar-width:none] ${className}`}
    >
      {pill && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-[3px] left-0 rounded-full bg-background shadow-[0_1px_3px_rgb(0_0_0/0.14)] transition-[transform,width] duration-[260ms] ease-out motion-reduce:transition-none"
          style={{ transform: `translateX(${pill.left}px)`, width: pill.width }}
        />
      )}
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.value)}
            className={`relative z-10 whitespace-nowrap rounded-full px-4 py-[7px] text-[13px] transition-colors ${
              active ? "font-semibold text-foreground" : "font-medium text-muted-foreground hover:text-foreground"
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
