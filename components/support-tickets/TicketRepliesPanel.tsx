"use client";

import { useState } from "react";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Textarea from "@/components/ui/Textarea";
import Alert from "@/components/ui/Alert";
import Spinner from "@/components/ui/Spinner";
import { PaperAirplaneIcon } from "@/components/ui/icons";
import { useTicketMessages } from "@/hooks/support-tickets/useTicketMessages";
import { useSendTicketMessage } from "@/hooks/support-tickets/useSendTicketMessage";
import { SupportTicket } from "@/services/support-tickets/support-ticket.types";
import { formatDateTime } from "@/utils/format/date";

interface TicketRepliesPanelProps {
  ticket: SupportTicket;
  onReplySent: () => void;
}

export default function TicketRepliesPanel({ ticket, onReplySent }: TicketRepliesPanelProps) {
  const { messages, hasMore, isLoadingMore, error, loadEarlier } = useTicketMessages({
    ticketNumber: ticket.ticket_number,
    initialMessages: ticket.support_messages,
    initialTotal: ticket.total_messages,
  });

  const { isSending, sendMessage } = useSendTicketMessage();
  const [reply, setReply] = useState("");
  const [sendError, setSendError] = useState<string | null>(null);

  const handleSend = async () => {
    if (!reply.trim()) return;

    setSendError(null);
    const response = await sendMessage(ticket.ticket_number, { message: reply.trim() });
    if (response.success) {
      setReply("");
      onReplySent();
    } else {
      setSendError(response.error ?? "Failed to send reply");
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {error && <Alert variant="error" message={error} onDismiss={() => {}} />}
      {sendError && <Alert variant="error" message={sendError} onDismiss={() => setSendError(null)} />}

      {hasMore && (
        <div className="flex justify-center">
          <Button type="button" variant="outline" size="sm" onClick={loadEarlier} disabled={isLoadingMore}>
            {isLoadingMore ? <Spinner label="Loading" /> : "Load earlier messages"}
          </Button>
        </div>
      )}

      <div className="flex flex-col gap-3">
        {messages.length === 0 && <p className="text-sm text-subtle-foreground">No replies yet</p>}
        {messages.map((msg, idx) => (
          <div key={msg.id ?? idx} className="rounded-lg border border-border p-3">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <Badge variant={msg.sender_type === "admin" ? "info" : "neutral"}>{msg.sender_type}</Badge>
              <span className="text-xs text-subtle-foreground">{formatDateTime(msg.created_at)}</span>
            </div>
            <p className="text-sm text-foreground whitespace-pre-wrap break-words">{msg.message}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-2 border-t border-border pt-4">
        <Textarea
          label="Reply"
          rows={3}
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          placeholder="Write a reply…"
        />
        <Button type="button" onClick={handleSend} disabled={isSending || !reply.trim()} className="self-end">
          <PaperAirplaneIcon className="w-4 h-4 mr-1.5" />
          {isSending ? "Sending..." : "Send"}
        </Button>
      </div>
    </div>
  );
}
