import React, { useEffect } from 'react';
import { Shield, Zap, Target, ArrowRight, Check, AlertCircle } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { supabase } from '../src/lib/supabaseClient';

interface PricingProps {
    session: any;
    onHistoryToggle: () => void;
    onSignIn: () => void;
}

export const Pricing: React.FC<PricingProps> = ({ session, onHistoryToggle, onSignIn }) => {
    const location = useLocation();
    const message = location.state?.message;

    // Scroll to top when component mounts

    // Scroll to top when component mounts
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const tiers = [
        {
            name: 'InvestmentGurus Pro',
            price: '$26',
            period: '/mo',
            description: 'Unlimited decision support for active investors.',
            features: [
                '50 Comprehensive Runs / mo',
                'Investment WriteUp Access',
                'Premium Intelligence Tier',
                'Historical Analysis Archive',
                'Advanced Search & Filtering',
                'Priority Data Retrieval'
            ],
            cta: 'Go Guru',
            highlight: true
        }
    ];

    return (
        <div className="min-h-screen text-gray-200" style={{ backgroundColor: '#050505' }}>
            {/* Unified Navbar */}
            <Navbar onHistoryToggle={onHistoryToggle} onSignIn={onSignIn} />

            {/* Global HistorySidebar handled in App.tsx */}

            <main className="pt-14 py-16 px-6">
                {/* Alert Message */}
                {message && (
                    <div className="max-w-2xl mx-auto mb-10 p-4 border border-emerald-800/50 flex items-center gap-3 text-emerald-400 font-mono text-xs uppercase tracking-wider">
                        <AlertCircle className="w-4 h-4" />
                        {message}
                    </div>
                )}

                {/* Header */}
                <div className="max-w-4xl mx-auto text-center mb-16">
                    <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight">
                        Institutional Risk Infrastructure
                    </h1>
                    <div className="max-w-xl mx-auto p-4 border border-white/10">
                        <p className="text-xs font-mono text-gray-500 uppercase tracking-widest mb-2">Pricing</p>
                        <p className="text-sm text-gray-400">
                            "A Bloomberg Terminal costs $2,000/mo. InvestmentGurus gives you the same analytical lens for $26."
                        </p>
                    </div>
                </div>

                {/* Pricing Cards */}
                <div className="flex justify-center max-w-4xl mx-auto">
                    {tiers.map((tier) => (
                        <div
                            key={tier.name}
                            className={`relative p-8 border w-full max-w-md ${tier.highlight ? 'border-emerald-800/50 scale-105' : 'border-white/10'}`}
                        >
                            {tier.highlight && (
                                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-emerald-600 text-white text-[9px] font-mono font-bold uppercase tracking-widest px-3 py-1">
                                    Best Value
                                </div>
                            )}

                            <div className="mb-8">
                                <h3 className="text-xs font-mono uppercase tracking-widest text-gray-500 mb-2">{tier.name}</h3>
                                <div className="flex items-baseline gap-1 mb-4">
                                    <span className="text-4xl font-bold text-white">{tier.price}</span>
                                    <span className="text-gray-500 font-mono text-sm">{tier.period}</span>
                                </div>
                                <p className="text-sm text-gray-500">{tier.description}</p>
                            </div>

                            <div className="space-y-3 mb-8">
                                {tier.features.map((feature) => (
                                    <div key={feature} className="flex items-start gap-3">
                                        <Check className={`w-4 h-4 mt-0.5 ${tier.highlight ? 'text-emerald-500' : 'text-gray-600'}`} />
                                        <span className="text-xs text-gray-400 font-mono uppercase tracking-tight">{feature}</span>
                                    </div>
                                ))}
                            </div>

                            <button
                                onClick={() => {
                                    // LemonSqueezy Checkout Logic
                                    const variantId = '1dbe6720-8912-46eb-9225-8e93b77af47a';
                                    const checkoutUrl = `https://investmentgurus.lemonsqueezy.com/checkout/buy/${variantId}`;

                                    // Construct URL with prefilled user data
                                    const params = new URLSearchParams();
                                    if (session?.user?.email) {
                                        params.append('checkout[email]', session.user.email);
                                    }
                                    if (session?.user?.id) {
                                        params.append('checkout[custom][user_id]', session.user.id);
                                    }

                                    // Redirect
                                    window.location.href = `${checkoutUrl}?${params.toString()}`;
                                }}
                                className={`w-full py-4 font-mono text-xs font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 group ${tier.highlight
                                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                                    : 'border border-white/10 text-gray-400 hover:text-white hover:border-white/20'
                                    }`}>
                                {tier.cta} <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </button>
                        </div>
                    ))}
                </div>

                {/* Footer Features */}
                <div className="mt-20 max-w-3xl mx-auto border-t border-white/10 pt-12">
                    <p className="text-gray-600 font-mono text-[10px] uppercase tracking-widest mb-12 text-center">
                        Less than the cost of a trade commission to protect your entire portfolio.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="text-center">
                            <Shield className="w-5 h-5 text-gray-600 mx-auto mb-3" />
                            <h4 className="text-[10px] font-mono uppercase tracking-widest text-gray-300 mb-1">Risk Intelligence</h4>
                            <p className="text-[10px] text-gray-600 uppercase">Deterministic failure mode detection.</p>
                        </div>
                        <div className="text-center">
                            <Zap className="w-5 h-5 text-gray-600 mx-auto mb-3" />
                            <h4 className="text-[10px] font-mono uppercase tracking-widest text-gray-300 mb-1">Analysis Tier</h4>
                            <p className="text-[10px] text-gray-600 uppercase">Premium model with deep source grounding.</p>
                        </div>
                        <div className="text-center">
                            <Target className="w-5 h-5 text-gray-600 mx-auto mb-3" />
                            <h4 className="text-[10px] font-mono uppercase tracking-widest text-gray-300 mb-1">Decision Support</h4>
                            <p className="text-[10px] text-gray-600 uppercase">Not a signal generator. A thinking tool.</p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};
