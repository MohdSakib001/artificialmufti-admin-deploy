"use client";

import { useEffect, useState } from "react";
import { AppConfigService } from "@/services/app-config/app-config.service";
import { MIN_BUILD_KEYS } from "@/services/app-config/app-config.types";

interface Banner {
  variant: "success" | "error";
  message: string;
}

// A build number is a non-negative integer (versionCode / CFBundleVersion). 0
// means "no floor" → the gate is off for that platform.
function toBuildString(value: unknown): string {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? String(Math.trunc(n)) : "0";
}

function validate(value: string): string | undefined {
  if (value.trim() === "") return "Required (use 0 to disable)";
  const n = Number(value);
  if (!Number.isInteger(n) || n < 0) return "Must be a whole number ≥ 0";
  return undefined;
}

/**
 * Loads the two min-build config values, tracks edits, and saves them back.
 *
 * Kept deliberately small: this is the one lever that force-updates the app, so
 * the surface is two integers and a save — no partial/optimistic state to get
 * subtly wrong.
 */
export function useForceUpdateSettings() {
  const [android, setAndroid] = useState("0");
  const [ios, setIos] = useState("0");
  // The last-saved values, so we can show a dirty state and confirm before writing.
  const [savedAndroid, setSavedAndroid] = useState("0");
  const [savedIos, setSavedIos] = useState("0");

  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [banner, setBanner] = useState<Banner | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await AppConfigService.getAll();
      if (cancelled) return;
      if (res.success && res.data) {
        const a = toBuildString(res.data[MIN_BUILD_KEYS.android]);
        const i = toBuildString(res.data[MIN_BUILD_KEYS.ios]);
        setAndroid(a);
        setIos(i);
        setSavedAndroid(a);
        setSavedIos(i);
      } else {
        setBanner({ variant: "error", message: res.error ?? "Couldn't load config." });
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const androidError = validate(android);
  const iosError = validate(ios);
  const hasErrors = Boolean(androidError || iosError);
  const isDirty = android !== savedAndroid || ios !== savedIos;

  const save = async () => {
    setConfirmOpen(false);
    if (hasErrors) return;

    setIsSaving(true);
    setBanner(null);

    const [aRes, iRes] = await Promise.all([
      AppConfigService.setConfig(MIN_BUILD_KEYS.android, Number(android)),
      AppConfigService.setConfig(MIN_BUILD_KEYS.ios, Number(ios)),
    ]);

    setIsSaving(false);

    if (aRes.success && iRes.success) {
      setSavedAndroid(android);
      setSavedIos(ios);
      setBanner({ variant: "success", message: "Minimum builds saved. The change is live within ~5 minutes (server cache)." });
    } else {
      setBanner({ variant: "error", message: aRes.error ?? iRes.error ?? "Couldn't save config." });
    }
  };

  return {
    android,
    ios,
    setAndroid,
    setIos,
    androidError,
    iosError,
    hasErrors,
    isDirty,
    loading,
    isSaving,
    banner,
    dismissBanner: () => setBanner(null),
    confirmOpen,
    openConfirm: () => setConfirmOpen(true),
    closeConfirm: () => setConfirmOpen(false),
    save,
  };
}
