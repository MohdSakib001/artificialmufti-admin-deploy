"use client";

import { useEffect, useState } from "react";
import { AppConfigService } from "@/services/app-config/app-config.service";
import { TalkToMuftiConfig } from "@/services/app-config/app-config.types";

interface Banner {
  variant: "success" | "error";
  message: string;
}

type FieldErrors = Partial<Record<keyof TalkToMuftiConfig, string>>;

function isWholeNumber(value: number, min: number, max: number) {
  return Number.isInteger(value) && value >= min && value <= max;
}

function validate(config: TalkToMuftiConfig): FieldErrors {
  const errors: FieldErrors = {};
  if (!config.model.trim()) errors.model = "Required";
  if (!config.voiceName.trim()) errors.voiceName = "Required";
  if (!config.systemInstruction.trim()) errors.systemInstruction = "Required";
  if (!isWholeNumber(config.freeDailySessions, 0, 100)) errors.freeDailySessions = "Whole number, 0–100";
  if (config.paidDailySessions !== null && !isWholeNumber(config.paidDailySessions, 0, 1000)) {
    errors.paidDailySessions = "Whole number, 0–1000, or empty for unlimited";
  }
  if (!isWholeNumber(config.maxSessionSeconds, 60, 900)) errors.maxSessionSeconds = "Whole number, 60–900";
  return errors;
}

export function useTalkToMuftiSettings() {
  const [config, setConfig] = useState<TalkToMuftiConfig | null>(null);
  const [saved, setSaved] = useState<TalkToMuftiConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [banner, setBanner] = useState<Banner | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await AppConfigService.getTalkToMufti();
      if (cancelled) return;
      if (res.success && res.data) {
        setConfig(res.data);
        setSaved(res.data);
      } else {
        setBanner({ variant: "error", message: res.error ?? "Couldn't load Talk to Mufti settings." });
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const errors = config ? validate(config) : {};
  const hasErrors = Object.keys(errors).length > 0;
  const isDirty = JSON.stringify(config) !== JSON.stringify(saved);

  const update = <K extends keyof TalkToMuftiConfig>(key: K, value: TalkToMuftiConfig[K]) => {
    setConfig((current) => (current ? { ...current, [key]: value } : current));
  };

  const save = async () => {
    if (!config || hasErrors) return;
    setIsSaving(true);
    setBanner(null);
    const res = await AppConfigService.setTalkToMufti(config);
    setIsSaving(false);
    if (res.success && res.data) {
      setConfig(res.data);
      setSaved(res.data);
      setBanner({ variant: "success", message: "Saved. New sessions use it within ~5 minutes (server cache)." });
    } else {
      setBanner({ variant: "error", message: res.error ?? "Couldn't save Talk to Mufti settings." });
    }
  };

  return {
    config,
    update,
    errors,
    hasErrors,
    isDirty,
    loading,
    isSaving,
    banner,
    dismissBanner: () => setBanner(null),
    reset: () => setConfig(saved),
    save,
  };
}
