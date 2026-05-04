import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <span className="text-xl font-bold text-zinc-900">BrieflyAI</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/login" className="text-sm text-zinc-600 hover:text-zinc-900">
            Sign in
          </Link>
          <Link
            href="/signup"
            className="text-sm bg-zinc-900 text-white px-4 py-2 rounded-full hover:bg-zinc-700 transition-colors"
          >
            Try for free
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-6 pt-20 pb-16 text-center">
        <div className="inline-flex items-center gap-2 bg-zinc-100 text-zinc-700 text-sm px-3 py-1 rounded-full mb-6">
          <span className="w-2 h-2 bg-green-500 rounded-full"></span>
          Free — 3 briefs/month, no credit card required
        </div>
        <h1 className="text-5xl font-bold text-zinc-900 leading-tight mb-6">
          Generate SEO content briefs
          <br />
          <span className="text-zinc-400">in seconds.</span>
        </h1>
        <p className="text-xl text-zinc-500 max-w-2xl mx-auto mb-10">
          From keyword to structured brief — title, outline, keyword clusters, target audience,
          word count, and questions to answer. Stop wasting hours before you even start writing.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/signup"
            className="w-full sm:w-auto bg-zinc-900 text-white px-8 py-3 rounded-full text-base font-medium hover:bg-zinc-700 transition-colors"
          >
            Start free — 3 briefs/month
          </Link>
          <Link
            href="/dashboard"
            className="w-full sm:w-auto border border-zinc-200 text-zinc-700 px-8 py-3 rounded-full text-base font-medium hover:bg-zinc-50 transition-colors"
          >
            See a demo brief
          </Link>
        </div>
      </section>

      {/* Social proof */}
      <section className="max-w-4xl mx-auto px-6 pb-16">
        <div className="bg-zinc-50 rounded-2xl p-8">
          <p className="text-zinc-500 text-center text-sm mb-4">
            While Surfer SEO costs $89+/mo and Frase $45/mo, BrieflyAI focuses on just briefs — fast, affordable, and no fluff.
          </p>
          <div className="grid grid-cols-3 gap-6 text-center">
            <div>
              <div className="text-3xl font-bold text-zinc-900">&lt; 30s</div>
              <div className="text-sm text-zinc-500 mt-1">to generate a brief</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-zinc-900">1-3h</div>
              <div className="text-sm text-zinc-500 mt-1">saved per brief</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-zinc-900">$29/mo</div>
              <div className="text-sm text-zinc-500 mt-1">unlimited briefs</div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-4xl mx-auto px-6 pb-20">
        <h2 className="text-3xl font-bold text-zinc-900 text-center mb-12">
          How it works
        </h2>
        <div className="grid sm:grid-cols-3 gap-8">
          {[
            {
              step: "1",
              title: "Enter your keyword",
              desc: "Type in a keyword or topic, choose your target language and tone.",
            },
            {
              step: "2",
              title: "AI generates the brief",
              desc: "Claude AI analyzes search intent and creates a complete structured brief in seconds.",
            },
            {
              step: "3",
              title: "Export and write",
              desc: "Copy to clipboard or export as Markdown. Brief your writer or start writing.",
            },
          ].map((item) => (
            <div key={item.step} className="text-center">
              <div className="w-10 h-10 bg-zinc-900 text-white rounded-full flex items-center justify-center text-sm font-bold mx-auto mb-4">
                {item.step}
              </div>
              <h3 className="font-semibold text-zinc-900 mb-2">{item.title}</h3>
              <p className="text-zinc-500 text-sm">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* What's in the brief */}
      <section className="bg-zinc-50 py-20">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-3xl font-bold text-zinc-900 text-center mb-12">
            What's in every brief
          </h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              "SEO title + H1 suggestion",
              "Article outline with H2/H3 structure",
              "Primary & secondary keyword clusters",
              "Target audience definition",
              "Recommended word count",
              "Search intent analysis",
              "Questions to answer (People Also Ask)",
              "Competitor angle suggestions",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 bg-white rounded-xl p-4 border border-zinc-100">
                <span className="text-green-500 font-bold">✓</span>
                <span className="text-zinc-700 text-sm">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="max-w-4xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold text-zinc-900 text-center mb-12">
          Simple pricing
        </h2>
        <div className="grid sm:grid-cols-2 gap-6 max-w-2xl mx-auto">
          {/* Free */}
          <div className="border border-zinc-200 rounded-2xl p-6">
            <div className="font-semibold text-zinc-900 mb-1">Free</div>
            <div className="text-3xl font-bold text-zinc-900 mb-1">$0</div>
            <div className="text-sm text-zinc-500 mb-6">forever</div>
            <ul className="space-y-2 mb-6">
              {["3 briefs / month", "Markdown export", "All brief sections"].map((f) => (
                <li key={f} className="text-sm text-zinc-600 flex items-center gap-2">
                  <span className="text-green-500">✓</span> {f}
                </li>
              ))}
            </ul>
            <Link
              href="/signup"
              className="block w-full text-center border border-zinc-200 text-zinc-700 px-4 py-2 rounded-full text-sm hover:bg-zinc-50 transition-colors"
            >
              Get started free
            </Link>
          </div>
          {/* Pro */}
          <div className="bg-zinc-900 text-white rounded-2xl p-6">
            <div className="font-semibold mb-1">Pro</div>
            <div className="text-3xl font-bold mb-1">$29</div>
            <div className="text-sm text-zinc-400 mb-6">/ month</div>
            <ul className="space-y-2 mb-6">
              {["Unlimited briefs", "PDF export", "Priority support", "All future features"].map((f) => (
                <li key={f} className="text-sm text-zinc-300 flex items-center gap-2">
                  <span className="text-green-400">✓</span> {f}
                </li>
              ))}
            </ul>
            <Link
              href="/signup?plan=pro"
              className="block w-full text-center bg-white text-zinc-900 px-4 py-2 rounded-full text-sm font-medium hover:bg-zinc-100 transition-colors"
            >
              Start Pro
            </Link>
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="bg-zinc-900 py-16">
        <div className="max-w-2xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Stop wasting hours on briefs
          </h2>
          <p className="text-zinc-400 mb-8">
            Join content marketers who generate briefs in seconds, not hours.
          </p>
          <Link
            href="/signup"
            className="inline-block bg-white text-zinc-900 px-8 py-3 rounded-full text-base font-medium hover:bg-zinc-100 transition-colors"
          >
            Start free — 3 briefs/month
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 text-center text-sm text-zinc-400">
        <p>© 2026 BrieflyAI · <Link href="/privacy" className="hover:text-zinc-600">Privacy</Link> · <Link href="/terms" className="hover:text-zinc-600">Terms</Link></p>
      </footer>
    </div>
  );
}
