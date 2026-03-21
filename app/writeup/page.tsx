'use client';

import { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Search, Loader2, Sparkles, TrendingUp, ChevronRight, BarChart3 } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: (string | undefined | null | false)[]) {
    return twMerge(clsx(inputs));
}

export default function InvestmentWriteUpPage() {
    const [ticker, setTicker] = useState('');
    const [loading, setLoading] = useState(false);
    const [report, setReport] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!ticker.trim()) return;

        setLoading(true);
        setError(null);
        setReport(null);

        try {
            const res = await fetch('/api/writeup/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ticker: ticker.toUpperCase() }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Failed to generate report');
            }

            setReport(data.report);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen selection:bg-cyan-500/30 selection:text-cyan-200 bg-slate-950">
            {/* Background Effects */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-blue-600/10 blur-[120px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-cyan-600/10 blur-[120px]" />
            </div>

            <div className="max-w-5xl mx-auto px-6 py-20 md:py-32">

                {/* Hero Section */}
                <div className="text-center space-y-8 mb-20 animate-in fade-in slide-in-from-bottom-4 duration-700">
                    <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-4 hover:border-white/20 transition-colors cursor-default">
                        <Sparkles className="w-4 h-4 text-cyan-400" />
                        <span className="text-xs font-medium text-slate-300 tracking-wide uppercase">AI-Powered Equity Research</span>
                    </div>

                    <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-white">
                        Investment<span className="text-transparent bg-clip-text bg-gradient-to-br from-blue-400 to-cyan-400">WriteUp</span>
                    </h1>

                    <p className="text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
                        Institutional-grade investment memorandums generated in seconds.
                        Powered by real-time market data and advanced synthesis.
                    </p>
                </div>

                {/* Search Box */}
                <div className="relative max-w-2xl mx-auto mb-24 animate-in fade-in slide-in-from-bottom-8 duration-700 delay-100">
                    <form onSubmit={handleSearch} className="group relative z-10">
                        {/* Glow Effect */}
                        <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 via-cyan-500 to-blue-500 rounded-2xl opacity-20 group-hover:opacity-40 blur-lg transition duration-500 animate-gradient-x"></div>

                        <div className="relative flex items-center bg-slate-900/80 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl transition-all duration-300 focus-within:border-blue-500/50 focus-within:ring-1 focus-within:ring-blue-500/50">
                            <div className="pl-6 text-slate-500">
                                <Search className="w-6 h-6" />
                            </div>
                            <input
                                type="text"
                                value={ticker}
                                onChange={(e) => setTicker(e.target.value)}
                                placeholder="Search ticker (e.g. NVDA, PLTR)"
                                className="w-full bg-transparent px-4 py-6 text-white placeholder-slate-500 focus:outline-none text-xl font-medium tracking-wide uppercase placeholder:normal-case"
                                disabled={loading}
                            />
                            <div className="pr-2">
                                <button
                                    type="submit"
                                    disabled={loading || !ticker}
                                    className={cn(
                                        "p-4 rounded-xl transition-all duration-300 flex items-center justify-center min-w-[3.5rem]",
                                        loading
                                            ? "bg-slate-800 text-slate-500 cursor-not-allowed"
                                            : "bg-blue-600 hover:bg-blue-500 text-white shadow-lg hover:shadow-blue-500/25 active:scale-95"
                                    )}
                                >
                                    {loading ? (
                                        <Loader2 className="w-6 h-6 animate-spin" />
                                    ) : (
                                        <ChevronRight className="w-6 h-6" />
                                    )}
                                </button>
                            </div>
                        </div>
                    </form>

                    {/* Quick Suggestions (Optional visual polish) */}
                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-sm text-slate-500">
                        <span>Trending:</span>
                        {['NVDA', 'TSLA', 'AAPL', 'MSFT'].map(t => (
                            <button
                                key={t}
                                onClick={() => setTicker(t)}
                                className="px-3 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/20 transition-all text-slate-400 hover:text-white"
                            >
                                {t}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Loading State - Premium Experience */}
                {loading && (
                    <div className="max-w-3xl mx-auto text-center py-20 animate-in fade-in duration-700">
                        <div className="relative inline-flex items-center justify-center mb-8">
                            <div className="absolute inset-0 bg-blue-500 blur-2xl opacity-20 animate-pulse"></div>
                            <div className="relative bg-slate-900 border border-white/10 p-6 rounded-2xl shadow-2xl">
                                <Loader2 className="w-10 h-10 text-cyan-400 animate-spin" />
                            </div>
                        </div>
                        <h3 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-200 to-cyan-200 mb-3">
                            Synthesizing Market Intelligence
                        </h3>
                        <div className="flex items-center justify-center gap-2 text-slate-400">
                            <span className="block w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce"></span>
                            <span className="block w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce delay-100"></span>
                            <span className="block w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce delay-200"></span>
                        </div>
                    </div>
                )}

                {/* Error State */}
                {error && (
                    <div className="max-w-2xl mx-auto bg-red-500/5 backdrop-blur-md border border-red-500/20 rounded-2xl p-6 flex flex-col items-center text-center animate-in fade-in zoom-in-95 duration-300">
                        <div className="p-3 bg-red-500/10 rounded-full mb-4">
                            <BarChart3 className="w-8 h-8 text-red-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-red-200 mb-2">Analysis Failed</h3>
                        <p className="text-red-300/70">{error}</p>
                    </div>
                )}

                {/* Report Display */}
                {report && (
                    <div className="animate-in fade-in slide-in-from-bottom-12 duration-1000">
                        <div className="relative bg-slate-900/70 backdrop-blur-2xl rounded-3xl border border-white/10 shadow-2xl overflow-hidden ring-1 ring-white/5">
                            {/* Decorative Top Bar */}
                            <div className="h-2 w-full bg-gradient-to-r from-blue-500 via-cyan-500 to-blue-500 opacity-50"></div>

                            <div className="p-8 md:p-16">
                                <div className="flex items-center gap-4 mb-12 pb-8 border-b border-white/5">
                                    <div className="p-3 bg-blue-500/10 rounded-xl">
                                        <TrendingUp className="w-8 h-8 text-blue-400" />
                                    </div>
                                    <div>
                                        <h2 className="text-2xl font-bold text-white tracking-tight">{ticker.toUpperCase()} Investment Memorandum</h2>
                                        <p className="text-slate-400 text-sm mt-1">{new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                                    </div>
                                </div>

                                <article className="prose prose-invert prose-lg max-w-none prose-headings:font-bold prose-headings:text-slate-100 prose-p:text-slate-400 prose-strong:text-cyan-100 prose-ul:text-slate-400 prose-li:marker:text-blue-500">
                                    <ReactMarkdown>{report}</ReactMarkdown>
                                </article>
                            </div>
                        </div>

                        <div className="mt-8 text-center">
                            <button
                                onClick={() => window.print()}
                                className="px-6 py-3 text-sm font-medium text-slate-400 hover:text-white transition-colors"
                            >
                                Download / Print Report
                            </button>
                        </div>
                    </div>
                )}

            </div>
        </main>
    );
}
