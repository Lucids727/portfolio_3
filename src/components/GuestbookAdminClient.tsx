"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Database,
  Eye,
  EyeOff,
  Lock,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import type { GuestbookEntry } from "@/lib/store";

function formatTimestamp(ts: number): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Ho_Chi_Minh",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date(ts));
  } catch {
    return new Date(ts).toISOString().slice(0, 16).replace("T", " ");
  }
}

export function GuestbookAdminClient() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [configured, setConfigured] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);

  const [secretInput, setSecretInput] = useState("");
  const [showSecret, setShowSecret] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [submittingAuth, setSubmittingAuth] = useState(false);

  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [storage, setStorage] = useState<"redis" | "memory" | null>(null);
  const [loadingEntries, setLoadingEntries] = useState(false);
  const [entriesError, setEntriesError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchAdminEntries = useCallback(async () => {
    setLoadingEntries(true);
    setEntriesError(null);
    try {
      const res = await fetch("/api/guestbook?scope=admin", { cache: "no-store" });
      if (res.status === 401) {
        setAuthenticated(false);
        setEntries([]);
        return;
      }
      const data = (await res.json()) as {
        entries?: GuestbookEntry[];
        storage?: "redis" | "memory";
        error?: string;
      };
      if (!res.ok) {
        setEntriesError(data.error || "failed to load guestbook entries.");
        return;
      }
      setEntries(Array.isArray(data.entries) ? data.entries : []);
      setStorage(data.storage ?? null);
    } catch {
      setEntriesError("network error while loading guestbook entries.");
    } finally {
      setLoadingEntries(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/auth", { cache: "no-store" })
      .then((r) => r.json())
      .then((data: { configured?: boolean; authenticated?: boolean }) => {
        if (!active) return;
        setConfigured(data.configured !== false);
        const authed = Boolean(data.authenticated);
        setAuthenticated(authed);
        if (authed) {
          void fetchAdminEntries();
        }
      })
      .catch(() => {
        if (active) setAuthError("could not reach auth endpoint.");
      })
      .finally(() => {
        if (active) setCheckingAuth(false);
      });

    return () => {
      active = false;
    };
  }, [fetchAdminEntries]);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!secretInput.trim()) {
      setAuthError("enter your admin secret first.");
      return;
    }

    setSubmittingAuth(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ secret: secretInput }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setAuthError(data.error || "unlock failed.");
        return;
      }
      setSecretInput("");
      setAuthenticated(true);
      await fetchAdminEntries();
    } catch {
      setAuthError("network error while verifying secret.");
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleLock = async () => {
    try {
      await fetch("/api/admin/auth", { method: "DELETE" });
    } catch {
      // ignore network errors on logout
    }
    setAuthenticated(false);
    setEntries([]);
    setConfirmDeleteId(null);
    setQuery("");
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    setEntriesError(null);
    try {
      const res = await fetch(`/api/guestbook?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setEntriesError(data.error || "failed to delete entry.");
        return;
      }
      setEntries((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
    } catch {
      setEntriesError("network error while deleting entry.");
    } finally {
      setDeletingId(null);
    }
  };

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
    );
  }, [entries, query]);

  return (
    <main
      id="main-content"
      className="relative mx-auto min-h-screen max-w-4xl px-4 pt-12 pb-28 sm:px-6 sm:pt-16 sm:pb-28"
    >
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="font-mono-label inline-flex items-center gap-2 rounded-full border border-[#e06c8e]/25 bg-white/85 px-4 py-2 text-xs text-[#5c4f54] transition-colors hover:border-[#b83e64]/50 hover:text-[#1a1517]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          back to site
        </Link>

        <span className="font-mono-label inline-flex items-center gap-1.5 rounded-full border border-[#e06c8e]/25 bg-[#fdeff3] px-3 py-1.5 text-[11px] text-[#b83e64]">
          <ShieldCheck className="h-3.5 w-3.5" />
          private moderation console
        </span>
      </div>

      {checkingAuth ? (
        <div className="shoji-card rounded-3xl p-8 text-center">
          <p className="font-mono-label text-xs text-[#5c4f54]">checking session...</p>
        </div>
      ) : !authenticated ? (
        <section className="shoji-card mx-auto max-w-md rounded-3xl p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#fdeff3] text-[#b83e64]">
              <Lock className="h-4 w-4" />
            </span>
            <div>
              <h1 className="font-display text-2xl font-semibold lowercase tracking-tight text-[#1a1517]">
                guestbook admin.
              </h1>
              <p className="font-mono-label text-[11px] text-[#5c4f54]">
                芳名録 · owner verification required
              </p>
            </div>
          </div>

          {!configured && (
            <div className="mb-5 rounded-2xl border border-[#b83e64]/30 bg-[#fdeff3] p-4 text-xs text-[#b83e64]">
              <p className="font-medium">GUESTBOOK_ADMIN_SECRET is not set on this deployment.</p>
              <p className="mt-1 text-[#5c4f54]">
                add it in vercel dashboard → project settings → environment variables, then redeploy.
              </p>
            </div>
          )}

          <form onSubmit={handleUnlock} className="space-y-4">
            <div>
              <label
                htmlFor="admin-secret-input"
                className="font-mono-label mb-1.5 block text-[11px] text-[#5c4f54]"
              >
                admin secret
              </label>
              <div className="relative">
                <input
                  id="admin-secret-input"
                  type={showSecret ? "text" : "password"}
                  value={secretInput}
                  onChange={(e) => setSecretInput(e.target.value)}
                  placeholder="enter GUESTBOOK_ADMIN_SECRET"
                  autoComplete="current-password"
                  disabled={!configured || submittingAuth}
                  className="w-full rounded-2xl border border-[#e06c8e]/25 bg-white px-4 py-3 pr-11 text-sm text-[#1a1517] placeholder:text-[#5c4f54]/50 focus:border-[#b83e64] focus:outline-none disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowSecret((prev) => !prev)}
                  aria-label={showSecret ? "hide secret" : "show secret"}
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1.5 text-[#5c4f54] transition-colors hover:text-[#1a1517]"
                >
                  {showSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {authError && (
              <p role="alert" className="font-mono-label text-xs text-[#b83e64]">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={!configured || submittingAuth}
              className="font-mono-label inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1a1517] px-5 py-3 text-xs font-medium text-white transition-all hover:bg-[#b83e64] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Lock className="h-3.5 w-3.5" />
              {submittingAuth ? "verifying..." : "unlock moderation"}
            </button>
          </form>

          <p className="mt-5 text-xs leading-relaxed text-[#5c4f54]">
            stored in your vercel dashboard → settings → environment variables (
            <code className="font-mono-label text-[11px] text-[#b83e64]">GUESTBOOK_ADMIN_SECRET</code>
            ). unlocks via an HttpOnly cookie for 12 hours.
          </p>
        </section>
      ) : (
        <section className="space-y-6">
          <div className="shoji-card rounded-3xl p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-mono-label text-[11px] uppercase tracking-[0.16em] text-[#b83e64]">
                  芳名録 · moderation
                </p>
                <h1 className="font-display mt-1 text-3xl font-semibold lowercase tracking-tight text-[#1a1517]">
                  guestbook moderation.
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono-label rounded-full border border-[#e06c8e]/25 bg-[#fdeff3] px-3 py-1.5 text-[11px] text-[#b83e64]">
                  {entries.length} {entries.length === 1 ? "entry" : "entries"}
                </span>
                {storage && (
                  <span className="font-mono-label inline-flex items-center gap-1.5 rounded-full border border-[#e06c8e]/20 bg-white px-3 py-1.5 text-[11px] text-[#5c4f54]">
                    <Database className="h-3 w-3 text-[#b83e64]" />
                    {storage}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => void fetchAdminEntries()}
                  disabled={loadingEntries}
                  className="font-mono-label inline-flex items-center gap-1.5 rounded-full border border-[#e06c8e]/25 bg-white px-3.5 py-1.5 text-[11px] text-[#1a1517] transition-colors hover:border-[#b83e64] hover:text-[#b83e64] disabled:opacity-50"
                >
                  <RefreshCw className={`h-3 w-3 ${loadingEntries ? "animate-spin" : ""}`} />
                  refresh
                </button>
                <button
                  type="button"
                  onClick={() => void handleLock()}
                  className="font-mono-label inline-flex items-center gap-1.5 rounded-full bg-[#1a1517] px-3.5 py-1.5 text-[11px] text-white transition-colors hover:bg-[#b83e64]"
                >
                  <Lock className="h-3 w-3" />
                  lock
                </button>
              </div>
            </div>

            <div className="relative mt-5">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#5c4f54]/70" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="filter by name, message, or id..."
                className="w-full rounded-2xl border border-[#e06c8e]/20 bg-white py-2.5 pr-4 pl-10 text-sm text-[#1a1517] placeholder:text-[#5c4f54]/55 focus:border-[#b83e64] focus:outline-none"
              />
            </div>

            {entriesError && (
              <p role="alert" className="font-mono-label mt-3 text-xs text-[#b83e64]">
                {entriesError}
              </p>
            )}
          </div>

          {loadingEntries && entries.length === 0 ? (
            <div className="shoji-card rounded-3xl p-8 text-center">
              <p className="font-mono-label text-xs text-[#5c4f54]">loading guestbook entries...</p>
            </div>
          ) : filteredEntries.length === 0 ? (
            <div className="shoji-card rounded-3xl p-8 text-center">
              <p className="text-sm text-[#5c4f54]">
                {entries.length === 0
                  ? "no visitor notes stored yet."
                  : "no entries match your filter."}
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {filteredEntries.map((entry) => {
                const isConfirming = confirmDeleteId === entry.id;
                const isDeleting = deletingId === entry.id;

                return (
                  <article
                    key={entry.id}
                    className="shoji-card flex flex-col justify-between gap-4 rounded-3xl p-5"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-medium text-[#1a1517]">{entry.name}</p>
                          <p className="font-mono-label text-[11px] text-[#5c4f54]">
                            {formatTimestamp(entry.createdAt)} (utc+7)
                          </p>
                        </div>

                        {isConfirming ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => void handleDelete(entry.id)}
                              disabled={isDeleting}
                              className="font-mono-label inline-flex items-center gap-1 rounded-full bg-[#b83e64] px-3 py-1 text-[11px] font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                            >
                              <Check className="h-3 w-3" />
                              {isDeleting ? "deleting..." : "confirm"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              disabled={isDeleting}
                              aria-label="cancel delete"
                              className="rounded-full border border-[#e06c8e]/25 bg-white p-1 text-[#5c4f54] hover:text-[#1a1517]"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(entry.id)}
                            className="font-mono-label inline-flex items-center gap-1 rounded-full border border-[#e06c8e]/25 bg-white px-3 py-1 text-[11px] text-[#b83e64] transition-colors hover:border-[#b83e64] hover:bg-[#fdeff3]"
                          >
                            <Trash2 className="h-3 w-3" />
                            delete
                          </button>
                        )}
                      </div>

                      {entry.drawing && (
                        <div className="overflow-hidden rounded-2xl border border-[#e06c8e]/15 bg-[#fdeff3]/40 p-2">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={entry.drawing}
                            alt={`sketch by ${entry.name}`}
                            className="max-h-36 w-full object-contain"
                          />
                        </div>
                      )}

                      {entry.message && (
                        <p className="text-sm leading-relaxed text-[#1a1517]/90">
                          {entry.message}
                        </p>
                      )}
                    </div>

                    <div className="border-t border-[#e06c8e]/15 pt-2.5">
                      <p className="font-mono-label truncate text-[10px] text-[#5c4f54]/80">
                        id: {entry.id}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </main>
  );
}
