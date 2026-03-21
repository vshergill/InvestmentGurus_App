import React, { useState, useEffect } from 'react';
import { supabase } from '../src/lib/supabaseClient';
import { Navbar } from './Navbar';
import { useNavigate } from 'react-router-dom';
import { User, CreditCard, Activity, LogOut } from 'lucide-react';

interface AccountSettingsProps {
    session: any;
    onHistoryToggle: () => void;
}

export default function AccountSettings({ session, onHistoryToggle }: AccountSettingsProps) {
    const [profile, setProfile] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        if (session) {
            fetchProfile(session.user.id);
        } else {
            // If no session is passed, and we are still loading (initial render), we might wait a bit or redirect.
            // App.tsx handles the session, so if it's null there, it's null here.
            // However, on refresh, session might be null initially. 
            // We should probably rely on the parent to handle the "loading" state of the session if possible, 
            // or just wait here. 
            // For now, let's keep it simple: if session becomes available, fetch profile.
            // If it remains null for too long, we might redirect. 
            // But App.tsx initializes session asynchronously.

            // Actually, we should probably not redirect immediately if session is null, 
            // because it might be loading.
            // But for now, let's assume if we are mounting and session is null, we might be logged out.
            // Let's add a small timeout or check if we should redirect.
            // Better yet, let's just listen to session changes.
        }
    }, [session]);

    // Redundant useEffect for session fetching removed.

    const fetchProfile = async (userId: string) => {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', userId)
                .single();

            if (error) throw error;
            setProfile(data);
        } catch (error) {
            console.error('Error fetching profile:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        navigate('/');
    };

    // If session is still loading in App.tsx, we might receive null initially.
    // We can show loading state until we are sure.
    // However, App.tsx doesn't expose "loading" state for session.
    // A simple check: if session is null, we can render "Not Signed In" or redirect.
    // But since we lift state, we rely on props.

    if (!session) {
        // Optionally redirect or show message. 
        // Since this is a protected route, we can redirect.
        // But we need to use useEffect for navigation.
        // Return null or loader for now.
        return <div className="min-h-screen bg-[#050505] text-white flex items-center justify-center font-mono text-xs uppercase tracking-widest">Please Sign In...</div>;
    }

    if (loading && !profile) return <div className="min-h-screen bg-[#050505] text-white flex items-center justify-center font-mono text-xs uppercase tracking-widest">Loading Account...</div>;

    // if (!session) return null; // Already handled above

    return (
        <div className="min-h-screen bg-[#050505] text-gray-200 font-sans">
            <Navbar onSignIn={() => { }} onHistoryToggle={onHistoryToggle} />

            <main className="max-w-4xl mx-auto px-6 py-20">
                <h1 className="text-3xl font-bold text-white mb-8 tracking-tight">Account Settings</h1>

                <div className="grid gap-6">
                    {/* Profile Card */}
                    <section className="bg-zinc-900/30 border border-zinc-800 p-6 rounded-sm">
                        <h2 className="flex items-center gap-2 text-sm font-mono uppercase tracking-widest text-emerald-500 mb-6 font-bold">
                            <User className="w-4 h-4" />
                            Profile
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-xs text-zinc-500 uppercase tracking-wider mb-2">Email</label>
                                <p className="text-white font-mono text-sm">{session.user.email}</p>
                            </div>
                            <div>
                                <label className="block text-xs text-zinc-500 uppercase tracking-wider mb-2">User ID</label>
                                <p className="text-zinc-500 font-mono text-xs break-all">{session.user.id}</p>
                            </div>
                        </div>
                    </section>

                    {/* Subscription Card */}
                    <section className="bg-zinc-900/30 border border-zinc-800 p-6 rounded-sm">
                        <h2 className="flex items-center gap-2 text-sm font-mono uppercase tracking-widest text-emerald-500 mb-6 font-bold">
                            <CreditCard className="w-4 h-4" />
                            Subscription
                        </h2>
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                                <label className="block text-xs text-zinc-500 uppercase tracking-wider mb-2">Current Plan</label>
                                <div className="flex items-center gap-2">
                                    <span className={`inline-block w-2 h-2 rounded-full ${profile?.is_paid ? 'bg-emerald-500' : 'bg-zinc-500'}`}></span>
                                    <p className="text-white font-medium text-lg">
                                        {profile?.is_paid ? 'Pro Membership' : 'Free Tier'}
                                    </p>
                                </div>
                                {profile?.current_period_end && (
                                    <p className="text-xs text-zinc-500 mt-1">Renews: {new Date(profile.current_period_end).toLocaleDateString()}</p>
                                )}
                            </div>

                            {profile?.is_paid ? (
                                <a
                                    href="https://investmentgurus.lemonsqueezy.com/billing"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-mono uppercase tracking-wider rounded-sm transition-colors text-center"
                                >
                                    Manage Billing
                                </a>
                            ) : (
                                <button
                                    onClick={() => navigate('/pricing')}
                                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono uppercase tracking-wider rounded-sm transition-colors"
                                >
                                    Upgrade to Pro
                                </button>
                            )}
                        </div>
                    </section>

                    {/* Usage Stats */}
                    <section className="bg-zinc-900/30 border border-zinc-800 p-6 rounded-sm">
                        <h2 className="flex items-center gap-2 text-sm font-mono uppercase tracking-widest text-emerald-500 mb-6 font-bold">
                            <Activity className="w-4 h-4" />
                            Usage Stats
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div>
                                <label className="block text-xs text-zinc-500 uppercase tracking-wider mb-2">Usage</label>
                                <p className="text-2xl font-mono text-white">
                                    {profile?.is_paid
                                        ? `${profile?.runs_count || 0} / ${profile?.runs_limit || 50}`
                                        : `${profile?.free_reports_used || 0} / 1`}
                                </p>
                            </div>
                            <div>
                                <label className="block text-xs text-zinc-500 uppercase tracking-wider mb-2">Last Active</label>
                                <p className="text-sm text-zinc-400 font-mono">
                                    {profile?.last_run_at ? new Date(profile.last_run_at).toLocaleString() : 'Never'}
                                </p>
                            </div>
                        </div>
                    </section>

                    <div className="mt-8 pt-8 border-t border-zinc-800">
                        <button onClick={handleSignOut} className="flex items-center gap-2 text-zinc-500 hover:text-red-400 transition-colors group">
                            <LogOut className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                            <span className="text-xs font-mono uppercase tracking-wider">Sign Out</span>
                        </button>
                    </div>
                </div>
            </main>
        </div>
    );
}
