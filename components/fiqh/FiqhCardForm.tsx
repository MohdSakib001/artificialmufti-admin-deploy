"use client";

import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Alert from "@/components/ui/Alert";
import Button from "@/components/ui/Button";
import { useFiqhCardForm } from "@/hooks/fiqh/useFiqhCardForm";
import { FiqhCard, FiqhCategory, FiqhRuling } from "@/services/fiqh/fiqh.types";

interface FiqhCardFormProps {
  card: FiqhCard | null;
  categories: FiqhCategory[];
  rulings: FiqhRuling[];
  onSaved: (card: FiqhCard) => void;
}

const SELECT_CLASS =
  "w-full rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-foreground";

export default function FiqhCardForm({ card, categories, rulings, onSaved }: FiqhCardFormProps) {
  const {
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
    dismissBanner,
    isSubmitting,
    handleSubmit,
    isEditing,
    alreadyNotified,
  } = useFiqhCardForm({ card, onSaved });

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {banner && <Alert variant={banner.variant} message={banner.message} onDismiss={dismissBanner} />}

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="fiqh-category" className="text-sm font-medium text-foreground">
            Category
          </label>
          <select
            id="fiqh-category"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className={SELECT_CLASS}
          >
            <option value="">Select…</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
          {fieldErrors.category_id && <p className="text-xs text-danger">{fieldErrors.category_id}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="fiqh-ruling" className="text-sm font-medium text-foreground">
            Ruling
          </label>
          <select
            id="fiqh-ruling"
            value={rulingId}
            onChange={(e) => setRulingId(e.target.value)}
            className={SELECT_CLASS}
          >
            <option value="">Select…</option>
            {rulings.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>
          {fieldErrors.ruling_id && <p className="text-xs text-danger">{fieldErrors.ruling_id}</p>}
        </div>
      </div>

      <Input
        label="Question"
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        placeholder="Can I pray while wearing shoes?"
        error={fieldErrors.question}
      />
      <p className="-mt-2.5 text-xs text-subtle-foreground">
        Also used as the push notification title when this card is announced.
      </p>

      <Textarea
        label="Answer"
        rows={6}
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        error={fieldErrors.answer}
      />
      <p className="-mt-2.5 text-xs text-subtle-foreground">
        Also used as the push notification body, trimmed to 120 characters. Lead with the part that reads well
        alone.
      </p>

      <Input
        label="Madhab"
        value={madhab}
        onChange={(e) => setMadhab(e.target.value)}
        placeholder="All madhabs / Majority opinion / Hanafi…"
      />

      <Textarea
        label="Evidence"
        rows={3}
        value={evidence}
        onChange={(e) => setEvidence(e.target.value)}
        placeholder="The narration or reasoning this ruling rests on."
      />

      <Input
        label="Source"
        value={source}
        onChange={(e) => setSource(e.target.value)}
        placeholder="Who authored or verified this ruling"
      />
      <p className="-mt-2.5 text-xs text-subtle-foreground">
        Attribution. Not shown in the app — it&apos;s the record of who stands behind the ruling.
      </p>

      <Input
        label="Tags"
        value={tags}
        onChange={(e) => setTags(e.target.value)}
        placeholder="prayer, clothing, sunnah"
      />
      <p className="-mt-2.5 text-xs text-subtle-foreground">
        Comma-separated. Searchable alongside the question and answer.
      </p>

      <Input label="Sort order" type="number" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} />

      <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
        <input
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
          className="w-3.5 h-3.5 accent-accent"
        />
        Active
      </label>
      <p className="-mt-2.5 text-xs text-subtle-foreground">
        Inactive cards are invisible in the app and are never announced. Create one inactive to draft and review
        it first — and use this, not delete, to retire a card people have saved.
      </p>

      {!isEditing && (
        <>
          <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
            <input
              type="checkbox"
              checked={notify}
              onChange={(e) => setNotify(e.target.checked)}
              disabled={!isActive}
              className="w-3.5 h-3.5 accent-accent"
            />
            Notify all users
          </label>
          <p className="-mt-2.5 text-xs text-subtle-foreground">
            {isActive
              ? "Sends a push to every device and puts it in their in-app inbox. Happens once, on create — editing this card later never re-notifies."
              : "Unavailable while the card is inactive: announcing a card nobody can open would be a broken notification."}
          </p>
        </>
      )}

      {isEditing && alreadyNotified && (
        <p className="text-xs text-subtle-foreground">
          This card has already been announced. Editing it will not notify anyone again.
        </p>
      )}

      <Button type="submit" disabled={isSubmitting} className="self-start">
        {isSubmitting ? "Saving..." : isEditing ? "Save changes" : "Create card"}
      </Button>
    </form>
  );
}
