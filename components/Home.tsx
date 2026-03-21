import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../src/lib/supabaseClient';
import { Navbar } from './Navbar';
import SEO from './SEO';

interface HomeProps {
  session: any;
  onHistoryToggle: () => void;
  onSignIn: () => void;
}

export const Home: React.FC<HomeProps> = ({ session, onHistoryToggle, onSignIn }) => {
  // Local state for internal UI logic only
  const [ticker, setTicker] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const sanitizedTicker = ticker.trim().toUpperCase().replace(/[^A-Z]/g, '');
    if (!sanitizedTicker) return;
    if (!session) {
      onSignIn();
      return;
    }
    navigate(`/report/${sanitizedTicker}`);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <div className="min-h-screen bg-[#050505] text-gray-100 font-sans selection:bg-emerald-500/30">
      <SEO
        title="AI Investment Writeups & Stock Analysis"
        description="Generate professional institutional investment writeups in seconds. The fastest way to analyze stocks, valuation, and risks with AI."
        keywords="investment writeup, stock analysis, equity research, ai investment report, automated financial analysis"
      />
      <Navbar
        onReset={() => { }}
        onSignIn={onSignIn}
        onHistoryToggle={onHistoryToggle}
        session={session}
      />

      {/* HistorySidebar is now global in App.tsx, do not render it here */}

      {/* SPLIT-PANE LAYOUT — 50/50 */}
      <main className="pt-14 grid grid-cols-1 lg:grid-cols-2" style={{ minHeight: 'calc(100vh)' }}>

        {/* ═══════════════════════════════════════════════════ */}
        {/* LEFT PANEL — Control Center */}
        {/* ═══════════════════════════════════════════════════ */}
        <div className="flex flex-col justify-center border-r border-white/10 px-8 lg:px-16 py-16">

          {/* Eyebrow Label */}
          <p className="font-mono text-xs text-emerald-500 uppercase tracking-wider mb-4">
            // AUTOMATED_DUE_DILIGENCE
          </p>

          {/* Headline */}
          <h1 className="text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.1] mb-6">
            Investment<br />WriteUp
          </h1>

          {/* Feature list */}
          <div className="mb-8">
            <p className="text-sm text-gray-400 mb-4">Generates a 4-part institutional memo:</p>
            <ul className="space-y-2">
              {[
                'Thesis Validation',
                'Insider Activity & Incentives',
                'Failure Mode Analysis',
                'Valuation & Assumption Checks'
              ].map((feature) => (
                <li key={feature} className="flex items-center gap-3 text-sm text-gray-500">
                  <span className="text-emerald-500 font-mono">[+]</span>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Input Field — matches WriteUp page */}
          <form onSubmit={handleSubmit} className="mb-6">
            <div className="flex gap-2">
              <input
                type="text"
                value={ticker}
                onChange={(e) => setTicker(e.target.value.toUpperCase())}
                placeholder="Enter Ticker (e.g. NVDA)..."
                className="flex-1 h-12 bg-zinc-900 border border-zinc-800 text-white px-4 font-mono text-sm placeholder-zinc-600 focus:outline-none focus:border-zinc-600 transition-colors"
              />
              <button
                type="submit"
                disabled={!ticker.trim()}
                className="h-12 px-6 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono uppercase tracking-wider disabled:opacity-30 disabled:hover:bg-emerald-600 transition-colors"
              >
                Initialize
              </button>
            </div>
          </form>

          {/* Quick-fill tickers */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-xs text-zinc-600 uppercase tracking-widest">Recent Scans:</span>
            {['NVDA', 'PLTR', 'TSLA'].map((t) => (
              <button
                key={t}
                onClick={() => {
                  if (!session) { onSignIn(); return; }
                  setTicker(t);
                }}
                className="bg-zinc-900 border border-zinc-800 text-zinc-400 px-3 py-1 text-xs font-mono hover:border-zinc-600 hover:text-white transition-colors"
              >
                ${t}
              </button>
            ))}
          </div>

          {/* Footer links */}
          <div className="mt-auto pt-12">
            <div className="flex items-center gap-4 text-[10px] font-mono text-neutral-600 uppercase tracking-wider border-t border-white/10 pt-4">
              <Link to="/pricing" className="hover:text-neutral-400 transition-colors">Pricing</Link>
              <Link to="/about" className="hover:text-neutral-400 transition-colors">Methodology</Link>
              {session ? (
                <button onClick={handleSignOut} className="hover:text-red-400 transition-colors">Logout</button>
              ) : (
                <button onClick={onSignIn} className="hover:text-emerald-400 transition-colors">Sign In</button>
              )}
            </div>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════ */}
        {/* RIGHT PANEL — Methodology Preview (rendered as a report) */}
        {/* ═══════════════════════════════════════════════════ */}
        <div className="overflow-y-auto" style={{ maxHeight: 'calc(100vh - 3.5rem)' }}>
          <div className="px-8 lg:px-12 py-10">

            {/* Report Header */}
            <header className="mb-8 pb-6 border-b border-zinc-800">
              <p className="font-mono text-[10px] text-zinc-600 uppercase tracking-[0.2em] mb-1">
                Preview // Sample Output
              </p>
              <h2 className="text-lg font-semibold text-white tracking-tight">
                INSTITUTIONAL METHODOLOGY PREVIEW
              </h2>
            </header>

            {/* ── SECTION 01: INVESTMENT THESIS ── */}
            <section className="mb-10">
              <h3 className="font-mono text-xs uppercase tracking-widest text-gray-400 font-bold mb-4 border-l-2 border-emerald-500 pl-4">
                I. Investment Thesis
              </h3>
              <div className="text-sm text-gray-400 leading-relaxed space-y-3">
                <p>
                  <strong className="text-white font-semibold">Business rationale</strong>
                  <span className="text-gray-500"> – Synthesizes a bull/bear narrative from 10-K/10-Q filings, earnings call transcripts, and competitive landscape analysis. Isolates the core value drivers—revenue quality, moat durability, and unit economics—stripping away investor relations spin to expose the raw business reality.</span>
                </p>
                <p>
                  <strong className="text-white font-semibold">Management</strong>
                  <span className="text-gray-500"> – Identifies CEO/CFO ownership stakes, equity value in dollars, and compensation structure breakdown (salary vs. stock-based). Flags whether insider incentives are aligned with shareholders.</span>
                </p>
                <p>
                  <strong className="text-white font-semibold">Growth</strong>
                  <span className="text-gray-500"> – Extracts YoY revenue growth rates, key contract wins, and analyst forward estimates. Quantifies the growth trajectory with hard numbers, not adjectives.</span>
                </p>
                <p>
                  <strong className="text-white font-semibold">Margins</strong>
                  <span className="text-gray-500"> – Tracks gross margin expansion or contraction vs. prior quarters. Reports gross profit changes with exact YoY percentage shifts.</span>
                </p>
                <p>
                  <strong className="text-white font-semibold">Valuation</strong>
                  <span className="text-gray-500"> – Contextualizes current market cap and multiples against peer group averages. If EBITDA is negative, defaults to EV/Revenue. Never quotes a multiple in isolation.</span>
                </p>
                <p>
                  <strong className="text-white font-semibold">Catalysts</strong>
                  <span className="text-gray-500"> – Lists 3+ hard events with future dates: earnings announcements, contract milestones, product launches. Past events are never listed as catalysts.</span>
                </p>
              </div>
            </section>

            {/* ── SECTION 02: BUSINESS OVERVIEW ── */}
            <section className="mb-10">
              <h3 className="font-mono text-xs uppercase tracking-widest text-gray-400 font-bold mb-4 border-l-2 border-emerald-500 pl-4">
                II. Business Overview
              </h3>
              <div className="text-sm text-gray-400 leading-relaxed space-y-3">
                <p>
                  <strong className="text-white font-semibold">Company description</strong>
                  <span className="text-gray-500"> – Provides a factual overview of the company's founding, headquarters, core products, and market position. No marketing language—just what the business does and where it sits in the value chain.</span>
                </p>
                <p>
                  <strong className="text-white font-semibold">Products & services</strong>
                  <span className="text-gray-500"> – Breaks down revenue by segment with percentage allocations (e.g., Launch Services: 60%, Space Systems: 40%). Shows exactly where the money comes from.</span>
                </p>
                <p>
                  <strong className="text-white font-semibold">Geographic exposure</strong>
                  <span className="text-gray-500"> – Revenue split by region pulled from the 10-K. Lists specific percentages (e.g., North America: 70%, Asia-Pacific: 20%, Europe: 10%).</span>
                </p>
              </div>
            </section>

            {/* ── SECTION 03: MANAGEMENT ── */}
            <section className="mb-10">
              <h3 className="font-mono text-xs uppercase tracking-widest text-gray-400 font-bold mb-4 border-l-2 border-blue-500 pl-4">
                III. Management & Governance Audit
              </h3>
              <div className="text-sm text-gray-400 leading-relaxed space-y-3">
                <p>
                  <span className="text-gray-500">Audits the C-Suite (CEO/CFO/CTO) with individual profiles. Cross-references past capital allocation decisions with current compensation structures. Reports total comp with exact salary/bonus/stock split percentages. Flags excessive stock-based compensation (SBC), insider selling patterns, and governance red flags.</span>
                </p>
              </div>
            </section>

            {/* ── SECTION 04: RISKS ── */}
            <section className="mb-10">
              <h3 className="font-mono text-xs uppercase tracking-widest text-gray-400 font-bold mb-4 border-l-2 border-red-500 pl-4">
                IV. Failure Mode Analysis (Pre-Mortem)
              </h3>
              <div className="text-sm text-gray-400 leading-relaxed space-y-3">
                <p>
                  <span className="text-gray-500">Inverts the thesis to ask: "What kills this company?" Scans for regulatory cliffs, technological obsolescence, balance sheet fragility, competition, supply chain risks, and key-person dependency. Each risk is a specific, actionable item—not a generic disclaimer.</span>
                </p>
              </div>
            </section>

            {/* ── SECTION 05: INSIDER ACTIVITY ── */}
            <section className="mb-10">
              <h3 className="font-mono text-xs uppercase tracking-widest text-gray-400 font-bold mb-4 border-l-2 border-amber-500 pl-4">
                V. Insider Activity & Valuation
              </h3>
              <div className="text-sm text-gray-400 leading-relaxed space-y-3">
                <p>
                  <span className="text-gray-500">Reports recent insider transactions with exact share counts and dollar values. Assesses net buying/selling activity and its signal. Contextualizes the current price against a dynamic peer group—analyzing relative valuation against growth rates (PEG), margins, and historical averages to determine if the premium is justified.</span>
                </p>
              </div>
            </section>

            {/* Data sources footer */}
            <div className="mt-6 pt-6 border-t border-zinc-800">
              <p className="font-mono text-[10px] text-zinc-600 uppercase tracking-[0.15em] mb-3">
                Data Sources
              </p>
              <div className="grid grid-cols-2 gap-x-6 gap-y-1">
                {[
                  'SEC.gov (10-K, 10-Q, 8-K, DEF 14A)',
                  'Earnings Call Transcripts',
                  'Reuters, Bloomberg, FT, WSJ',
                  'Investor Presentations',
                ].map((source) => (
                  <p key={source} className="flex items-start gap-2 text-xs text-neutral-500">
                    <span className="text-emerald-600 font-mono mt-px">+</span>
                    <span>{source}</span>
                  </p>
                ))}
              </div>
            </div>

            {/* Confidential */}
            <div className="mt-10 text-center">
              <p className="font-mono text-[9px] text-neutral-800 uppercase tracking-[0.3em]">
                Confidential — For Institutional Use Only
              </p>
            </div>

          </div>
        </div>

      </main>

      {/* PaywallModal is now global in App.tsx */}
    </div>
  );
};
