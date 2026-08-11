"use client";

import { cloneElement, isValidElement, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

type Side = "top" | "right" | "bottom" | "left";

interface TooltipProps {
  content: React.ReactNode;
  side?: Side;
  disabled?: boolean;
  children: React.ReactElement;
}

const SHOW_DELAY_MS = 300;
const GAP_PX = 8;

const translateBySide: Record<Side, string> = {
  top: "translate(-50%, -100%)",
  bottom: "translate(-50%, 0)",
  left: "translate(-100%, -50%)",
  right: "translate(0, -50%)",
};

export default function Tooltip({ content, side = "top", disabled = false, children }: TooltipProps) {
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const id = useId();

  useEffect(() => {
    if (!mounted) return;
    const raf = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(raf);
  }, [mounted]);

  useEffect(() => () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  }, []);

  if (disabled || !isValidElement(children)) return children;

  const show = () => {
    timeoutRef.current = setTimeout(() => {
      const rect = wrapperRef.current?.getBoundingClientRect();
      if (!rect) return;

      const positions: Record<Side, { top: number; left: number }> = {
        top: { top: rect.top - GAP_PX, left: rect.left + rect.width / 2 },
        bottom: { top: rect.bottom + GAP_PX, left: rect.left + rect.width / 2 },
        left: { top: rect.top + rect.height / 2, left: rect.left - GAP_PX },
        right: { top: rect.top + rect.height / 2, left: rect.right + GAP_PX },
      };

      setCoords(positions[side]);
      setMounted(true);
    }, SHOW_DELAY_MS);
  };

  const hide = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setVisible(false);
    setMounted(false);
  };

  const trigger = cloneElement(children as React.ReactElement<Record<string, unknown>>, {
    "aria-describedby": id,
  });

  return (
    <span ref={wrapperRef} className="block" onMouseEnter={show} onMouseLeave={hide} onFocus={show} onBlur={hide}>
      {trigger}
      {mounted &&
        createPortal(
          <span
            role="tooltip"
            id={id}
            style={{ top: coords.top, left: coords.left, transform: translateBySide[side] }}
            className={`pointer-events-none fixed z-50 whitespace-nowrap rounded-md bg-foreground px-2 py-1 text-xs font-medium text-background shadow-md transition-opacity duration-150 ease-out ${
              visible ? "opacity-100" : "opacity-0"
            }`}
          >
            {content}
          </span>,
          document.body
        )}
    </span>
  );
}
