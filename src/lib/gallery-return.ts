"use client";

// Lets a visitor go from a gallery list to a work and back without losing
// their place. The list keeps a snapshot of what it has loaded (cards,
// filters, scroll position); coming back to the same list URL with the
// browser's back button, or with the detail page's back button, restores
// it. Arriving at a list any other way (menu, a fresh link) starts at the top.
//
// Snapshots live in memory for client-side navigation and are mirrored to
// sessionStorage so a reload of the detail page does not lose them.

const STORAGE_PREFIX = "gallery-return:v1:";
const LAST_LIST_KEY = "gallery-return:last-list";
const RESTORE_ONCE_KEY = "gallery-return:restore-once";
// A snapshot older than this is treated as stale: the catalogue may have
// changed and the visitor has probably moved on.
const MAX_AGE_MS = 30 * 60 * 1000;
// A back/forward (or back-button request) counts for the list that renders
// next, however long its page takes to arrive, but not forever.
const RETURN_WINDOW_MS = 20 * 1000;

export interface GallerySnapshot<Item = unknown> {
  works: Item[];
  total: number;
  hasMore: boolean;
  nextCursor: number | null;
  sort: "newest" | "oldest";
  rangeId: string | null;
  savedOnly: boolean;
  wallpaperOnly: boolean;
  selectedTagId: string | null;
  scrollY: number;
  savedAt: number;
}

const memory = new Map<string, GallerySnapshot>();
// Set by back/forward; cleared by the next link the visitor follows, so a
// list reached through a link afterwards opens fresh.
let popAt = 0;

interface TraverseEvent extends Event {
  navigationType?: string;
}

if (typeof window !== "undefined") {
  // The router can render the previous page from the Navigation API's
  // "navigate" event, before "popstate" fires; listen to both.
  const navigation = (window as Window & { navigation?: EventTarget }).navigation;
  navigation?.addEventListener("navigate", (event) => {
    if ((event as TraverseEvent).navigationType === "traverse") popAt = Date.now();
  });
  window.addEventListener("popstate", () => {
    popAt = Date.now();
  });
  document.addEventListener(
    "click",
    (event) => {
      if (!(event.target as Element | null)?.closest?.("a[href]")) return;
      popAt = 0;
      try {
        window.sessionStorage.removeItem(RESTORE_ONCE_KEY);
      } catch {
        // Nothing to clear.
      }
    },
    true
  );
}

function storage(): Storage | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

export function currentListKey(): string {
  return window.location.pathname + window.location.search;
}

export function saveGallerySnapshot(key: string, snapshot: GallerySnapshot) {
  memory.set(key, snapshot);
  const store = storage();
  if (!store) return;
  try {
    store.setItem(STORAGE_PREFIX + key, JSON.stringify(snapshot));
    store.setItem(LAST_LIST_KEY, key);
  } catch {
    // Quota or privacy mode: the in-memory copy still covers in-app navigation.
  }
}

function readSnapshot(key: string): GallerySnapshot | null {
  let snapshot = memory.get(key) ?? null;
  if (!snapshot) {
    const raw = storage()?.getItem(STORAGE_PREFIX + key);
    if (raw) {
      try {
        snapshot = JSON.parse(raw) as GallerySnapshot;
      } catch {
        snapshot = null;
      }
    }
  }
  if (!snapshot || Date.now() - snapshot.savedAt > MAX_AGE_MS) return null;
  return snapshot;
}

// The snapshot to restore for this list, if the visitor is coming back to it:
// by back/forward, or by the detail page's back button. Reading has no side
// effects (React may call a state initialiser twice); a request simply expires.
export function takeGallerySnapshot<Item>(key: string): GallerySnapshot<Item> | null {
  // A list whose server HTML is already on the page is being hydrated (a
  // full page load): it must render exactly what the server sent.
  if (document.querySelector("[data-gallery-grid]")) return null;
  const [requestedKey, requestedAt] = (storage()?.getItem(RESTORE_ONCE_KEY) ?? "").split("\n");
  const requested = requestedKey === key && Date.now() - Number(requestedAt) < RETURN_WINDOW_MS;
  const returning = requested || Date.now() - popAt < RETURN_WINDOW_MS;
  return returning ? (readSnapshot(key) as GallerySnapshot<Item> | null) : null;
}

// The list the visitor last browsed, for the detail page's back button.
export function lastGalleryList(): string | null {
  const key = storage()?.getItem(LAST_LIST_KEY) ?? null;
  return key && readSnapshot(key) ? key : null;
}

export function requestGalleryRestore(key: string) {
  try {
    storage()?.setItem(RESTORE_ONCE_KEY, `${key}\n${Date.now()}`);
  } catch {
    // Without storage the list simply opens at the top.
  }
}

// Called once a list has mounted: the back-button request has been honoured.
// (Back/forward state is left alone; the next link click clears it.)
export function clearGalleryRestoreRequest() {
  try {
    storage()?.removeItem(RESTORE_ONCE_KEY);
  } catch {
    // Nothing to clear.
  }
}
