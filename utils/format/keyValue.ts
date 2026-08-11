import { KeyValuePair } from "@/components/ui/KeyValueInput";

export function pairsToRecord(pairs: KeyValuePair[]): Record<string, string> | undefined {
  const entries = pairs
    .map(({ key, value }) => [key.trim(), value] as const)
    .filter(([key]) => key.length > 0);

  return entries.length > 0 ? Object.fromEntries(entries) : undefined;
}

export function recordToPairs(record: Record<string, unknown> | null | undefined): KeyValuePair[] {
  if (!record) return [];
  return Object.entries(record).map(([key, value]) => ({ key, value: String(value) }));
}
