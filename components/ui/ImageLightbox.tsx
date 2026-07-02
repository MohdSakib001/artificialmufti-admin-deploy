"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

interface ImageLightboxProps {
  src: string | null;
  alt?: string;
  onClose: () => void;
}

const TRANSITION_MS = 150;

export default function ImageLightbox({ src, alt = "", onClose }: ImageLightboxProps) {
  const [shouldRender, setShouldRender] = useState(Boolean(src));
  const [visible, setVisible] = useState(false);
  const [renderSrc, setRenderSrc] = useState(src);

  useEffect(() => {
    if (src) {
      setRenderSrc(src);
      setShouldRender(true);
      const raf = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(raf);
    }

    setVisible(false);
    const timeout = setTimeout(() => setShouldRender(false), TRANSITION_MS);
    return () => clearTimeout(timeout);
  }, [src]);

  useEffect(() => {
    if (!src) return;

    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [src, onClose]);

  if (!shouldRender || !renderSrc) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className={`absolute inset-0 bg-black/70 transition-opacity duration-150 ${visible ? "opacity-100" : "opacity-0"}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={alt || "Image preview"}
        className={`relative w-[90vw] h-[90vh] max-w-4xl transition-all duration-150 ${
          visible ? "opacity-100 scale-100" : "opacity-0 scale-95"
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close image preview"
          className="absolute -top-3 -right-3 z-10 p-1.5 rounded-full bg-surface border border-border text-foreground hover:bg-surface-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <Image
          key={renderSrc}
          src={renderSrc}
          alt={alt}
          fill
          unoptimized
          className="rounded-lg object-contain"
        />
      </div>
    </div>
  );
}
