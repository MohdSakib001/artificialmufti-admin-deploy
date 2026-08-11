"use client";

import { FormEvent, useEffect, useState } from "react";
import { FiqhService } from "@/services/fiqh/fiqh.service";
import { CreatedFiqhCard, CreateFiqhCardPayload, FiqhCard } from "@/services/fiqh/fiqh.types";

interface FieldErrors {
  category_id?: string;
  ruling_id?: string;
  question?: string;
  answer?: string;
}

interface Banner {
  variant: "success" | "error";
  message: string;
}

interface Options {
  card: FiqhCard | null;
  onSaved: (card: FiqhCard) => void;
}

export function useFiqhCardForm({ card, onSaved }: Options) {
  const [categoryId, setCategoryId] = useState(card?.category_id ?? "");
  const [rulingId, setRulingId] = useState(card?.ruling_id ?? "");
  const [question, setQuestion] = useState(card?.question ?? "");
  const [answer, setAnswer] = useState(card?.answer ?? "");
  const [madhab, setMadhab] = useState(card?.madhab ?? "");
  const [evidence, setEvidence] = useState(card?.evidence ?? "");
  const [source, setSource] = useState(card?.source ?? "");
  const [tags, setTags] = useState((card?.tags ?? []).join(", "));
  const [isActive, setIsActive] = useState(card?.is_active ?? true);
  const [sortOrder, setSortOrder] = useState(String(card?.sort_order ?? 0));
  // Pre-checked: creating a card announces it. Only ever read on create.
  const [notify, setNotify] = useState(true);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [banner, setBanner] = useState<Banner | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // The drawer reuses this component across rows, so every field has to reset.
  useEffect(() => {
    setCategoryId(card?.category_id ?? "");
    setRulingId(card?.ruling_id ?? "");
    setQuestion(card?.question ?? "");
    setAnswer(card?.answer ?? "");
    setMadhab(card?.madhab ?? "");
    setEvidence(card?.evidence ?? "");
    setSource(card?.source ?? "");
    setTags((card?.tags ?? []).join(", "));
    setIsActive(card?.is_active ?? true);
    setSortOrder(String(card?.sort_order ?? 0));
    setNotify(true);
    setFieldErrors({});
    setBanner(null);
  }, [card]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBanner(null);

    const errors: FieldErrors = {};
    if (!categoryId) errors.category_id = "Pick a category";
    if (!rulingId) errors.ruling_id = "Pick a ruling";
    if (!question.trim()) errors.question = "Question is required";
    if (!answer.trim()) errors.answer = "Answer is required";
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);

    const parsedTags = tags
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    const base = {
      category_id: categoryId,
      ruling_id: rulingId,
      question: question.trim(),
      answer: answer.trim(),
      madhab: madhab.trim() || undefined,
      evidence: evidence.trim() || undefined,
      source: source.trim() || undefined,
      tags: parsedTags,
      is_active: isActive,
      sort_order: Number(sortOrder) || 0,
    };

    const response = card
      ? await FiqhService.updateCard(card.id, base)
      : await FiqhService.createCard({ ...base, notify } as CreateFiqhCardPayload);

    setIsSubmitting(false);

    if (response.success && response.data) {
      setBanner({ variant: "success", message: successMessage(card, response.data) });
      onSaved(response.data);
    } else {
      setBanner({ variant: "error", message: response.error ?? "Failed to save card" });
    }
  };

  return {
    categoryId,
    setCategoryId,
    rulingId,
    setRulingId,
    question,
    setQuestion,
    answer,
    setAnswer,
    madhab,
    setMadhab,
    evidence,
    setEvidence,
    source,
    setSource,
    tags,
    setTags,
    isActive,
    setIsActive,
    sortOrder,
    setSortOrder,
    notify,
    setNotify,
    fieldErrors,
    banner,
    dismissBanner: () => setBanner(null),
    isSubmitting,
    handleSubmit,
    isEditing: Boolean(card),
    /** An already-announced card can never be announced again — see notified_at. */
    alreadyNotified: Boolean(card?.notified_at),
  };
}

/**
 * Reports the reach when a create announced, so the admin knows the push actually
 * went somewhere rather than silently no-opping on a Firebase misconfiguration.
 */
function successMessage(card: FiqhCard | null, saved: FiqhCard | CreatedFiqhCard) {
  if (card) return "Card updated";

  const targeted = (saved as CreatedFiqhCard).notified?.targeted;
  if (typeof targeted === "number") {
    return `Card created and announced to ${targeted.toLocaleString()} device(s)`;
  }
  return "Card created";
}
