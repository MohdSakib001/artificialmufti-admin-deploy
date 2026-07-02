"use client";

import { FormEvent, useEffect, useState } from "react";
import { TasbeehSessionService } from "@/services/tasbeeh-sessions/tasbeeh-session.service";
import { TasbeehSession } from "@/services/tasbeeh-sessions/tasbeeh-session.types";

interface FieldErrors {
  user_id?: string;
  name?: string;
  target?: string;
}

interface Banner {
  variant: "success" | "error";
  message: string;
}

interface UseTasbeehSessionFormOptions {
  session: TasbeehSession | null;
  onSaved: (session: TasbeehSession) => void;
}

export function useTasbeehSessionForm({ session, onSaved }: UseTasbeehSessionFormOptions) {
  const [userId, setUserId] = useState<string | null>(session?.user_id ?? null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [name, setName] = useState(session?.name ?? "");
  const [target, setTarget] = useState(session ? String(session.target) : "");
  const [count, setCount] = useState(session ? String(session.count) : "");
  const [cycles, setCycles] = useState(session ? String(session.cycles) : "");
  const [totalTaps, setTotalTaps] = useState(session ? String(session.total_taps) : "");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [banner, setBanner] = useState<Banner | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setUserId(session?.user_id ?? null);
    setUserEmail(null);
    setName(session?.name ?? "");
    setTarget(session ? String(session.target) : "");
    setCount(session ? String(session.count) : "");
    setCycles(session ? String(session.cycles) : "");
    setTotalTaps(session ? String(session.total_taps) : "");
    setFieldErrors({});
    setBanner(null);
  }, [session]);

  const handleUserSelect = (id: string | null, email: string | null) => {
    setUserId(id);
    setUserEmail(email);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBanner(null);

    const errors: FieldErrors = {};
    if (!session && !userId) errors.user_id = "Select a user";
    if (!name.trim()) errors.name = "Name is required";
    if (!target.trim() || Number.isNaN(Number(target))) errors.target = "Target is required";
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);

    const response = session
      ? await TasbeehSessionService.updateSession(session.id, {
          name: name.trim(),
          target: Number(target),
          count: count.trim() ? Number(count) : undefined,
          cycles: cycles.trim() ? Number(cycles) : undefined,
          total_taps: totalTaps.trim() ? Number(totalTaps) : undefined,
        })
      : await TasbeehSessionService.createSession({
          user_id: userId as string,
          name: name.trim(),
          target: Number(target),
          count: count.trim() ? Number(count) : undefined,
          cycles: cycles.trim() ? Number(cycles) : undefined,
          total_taps: totalTaps.trim() ? Number(totalTaps) : undefined,
        });

    setIsSubmitting(false);

    if (response.success && response.data) {
      setBanner({ variant: "success", message: session ? "Session updated" : "Session created" });
      onSaved(response.data);
    } else {
      setBanner({ variant: "error", message: response.error ?? "Failed to save session" });
    }
  };

  return {
    userId,
    userEmail,
    handleUserSelect,
    name,
    setName,
    target,
    setTarget,
    count,
    setCount,
    cycles,
    setCycles,
    totalTaps,
    setTotalTaps,
    fieldErrors,
    banner,
    dismissBanner: () => setBanner(null),
    isSubmitting,
    handleSubmit,
    isEditing: Boolean(session),
  };
}
