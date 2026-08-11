import FeedbackPanel from "@/components/feedback/FeedbackPanel";

export default function FeedbackPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-foreground">Feedback</h1>
        <p className="text-xs text-subtle-foreground">
          Ratings and messages from the app&apos;s Rate &amp; Feedback screen. Read-only — there is no reply
          here on purpose; anything needing a conversation belongs in Support tickets.
        </p>
      </div>

      <FeedbackPanel />
    </div>
  );
}
