"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Alert from "@/components/ui/Alert";
import Spinner from "@/components/ui/Spinner";
import RadioGroup from "@/components/ui/RadioGroup";
import Drawer from "@/components/ui/Drawer";
import { usePodcastIndexImport } from "@/hooks/podcasts/usePodcastIndexImport";
import { PodcastIndexFeed } from "@/services/podcasts/podcast.types";

interface PodcastIndexImportDrawerProps {
  open: boolean;
  onClose: () => void;
  onImported: () => void;
}

type LookupMode = "search" | "resolve";

export default function PodcastIndexImportDrawer({ open, onClose, onImported }: PodcastIndexImportDrawerProps) {
  const {
    term,
    setTerm,
    maxResults,
    setMaxResults,
    feedUrl,
    setFeedUrl,
    feeds,
    isSearching,
    searchError,
    search,
    resolve,
    selectedFeed,
    selectFeed,
    backToResults,
    category,
    setCategory,
    syncMax,
    setSyncMax,
    archive,
    setArchive,
    titleBlocklistText,
    setTitleBlocklistText,
    isSyncing,
    syncError,
    syncResult,
    sync,
    reset,
  } = usePodcastIndexImport();

  const [lookupMode, setLookupMode] = useState<LookupMode>("search");

  useEffect(() => {
    if (open) return;
    const timeout = setTimeout(reset, 250);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const handleDone = () => {
    onImported();
    onClose();
  };

  return (
    <Drawer open={open} onClose={onClose} title="Import from PodcastIndex">
      <div className="flex flex-col gap-5">
        {!selectedFeed && (
          <>
            <RadioGroup<LookupMode>
              name="lookup-mode"
              options={[
                { label: "Search by name", value: "search" },
                { label: "Resolve by feed URL", value: "resolve" },
              ]}
              value={lookupMode}
              onChange={setLookupMode}
            />

            {lookupMode === "search" ? (
              <form onSubmit={search} className="flex flex-col gap-3">
                <Input
                  label="Search term"
                  placeholder="e.g. quran recitation"
                  value={term}
                  onChange={(e) => setTerm(e.target.value)}
                />
                <Input
                  label="Max results"
                  type="number"
                  min={1}
                  placeholder="10"
                  value={maxResults}
                  onChange={(e) => setMaxResults(e.target.value)}
                />
                <div>
                  <Button type="submit" disabled={isSearching || !term.trim()}>
                    {isSearching ? "Searching..." : "Search"}
                  </Button>
                </div>
              </form>
            ) : (
              <form onSubmit={resolve} className="flex flex-col gap-3">
                <Input
                  label="Feed URL"
                  placeholder="https://…"
                  value={feedUrl}
                  onChange={(e) => setFeedUrl(e.target.value)}
                />
                <div>
                  <Button type="submit" disabled={isSearching || !feedUrl.trim()}>
                    {isSearching ? "Resolving..." : "Resolve"}
                  </Button>
                </div>
              </form>
            )}

            {isSearching && <Spinner label="Looking up feeds" />}
            {searchError && <Alert variant="error" message={searchError} onDismiss={() => {}} />}

            {!isSearching && feeds.length > 0 && (
              <div className="flex flex-col gap-2">
                {feeds.map((feed) => (
                  <FeedResultCard key={feed.id} feed={feed} onSelect={() => selectFeed(feed)} />
                ))}
              </div>
            )}
          </>
        )}

        {selectedFeed && !syncResult && (
          <>
            <FeedResultCard feed={selectedFeed} />

            <form onSubmit={sync} className="flex flex-col gap-3">
              <Input
                label="Category"
                placeholder="e.g. quran"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              />
              <Input
                label="Max episodes (optional)"
                type="number"
                min={1}
                placeholder="All available"
                value={syncMax}
                onChange={(e) => setSyncMax(e.target.value)}
              />
              <Input
                label="Title blocklist (comma-separated, optional)"
                placeholder="trailer, announcement"
                value={titleBlocklistText}
                onChange={(e) => setTitleBlocklistText(e.target.value)}
              />
              <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={archive}
                  onChange={(e) => setArchive(e.target.checked)}
                  className="w-3.5 h-3.5 accent-accent"
                />
                Archive imported episodes
              </label>

              {syncError && <Alert variant="error" message={syncError} onDismiss={() => {}} />}

              <div className="flex items-center gap-2">
                <Button type="button" variant="outline" onClick={backToResults} disabled={isSyncing}>
                  Back
                </Button>
                <Button type="submit" disabled={isSyncing || !category.trim()}>
                  {isSyncing ? "Syncing..." : "Sync episodes"}
                </Button>
              </div>
            </form>
          </>
        )}

        {syncResult && (
          <div className="flex flex-col gap-4">
            <Alert
              variant="success"
              message={`Upserted ${syncResult.upsertedCount} · Skipped ${syncResult.skippedCount}`}
              onDismiss={() => {}}
            />

            {syncResult.upserted.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-foreground mb-1.5">Upserted</h3>
                <ul className="flex flex-col gap-1 text-sm text-muted-foreground">
                  {syncResult.upserted.map((episode, index) => (
                    <li key={`upserted-${index}`} className="truncate">
                      {episode.title}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {syncResult.skipped.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-foreground mb-1.5">Skipped</h3>
                <ul className="flex flex-col gap-1 text-sm text-muted-foreground">
                  {syncResult.skipped.map((episode, index) => (
                    <li key={`skipped-${index}`} className="truncate">
                      {episode.title}
                      {episode.reason ? ` — ${episode.reason}` : ""}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" onClick={backToResults}>
                Import another feed
              </Button>
              <Button type="button" onClick={handleDone}>
                Done
              </Button>
            </div>
          </div>
        )}
      </div>
    </Drawer>
  );
}

function FeedResultCard({ feed, onSelect }: { feed: PodcastIndexFeed; onSelect?: () => void }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border-strong bg-surface p-3">
      {feed.image ? (
        <Image
          src={feed.image}
          alt=""
          width={48}
          height={48}
          unoptimized
          className="w-12 h-12 rounded-lg object-cover border border-border shrink-0"
        />
      ) : (
        <div className="w-12 h-12 rounded-lg border border-dashed border-border-strong shrink-0" />
      )}

      <div className="min-w-0 flex-1 text-sm">
        <p className="truncate font-medium text-foreground">{feed.title}</p>
        {feed.author && <p className="truncate text-muted-foreground">{feed.author}</p>}
        {typeof feed.episodeCount === "number" && (
          <p className="truncate text-xs text-subtle-foreground">{feed.episodeCount} episodes</p>
        )}
      </div>

      {onSelect && (
        <Button type="button" size="sm" variant="outline" onClick={onSelect} className="shrink-0">
          Import
        </Button>
      )}
    </div>
  );
}
