import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { Home } from './components/Home';
import { About } from './components/About';
import { Pricing } from './components/Pricing';
import InvestmentWriteUp from './components/InvestmentWriteUp';
import AccountSettings from './components/AccountSettings';
import { HistorySidebar } from './components/HistorySidebar';
import { PaywallModal } from './components/PaywallModal';
import { supabase } from './src/lib/supabaseClient';
import { Navbar } from './components/Navbar';

function AppContent() {
  const [session, setSession] = useState<any>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const location = useLocation();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => setSession(session));
    return () => subscription.unsubscribe();
  }, []);

  // Close history when changing routes
  useEffect(() => {
    setHistoryOpen(false);
  }, [location.pathname]);

  const isWriteUpPage = location.pathname.startsWith('/report/');

  return (
    <>
      {/* Global Navbar for all pages except Home (which has its own layout) and WriteUp (which handles its own nav) 
          Actually, Home uses Navbar internally. To ensure consistency, we should probably pull Navbar OUT of pages.
          However, Home has a specific layout. Let's pass the props down or render Navbar here if possible. 
          
          Looking at Home.tsx, it renders Navbar. 
          Looking at AccountSettings.tsx, it renders Navbar.
          
          To fix the bug "make sure all nav bar features work", we need to pass the history toggler 
          to all pages so they can pass it to their Navbar.
      */}

      <Routes>
        <Route path="/" element={<Home
          session={session}
          onHistoryToggle={() => setHistoryOpen(true)}
          onSignIn={() => setShowPaywall(true)}
        />} />
        <Route path="/about" element={<About
          session={session}
          onHistoryToggle={() => setHistoryOpen(true)}
          onSignIn={() => setShowPaywall(true)}
        />} />
        <Route path="/pricing" element={<Pricing
          session={session}
          onHistoryToggle={() => setHistoryOpen(true)}
          onSignIn={() => setShowPaywall(true)}
        />} />
        <Route path="/report/:ticker" element={<InvestmentWriteUp
          session={session}
          onHistoryToggle={() => setHistoryOpen(true)}
          onSignIn={() => setShowPaywall(true)}
        />} />
        <Route path="/account" element={<AccountSettings
          session={session}
          onHistoryToggle={() => setHistoryOpen(true)}
        />} />
      </Routes>

      <HistorySidebar isOpen={historyOpen} onClose={() => setHistoryOpen(false)} session={session} />
      <PaywallModal isOpen={showPaywall} onClose={() => setShowPaywall(false)} message={!session ? "Sign up to access full analysis." : undefined} />
    </>
  );
}

import { HelmetProvider } from 'react-helmet-async';

export default function App() {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </HelmetProvider>
  );
}