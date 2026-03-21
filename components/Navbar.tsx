import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, History, User, Zap } from 'lucide-react';
import { supabase } from '../src/lib/supabaseClient';
import { PaywallModal } from './PaywallModal';
import { Profile } from '../types';

interface NavbarProps {
  onReset?: () => void;
  onSignIn?: () => void;
  onHistoryToggle?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onReset, onSignIn, onHistoryToggle }) => {
  const [session, setSession] = useState<any>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [showInternalPaywall, setShowInternalPaywall] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) fetchProfile(session.user.id);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user) fetchProfile(session.user.id);
      else setProfile(null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchProfile = async (userId: string) => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    if (data) setProfile(data);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.relative')) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogoClick = () => {
    if (onReset) onReset();
    setIsDropdownOpen(false);
    navigate('/');
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  const handleSignIn = () => {
    if (onSignIn) {
      onSignIn();
    } else {
      setShowInternalPaywall(true);
    }
  };

  const isActive = (path: string) => location.pathname === path;

  // Calculate credits
  const isPro = profile?.is_paid || profile?.subscription_status === 'active';
  let runsLimit = 50;
  let runsUsed = 0;

  if (isPro) {
    runsLimit = profile?.runs_limit ?? 50;
    runsUsed = profile?.runs_count ?? 0;
  } else {
    runsLimit = 1;
    // For free users, we use 'free_reports_used' (or fallback to runs_count if needed)
    // Actually, my earlier code in edge function uses 'free_reports_used' primarily for free users. 
    // Let's check profile type again. I need to make sure I fetch 'free_reports_used' in fetchProfile.
    runsUsed = (profile as any)?.free_reports_used ?? 0;
  }

  const creditsLeft = Math.max(0, runsLimit - runsUsed);

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 h-14 flex items-center justify-between px-6 border-b border-white/10" style={{ backgroundColor: '#050505' }}>
        {/* Left: Logo */}
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2 cursor-pointer" onClick={handleLogoClick}>
            <svg viewBox="0 0 100 120" className="w-6 h-6 text-gray-300">
              <ellipse cx="50" cy="22" rx="18" ry="20" fill="currentColor" />
              <ellipse cx="50" cy="75" rx="38" ry="42" fill="currentColor" />
              <polygon points="50,40 42,55 50,70 58,55" fill="#050505" />
              <rect x="22" y="72" width="56" height="38" rx="2" fill="#050505" stroke="currentColor" strokeWidth="2" />
              <line x1="28" y1="82" x2="72" y2="82" stroke="currentColor" strokeWidth="2" />
              <line x1="28" y1="90" x2="72" y2="90" stroke="currentColor" strokeWidth="2" />
            </svg>
            <span className="font-bold text-sm tracking-tight text-gray-200 hidden sm:inline">InvestmentGurus</span>
          </div>
        </div>

        {/* Right: Nav Links */}
        <div className="hidden md:flex items-center gap-6">
          <div className="flex items-center gap-5 text-xs font-mono uppercase tracking-wider">
            <Link to="/" className={`transition-colors ${isActive('/') ? 'text-emerald-400' : 'text-gray-500 hover:text-gray-300'}`}>Home</Link>
            <Link to="/about" className={`transition-colors ${isActive('/about') ? 'text-emerald-400' : 'text-gray-500 hover:text-gray-300'}`}>Methodology</Link>
            <Link to="/pricing" className={`transition-colors ${isActive('/pricing') ? 'text-emerald-400' : 'text-gray-500 hover:text-gray-300'}`}>Pricing</Link>
          </div>

          {/* Auth */}
          {session ? (
            <div className="flex items-center gap-4">
              {/* Credits Display */}
              <div className={`hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full border ${creditsLeft > 0 ? 'bg-emerald-950/30 border-emerald-900/50' : 'bg-red-950/30 border-red-900/50'}`}>
                <Zap className={`w-3 h-3 ${creditsLeft > 0 ? 'text-emerald-400 fill-emerald-400' : 'text-red-400 fill-red-400'}`} />
                <span className={`text-[10px] font-mono font-medium tracking-wide ${creditsLeft > 0 ? 'text-emerald-100' : 'text-red-100'}`}>
                  {creditsLeft} / {runsLimit} {isPro ? 'RUNS' : 'FREE RUN'}
                </span>
              </div>

              {onHistoryToggle && (
                <button
                  onClick={onHistoryToggle}
                  className="p-2 text-gray-500 hover:text-gray-300 transition-colors"
                  title="History"
                >
                  <History className="w-4 h-4" />
                </button>
              )}

              {/* User Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className={`p-2 transition-colors ${isDropdownOpen ? 'text-emerald-400' : 'text-gray-500 hover:text-emerald-400'}`}
                  title="User Menu"
                >
                  <User className="w-4 h-4" />
                </button>

                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-[#0a0a0a] border border-zinc-800 shadow-xl rounded-sm z-50 py-1 origin-top-right animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="px-4 py-2 border-b border-zinc-800">
                      <p className="text-[10px] font-mono text-gray-500 uppercase tracking-wider mb-1">Signed in as</p>
                      <p className="text-xs text-white truncate font-medium">{session.user.email}</p>
                      <div className={`mt-2 flex items-center gap-2 text-[10px] font-mono ${creditsLeft > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        <Zap className="w-3 h-3 fill-current" />
                        <span>{creditsLeft} {isPro ? 'Runs' : 'Free Run'} Left</span>
                      </div>
                    </div>

                    <Link
                      to="/account"
                      onClick={() => setIsDropdownOpen(false)}
                      className="block w-full text-left px-4 py-2 text-xs font-mono text-gray-400 hover:text-white hover:bg-zinc-900 uppercase tracking-wider transition-colors"
                    >
                      Account Settings
                    </Link>

                    <button
                      onClick={() => {
                        setIsDropdownOpen(false);
                        handleSignOut();
                      }}
                      className="block w-full text-left px-4 py-2 text-xs font-mono text-gray-400 hover:text-red-400 hover:bg-zinc-900 uppercase tracking-wider transition-colors"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <button onClick={handleSignIn} className="text-xs font-mono text-emerald-500 hover:text-emerald-400 uppercase tracking-wider transition-colors">
              Sign In
            </button>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 text-gray-400">
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="absolute top-14 left-0 right-0 border-b border-white/10 md:hidden" style={{ backgroundColor: '#050505' }}>
            <div className="flex flex-col p-4 gap-1 text-xs font-mono uppercase tracking-wider">

              <Link to="/" onClick={() => setMobileOpen(false)} className={`py-3 px-2 rounded ${isActive('/') ? 'text-emerald-400 bg-emerald-950/30' : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'}`}>Home</Link>

              <div className="border-t border-white/5 mt-2 pt-2">
                <Link to="/about" onClick={() => setMobileOpen(false)} className={`py-3 px-2 rounded block ${isActive('/about') ? 'text-emerald-400 bg-emerald-950/30' : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'}`}>Methodology</Link>
                <Link to="/pricing" onClick={() => setMobileOpen(false)} className={`py-3 px-2 rounded block ${isActive('/pricing') ? 'text-emerald-400 bg-emerald-950/30' : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'}`}>Pricing</Link>
              </div>

              <div className="border-t border-white/5 mt-2 pt-3">
                {session ? (
                  <>
                    <Link to="/account" onClick={() => setMobileOpen(false)} className="text-left w-full py-2 px-2 text-gray-400 hover:text-white">Account</Link>
                    <button onClick={handleSignOut} className="text-left w-full py-2 px-2 text-gray-400 hover:text-red-400">Logout</button>
                  </>
                ) : (
                  <button onClick={handleSignIn} className="text-left w-full py-2 px-2 text-emerald-500 hover:text-emerald-400">Sign In</button>
                )}
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Internal Paywall Modal */}
      <PaywallModal
        isOpen={showInternalPaywall}
        onClose={() => setShowInternalPaywall(false)}
        message="Sign in to access all features."
      />
    </>
  );
};
