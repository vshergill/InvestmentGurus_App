import React from 'react';
import { X, Zap, Lock, ArrowRight } from 'lucide-react';
import { Auth } from './Auth';

interface PaywallModalProps {
    isOpen: boolean;
    onClose: () => void;
    message?: string;
    mode?: 'signin' | 'upgrade'; // 'signin' for unauthenticated, 'upgrade' for free users out of credits
    session?: any; // Added to pass user id/email to checkout
}

export const PaywallModal: React.FC<PaywallModalProps> = ({ isOpen, onClose, message, mode = 'signin', session }) => {
    if (!isOpen) return null;

    const isUpgrade = mode === 'upgrade';
    const variantId = '1dbe6720-8912-46eb-9225-8e93b77af47a';
    let checkoutUrl = `https://investmentgurus.lemonsqueezy.com/checkout/buy/${variantId}`;

    if (session?.user) {
        const params = new URLSearchParams();
        if (session.user.email) params.append('checkout[email]', session.user.email);
        if (session.user.id) params.append('checkout[custom][user_id]', session.user.id);
        checkoutUrl += `?${params.toString()}`;
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop with heavy blur */}
            <div
                className="absolute inset-0 bg-black/85 backdrop-blur-md"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative w-full max-w-md border border-white/10 overflow-hidden" style={{ backgroundColor: '#050505' }}>
                {/* Gradient accent top bar */}
                <div className="h-1 w-full bg-gradient-to-r from-emerald-500 via-cyan-500 to-emerald-500" />

                {/* Close button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 p-1 text-gray-600 hover:text-gray-400 transition-colors z-10"
                >
                    <X className="w-5 h-5" />
                </button>

                {/* Content */}
                <div className="p-8">
                    {isUpgrade ? (
                        <>
                            {/* UPGRADE MODE — Aggressive conversion */}
                            <div className="flex items-center justify-center mb-6">
                                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
                                    <Lock className="w-8 h-8 text-emerald-400" />
                                </div>
                            </div>

                            <div className="text-center mb-6">
                                <h2 className="text-xl font-bold text-white mb-2">
                                    Your Free Report Has Been Used
                                </h2>
                                <p className="text-sm text-gray-400 leading-relaxed">
                                    Institutional research requires heavy computation across 5 live AI agents.
                                    Upgrade to Pro for 50 deep-dive memos per month.
                                </p>
                            </div>

                            {/* Value Props */}
                            <div className="space-y-3 mb-8">
                                {[
                                    '50 Institutional-Grade Reports / Month',
                                    'Real-Time Peer Valuation Comparisons',
                                    'SEC Filing & Insider Activity Analysis',
                                    'PDF Export with Clean Citations',
                                    'Full Report History & Search',
                                ].map((item, i) => (
                                    <div key={i} className="flex items-center gap-3">
                                        <Zap className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                                        <span className="text-xs text-gray-300 font-mono tracking-wide">{item}</span>
                                    </div>
                                ))}
                            </div>

                            {/* CTA */}
                            <a
                                href={checkoutUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full flex items-center justify-center gap-2 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold tracking-wide transition-all duration-200 hover:shadow-lg hover:shadow-emerald-500/20"
                            >
                                Upgrade to Pro — $26/mo
                                <ArrowRight className="w-4 h-4" />
                            </a>

                            <p className="text-center text-[10px] text-gray-600 mt-3 font-mono">
                                Cancel anytime. No questions asked.
                            </p>
                        </>
                    ) : (
                        <>
                            {/* SIGNIN MODE — Original behavior */}
                            {message && (
                                <div className="mb-6 p-4 border border-emerald-900/50 text-center">
                                    <p className="text-xs font-mono text-emerald-500 uppercase tracking-wider">
                                        {message}
                                    </p>
                                </div>
                            )}

                            <div className="text-center mb-8">
                                <h2 className="text-2xl font-bold text-white mb-2">Access Required</h2>
                                <p className="text-xs font-mono text-gray-600 uppercase tracking-wider">
                                    Sign in to generate your first free report
                                </p>
                            </div>

                            <Auth onSuccess={onClose} />
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};
