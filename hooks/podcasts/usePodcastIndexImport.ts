"use client";

import { FormEvent, useState } from "react";
import { PodcastService } from "@/services/podcasts/podcast.service";
import { PodcastIndexFeed, SyncPodcastIndexPayload, SyncPodcastIndexResult } from "@/services/podcasts/podcast.types";

export function usePodcastIndexImport() {
  const [term, setTerm] = useState("");
  const [maxResults, setMaxResults] = useState("10");
  const [feedUrl, setFeedUrl] = useState("");
  const [feeds, setFeeds] = useState<PodcastIndexFeed[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const [selectedFeed, setSelectedFeed] = useState<PodcastIndexFeed | null>(null);
  const [category, setCategory] = useState("");
  const [syncMax, setSyncMax] = useState("");
  const [archive, setArchive] = useState(false);
  const [titleBlocklistText, setTitleBlocklistText] = useState("");
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [syncResult, setSyncResult] = useState<SyncPodcastIndexResult | null>(null);

  const search = async (event?: FormEvent) => {
    event?.preventDefault();
    if (!term.trim()) return;

    setIsSearching(true);
    setSearchError(null);
    setFeeds([]);

    const response = await PodcastService.searchPodcastIndex(
      term.trim(),
      maxResults.trim() ? Number(maxResults) : undefined
    );

    setIsSearching(false);
    if (response.success && response.data) {
      setFeeds(response.data.feeds);
    } else {
      setSearchError(response.error ?? "Search failed");
    }
  };

  const resolve = async (event?: FormEvent) => {
    event?.preventDefault();
    if (!feedUrl.trim()) return;

    setIsSearching(true);
    setSearchError(null);
    setFeeds([]);

    const response = await PodcastService.resolvePodcastIndexFeed(feedUrl.trim());

    setIsSearching(false);
    if (response.success && response.data) {
      setFeeds([response.data]);
    } else {
      setSearchError(response.error ?? "Resolve failed");
    }
  };

  const selectFeed = (feed: PodcastIndexFeed) => {
    setSelectedFeed(feed);
    setCategory("");
    setSyncMax("");
    setArchive(false);
    setTitleBlocklistText("");
    setSyncError(null);
    setSyncResult(null);
  };

  const backToResults = () => {
    setSelectedFeed(null);
    setSyncError(null);
    setSyncResult(null);
  };

  const sync = async (event?: FormEvent) => {
    event?.preventDefault();
    if (!selectedFeed) return;

    if (!category.trim()) {
      setSyncError("Category is required");
      return;
    }

    setIsSyncing(true);
    setSyncError(null);

    const titleBlocklist = titleBlocklistText
      .split(",")
      .map((entry) => entry.trim())
      .filter(Boolean);

    const payload: SyncPodcastIndexPayload = {
      feedId: selectedFeed.id,
      category: category.trim(),
      max: syncMax.trim() ? Number(syncMax) : undefined,
      archive,
      titleBlocklist: titleBlocklist.length > 0 ? titleBlocklist : undefined,
    };

    const response = await PodcastService.syncPodcastIndexFeed(payload);

    setIsSyncing(false);
    if (response.success && response.data) {
      setSyncResult(response.data);
    } else {
      setSyncError(response.error ?? "Sync failed");
    }
  };

  const reset = () => {
    setTerm("");
    setMaxResults("10");
    setFeedUrl("");
    setFeeds([]);
    setSearchError(null);
    setSelectedFeed(null);
    setCategory("");
    setSyncMax("");
    setArchive(false);
    setTitleBlocklistText("");
    setSyncError(null);
    setSyncResult(null);
  };

  return {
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
  };
}
