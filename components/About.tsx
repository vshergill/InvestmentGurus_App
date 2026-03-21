import React, { useEffect, useState } from 'react';
import { Navbar } from './Navbar';
import { supabase } from '../src/lib/supabaseClient';

interface AboutProps {
    session: any;
    onHistoryToggle: () => void;
    onSignIn: () => void;
}

export const About: React.FC<AboutProps> = ({ session, onHistoryToggle, onSignIn }) => {

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <div className="min-h-screen text-gray-200" style={{ backgroundColor: '#000000' }}>
            <Navbar onHistoryToggle={onHistoryToggle} onSignIn={onSignIn} />

            {/* Global HistorySidebar handled in App.tsx */}

            <main className="pt-14">
                {/* 1. HEADER */}
                <section className="px-6 lg:px-16 py-16 border-b border-zinc-800">
                    <h1 className="text-5xl lg:text-6xl font-bold text-white tracking-tight mb-8">
                        Methodology
                    </h1>
                    <div className="bg-zinc-900/80 border border-zinc-800 px-6 py-4 font-mono text-sm">
                        <span className="text-gray-500">// </span>
                        <span className="text-emerald-400">"Every stock price is a bet on the future. We audit the bet."</span>
                    </div>
                </section>

                {/* 2. THE DEFINITION */}
                <section className="px-6 lg:px-16 py-16 border-b border-zinc-800">
                    <div className="border-l-4 border-emerald-500 bg-zinc-900/50 p-8">
                        <p className="text-xs font-mono text-gray-500 uppercase tracking-widest mb-4">WHAT WE BUILD</p>
                        <p className="text-lg text-gray-300 leading-relaxed">
                            <span className="text-white font-bold">InvestmentGurus</span> generates institutional-grade research memorandums for any US-listed public company. Each memo is sourced from SEC filings, institutional news, and real-time market data — not opinions, not predictions.
                        </p>
                    </div>
                    <div className="mt-8 border border-dashed border-zinc-700 bg-zinc-900/30 px-6 py-4 font-mono text-sm">
                        <span className="text-gray-600">/* core_question */</span>
                        <p className="text-white mt-2">"What must go right for this price to make sense?"</p>
                    </div>
                </section>

                {/* 3. THE 4-PART MEMO */}
                <section className="px-6 lg:px-16 py-16 border-b border-zinc-800">
                    <p className="text-xs font-mono text-gray-500 uppercase tracking-widest mb-8">THE MEMORANDUM — 4 SECTIONS</p>
                    <div className="divide-y divide-zinc-800">
                        {[
                            {
                                id: '01',
                                label: 'THESIS',
                                title: 'Investment Thesis',
                                desc: 'Business rationale, CEO ownership stake & compensation, revenue/EPS CAGR, current margins vs. historicals, and valuation multiples vs. peer group averages. Every claim is grounded in a number.',
                                color: 'text-emerald-500'
                            },
                            {
                                id: '02',
                                label: 'INSIDERS',
                                title: 'Insider Activity & Incentives',
                                desc: 'Recent insider buying and selling, executive compensation structure, stock-based compensation dilution, and alignment of management incentives with shareholders. Sourced from SEC Form 4 filings.',
                                color: 'text-blue-400'
                            },
                            {
                                id: '03',
                                label: 'FAILURE',
                                title: 'Failure Mode Analysis',
                                desc: 'A pre-mortem exercise. What kills the thesis? Regulatory risk, competitive threats, balance sheet fragility, customer concentration, and narrative reversals. Each risk is assessed for probability and severity.',
                                color: 'text-red-400'
                            },
                            {
                                id: '04',
                                label: 'VALUATION',
                                title: 'Valuation & Assumption Checks',
                                desc: 'Current multiples (P/E, EV/EBITDA, EV/Revenue) vs. peer group averages. Implied growth rates. Key assumptions the market is embedding in the stock price. If EBITDA is negative, EV/Revenue is quoted instead.',
                                color: 'text-amber-400'
                            }
                        ].map(item => (
                            <div key={item.id} className="py-8 grid grid-cols-12 gap-4 items-start">
                                <div className="col-span-2 lg:col-span-1">
                                    <span className="font-mono text-xs text-gray-600">{item.id}</span>
                                </div>
                                <div className="col-span-3 lg:col-span-2">
                                    <span className={`font-mono text-xs uppercase ${item.color}`}>{item.label}</span>
                                </div>
                                <div className="col-span-7 lg:col-span-3">
                                    <span className="text-white font-bold">{item.title}</span>
                                </div>
                                <div className="col-span-12 lg:col-span-6 mt-2 lg:mt-0">
                                    <span className="text-gray-400 text-sm leading-relaxed">{item.desc}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* 4. SOURCE PROTOCOL */}
                <section className="px-6 lg:px-16 py-16 border-b border-zinc-800">
                    <p className="text-xs font-mono text-gray-500 uppercase tracking-widest mb-4">DATA INTEGRITY</p>
                    <div className="border border-zinc-800 bg-zinc-900/50">
                        <div className="p-8 border-b border-zinc-800">
                            <p className="text-gray-300">
                                Every memorandum follows a strict <span className="text-white font-bold uppercase tracking-wide">Source Protocol</span>. AI-generated content is grounded exclusively in verified, institutional-tier sources.
                            </p>
                        </div>
                        <div className="grid grid-cols-1 lg:grid-cols-2">
                            <div className="p-6 bg-emerald-900/10 border-r border-zinc-800">
                                <p className="text-xs font-mono text-emerald-400 uppercase tracking-widest mb-4">TIER 1 — GOLD STANDARD</p>
                                <ul className="space-y-2 text-sm text-gray-300">
                                    <li className="flex gap-3"><span className="text-emerald-500 font-mono">+</span> SEC.gov (10-K, 10-Q, 8-K, DEF 14A)</li>
                                    <li className="flex gap-3"><span className="text-emerald-500 font-mono">+</span> Reuters, Bloomberg, Financial Times, WSJ</li>
                                    <li className="flex gap-3"><span className="text-emerald-500 font-mono">+</span> Earnings Transcripts & Investor Presentations</li>
                                    <li className="flex gap-3"><span className="text-emerald-500 font-mono">+</span> Company Investor Relations Pages</li>
                                </ul>
                            </div>
                            <div className="p-6 bg-red-900/5">
                                <p className="text-xs font-mono text-red-400 uppercase tracking-widest mb-4">BLACKLISTED (REJECTED)</p>
                                <ul className="space-y-2 text-sm text-gray-500">
                                    <li className="flex gap-3"><span className="text-gray-600 font-mono">✕</span> Seeking Alpha, Motley Fool, Zacks</li>
                                    <li className="flex gap-3"><span className="text-gray-600 font-mono">✕</span> Reddit, YouTube, TikTok, Twitter</li>
                                    <li className="flex gap-3"><span className="text-gray-600 font-mono">✕</span> MarketBeat, TipRanks, InvestorPlace</li>
                                    <li className="flex gap-3"><span className="text-gray-600 font-mono">✕</span> Any user-generated opinion content</li>
                                </ul>
                            </div>
                        </div>
                        <div className="p-6 border-t border-zinc-800">
                            <p className="text-xs text-gray-500 italic opacity-60">
                                Every source URL is cited in the final memorandum. No anonymous claims. No "analysts say." Named sources or it doesn't ship.
                            </p>
                        </div>
                    </div>
                </section>

                {/* 5. WHO THIS IS FOR */}
                <section className="px-6 lg:px-16 py-16 border-b border-zinc-800">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
                        <div className="p-8 border border-zinc-800 bg-zinc-900/50">
                            <p className="text-xs font-mono text-emerald-500 uppercase tracking-widest mb-6">TARGET_PROFILE</p>
                            <ul className="space-y-3 text-sm text-gray-300">
                                <li className="flex gap-3"><span className="text-emerald-500 font-mono">+</span> Retail investors who want institutional-quality research</li>
                                <li className="flex gap-3"><span className="text-emerald-500 font-mono">+</span> Fund managers who need rapid due diligence</li>
                                <li className="flex gap-3"><span className="text-emerald-500 font-mono">+</span> Analysts building investment committees</li>
                                <li className="flex gap-3"><span className="text-emerald-500 font-mono">+</span> Anyone making a high-conviction bet who wants a second opinion</li>
                            </ul>
                        </div>
                        <div className="p-8 border border-zinc-800 border-l-0 bg-zinc-900/30 opacity-70">
                            <p className="text-xs font-mono text-gray-600 uppercase tracking-widest mb-6">NOT_A_SUBSTITUTE_FOR</p>
                            <ul className="space-y-3 text-sm text-gray-500">
                                <li className="flex gap-3"><span className="text-gray-600 font-mono">-</span> Financial advice</li>
                                <li className="flex gap-3"><span className="text-gray-600 font-mono">-</span> Buy/sell recommendations</li>
                                <li className="flex gap-3"><span className="text-gray-600 font-mono">-</span> Trading signals or alerts</li>
                                <li className="flex gap-3"><span className="text-gray-600 font-mono">-</span> A replacement for your own judgment</li>
                            </ul>
                            <p className="text-xs text-gray-600 mt-6">
                                It is an <span className="text-gray-400">intelligence tool</span>, not a decision-maker.
                            </p>
                        </div>
                    </div>
                </section>

                {/* 6. FOOTER QUOTE */}
                <section className="px-6 lg:px-16 py-20">
                    <p className="text-xs font-mono text-gray-600 uppercase tracking-widest mb-6">WHY_WE_BUILT_THIS</p>
                    <p className="text-gray-500 leading-relaxed mb-8 max-w-3xl">
                        Most retail investors don't lose because they lack information. They lose because they don't audit the assumptions baked into the price. They buy stories without knowing which variables are already priced in.
                    </p>
                    <p className="text-gray-600 mb-8 max-w-3xl">
                        InvestmentGurus builds a research memo the way an institutional analyst would — source-cited, failure-aware, and brutally honest about what the numbers say.
                    </p>
                    <p className="text-xl text-white font-bold">
                        We don't predict. We audit.
                    </p>
                </section>
            </main>
        </div>
    );
};
