"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import type { ContentBrief } from "../api/generate-brief/route";
import { createClient } from "../lib/supabase/client";

const LANGUAGES = ["English", "Italian", "Spanish", "French", "German", "Portuguese"];
const TONES = ["professional", "conversational", "authoritative", "friendly", "technical"];

type State = "idle" | "loading" | "done" | "error";

interface UsageInfo {
  briefsUsed: number;
  briefsLimit: number;
  isPro: boolean;
}

export default function DashboardPage() {
  const [keyword, setKeyword] = useState("");
  const [language, setLanguage] = useState("English");
  const [tone, setTone] = useState("professional");
  const [state, setState] = useState<State>("idle");
  const [brief, setBrief] = useState<ContentBrief | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [limitReached, setLimitReached] = useState(false);
  const [copied, setCopied] = useState(false);
  const [usage, setUsage] = useState<UsageInfo | null>(null);
  const [upgrading, setUpgrading] = useState(false);

  const searchParams = useSearchParams();
  const justUpgraded = searchParams.get("upgraded") === "1";

  useEffect(() => {
    async function fetchUsage() {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: subscription } = await supabase
        .from("subscriptions")
        .select("status")
        .eq("user_id", user.id)
        .single();

      const isPro = subscription?.status === "active";

      if (!isPro) {
        const { data: count } = await supabase.rpc("count_briefs_this_month", {
          p_user_id: user.id,
        });
        setUsage({ briefsUsed: count ?? 0, briefsLimit: 3, isPro: false });
      } else {
        setUsage({ briefsUsed: 0, briefsLimit: Infinity, isPro: true });
      }
    }
    fetchUsage();
  }, [justUpgraded]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!keyword.trim() || state === "loading") return;

    setState("loading");
    setBrief(null);
    setErrorMsg("");
    setLimitReached(false);

    try {
      const res = await fetch("/api/generate-brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keyword: keyword.trim(), language, tone }),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.limitReached) {
          setLimitReached(true);
          setState("error");
          return;
        }
        setErrorMsg(data.error ?? "Something went wrong. Please try again.");
        setState("error");
        return;
      }

      setBrief(data.brief);
      setState("done");

      // Update local usage count
      setUsage((prev) =>
        prev && !prev.isPro
          ? { ...prev, briefsUsed: prev.briefsUsed + 1 }
          : prev
      );
    } catch {
      setErrorMsg("Network error. Please check your connection.");
      setState("error");
    }
  }

  async function handleUpgrade() {
    setUpgrading(true);
    try {
      const res = await fetch("/api/stripe-checkout", { method: "POST" });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert("Could not start checkout. Please try again.");
        setUpgrading(false);
      }
    } catch {
      alert("Network error. Please try again.");
      setUpgrading(false);
    }
  }

  function toMarkdown(b: ContentBrief): string {
    const lines: string[] = [
      `# Content Brief: ${b.keyword}`,
      "",
      `## SEO Title`,
      b.seoTitle,
      "",
      `## H1 Suggestion`,
      b.h1Suggestion,
      "",
      `## Search Intent`,
      b.searchIntent,
      "",
      `## Target Audience`,
      b.targetAudience,
      "",
      `## Recommended Word Count`,
      b.recommendedWordCount,
      "",
      `## Article Outline`,
      ...b.outline.map((item) => `${"  ".repeat(item.level === "h3" ? 1 : 0)}${item.level === "h2" ? "### " : "#### "}${item.text}`),
      "",
      `## Primary Keywords`,
      b.primaryKeywords.map((k) => `- ${k}`).join("\n"),
      "",
      `## Secondary Keywords`,
      b.secondaryKeywords.map((k) => `- ${k}`).join("\n"),
      "",
      `## Questions to Answer`,
      b.questionsToAnswer.map((q) => `- ${q}`).join("\n"),
      "",
      `## Competitor Angles`,
      b.competitorAngles.map((a) => `- ${a}`).join("\n"),
    ];
    return lines.join("\n");
  }

  function handleCopy() {
    if (!brief) return;
    navigator.clipboard.writeText(toMarkdown(brief)).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      {/* Header */}
      <header className="bg-white border-b border-zinc-200 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <span className="text-lg font-bold text-zinc-900">BrieflyAI</span>
          <div className="flex items-center gap-3">
            {usage && !usage.isPro && (
              <span className="text-xs text-zinc-500">
                {usage.briefsUsed}/{usage.briefsLimit} briefs this month
              </span>
            )}
            {usage?.isPro && (
              <span className="text-xs bg-zinc-900 text-white px-2.5 py-1 rounded-full">Pro</span>
            )}
            {usage && !usage.isPro && (
              <button
                onClick={handleUpgrade}
                disabled={upgrading}
                className="text-xs bg-zinc-900 text-white px-3 py-1.5 rounded-full hover:bg-zinc-700 transition-colors disabled:opacity-50"
              >
                {upgrading ? "Redirecting…" : "Upgrade to Pro"}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Upgraded banner */}
      {justUpgraded && (
        <div className="bg-green-50 border-b border-green-200 px-6 py-3 text-center text-sm text-green-700">
          Welcome to Pro! You now have unlimited brief generation.
        </div>
      )}

      <main className="max-w-4xl mx-auto px-6 py-10">
        {/* Form */}
        <div className="bg-white rounded-2xl border border-zinc-200 p-6 mb-8">
          <h1 className="text-xl font-semibold text-zinc-900 mb-6">Generate a content brief</h1>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="keyword" className="block text-sm font-medium text-zinc-700 mb-1">
                Keyword or topic *
              </label>
              <input
                id="keyword"
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="e.g. best SEO tools for small businesses"
                className="w-full border border-zinc-200 rounded-xl px-4 py-2.5 text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:border-transparent"
                maxLength={200}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="language" className="block text-sm font-medium text-zinc-700 mb-1">
                  Language
                </label>
                <select
                  id="language"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full border border-zinc-200 rounded-xl px-4 py-2.5 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:border-transparent bg-white"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="tone" className="block text-sm font-medium text-zinc-700 mb-1">
                  Tone
                </label>
                <select
                  id="tone"
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="w-full border border-zinc-200 rounded-xl px-4 py-2.5 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:border-transparent bg-white"
                >
                  {TONES.map((t) => (
                    <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                  ))}
                </select>
              </div>
            </div>
            <button
              type="submit"
              disabled={state === "loading" || !keyword.trim() || (usage ? (!usage.isPro && usage.briefsUsed >= usage.briefsLimit) : false)}
              className="w-full bg-zinc-900 text-white py-3 rounded-full text-sm font-medium hover:bg-zinc-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {state === "loading" ? "Generating brief…" : "Generate brief"}
            </button>
          </form>
        </div>

        {/* Limit reached CTA */}
        {limitReached && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 mb-8 text-center">
            <div className="text-2xl mb-2">🚀</div>
            <h3 className="text-base font-semibold text-zinc-900 mb-1">You&apos;ve used all 3 free briefs this month</h3>
            <p className="text-sm text-zinc-500 mb-4">
              Upgrade to Pro for unlimited briefs, PDF export, and priority support — just $29/month.
            </p>
            <button
              onClick={handleUpgrade}
              disabled={upgrading}
              className="bg-zinc-900 text-white px-6 py-2.5 rounded-full text-sm font-medium hover:bg-zinc-700 transition-colors disabled:opacity-50"
            >
              {upgrading ? "Redirecting to checkout…" : "Upgrade to Pro — $29/mo"}
            </button>
          </div>
        )}

        {/* Error */}
        {state === "error" && !limitReached && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-8 text-sm">
            {errorMsg}
          </div>
        )}

        {/* Loading skeleton */}
        {state === "loading" && (
          <div className="bg-white rounded-2xl border border-zinc-200 p-6 space-y-4 animate-pulse">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-4 bg-zinc-100 rounded" style={{ width: `${60 + (i % 3) * 15}%` }} />
            ))}
          </div>
        )}

        {/* Brief result */}
        {state === "done" && brief && (
          <div className="bg-white rounded-2xl border border-zinc-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-zinc-900">Content Brief</h2>
              <button
                onClick={handleCopy}
                className="text-sm border border-zinc-200 px-4 py-1.5 rounded-full hover:bg-zinc-50 transition-colors"
              >
                {copied ? "Copied!" : "Copy Markdown"}
              </button>
            </div>

            <div className="space-y-6 text-sm">
              <Row label="SEO Title" value={brief.seoTitle} />
              <Row label="H1 Suggestion" value={brief.h1Suggestion} />
              <Row label="Search Intent" value={<Badge>{brief.searchIntent}</Badge>} />
              <Row label="Target Audience" value={brief.targetAudience} />
              <Row label="Word Count" value={brief.recommendedWordCount} />

              <div>
                <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wide mb-3">Article Outline</div>
                <div className="space-y-1">
                  {brief.outline.map((item, i) => (
                    <div
                      key={i}
                      className={`flex items-start gap-2 ${item.level === "h3" ? "pl-6 text-zinc-500" : "text-zinc-800"}`}
                    >
                      <span className="text-zinc-300 font-mono text-xs mt-0.5">{item.level.toUpperCase()}</span>
                      <span>{item.text}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wide mb-3">Primary Keywords</div>
                <div className="flex flex-wrap gap-2">
                  {brief.primaryKeywords.map((k) => (
                    <span key={k} className="bg-zinc-900 text-white text-xs px-2.5 py-1 rounded-full">{k}</span>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wide mb-3">Secondary Keywords</div>
                <div className="flex flex-wrap gap-2">
                  {brief.secondaryKeywords.map((k) => (
                    <span key={k} className="bg-zinc-100 text-zinc-700 text-xs px-2.5 py-1 rounded-full">{k}</span>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wide mb-3">Questions to Answer</div>
                <ul className="space-y-1">
                  {brief.questionsToAnswer.map((q) => (
                    <li key={q} className="flex items-start gap-2 text-zinc-700">
                      <span className="text-zinc-300 mt-0.5">→</span>
                      <span>{q}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wide mb-3">Competitor Angles</div>
                <ul className="space-y-1">
                  {brief.competitorAngles.map((a) => (
                    <li key={a} className="flex items-start gap-2 text-zinc-700">
                      <span className="text-zinc-300 mt-0.5">•</span>
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <div className="text-xs font-semibold text-zinc-500 uppercase tracking-wide mb-1">{label}</div>
      <div className="text-zinc-800">{value}</div>
    </div>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-block bg-blue-50 text-blue-700 text-xs px-2.5 py-1 rounded-full capitalize">
      {children}
    </span>
  );
}
