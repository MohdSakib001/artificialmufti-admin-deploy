"use client";

import { useState } from "react";
import IconButton from "./IconButton";
import { ClipboardIcon, CheckIcon } from "./icons";

interface CopyButtonProps {
  value: string;
  label?: string;
  className?: string;
}

const COPIED_RESET_MS = 1500;

export default function CopyButton({ value, label = "Copy", className = "" }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleClick = async (event: React.MouseEvent) => {
    // These buttons always sit inside a clickable row/card — stop the click from
    // also triggering that row's onClick (e.g. opening the edit drawer).
    event.stopPropagation();

    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), COPIED_RESET_MS);
    } catch {
      // Clipboard API can be unavailable (e.g. insecure context) — silently no-op.
    }
  };

  return (
    <IconButton label={copied ? "Copied!" : label} onClick={handleClick} className={className}>
      {copied ? <CheckIcon className="w-3.5 h-3.5 text-success-foreground" /> : <ClipboardIcon className="w-3.5 h-3.5" />}
    </IconButton>
  );
}
