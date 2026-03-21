
import React, { useState, useEffect, useRef } from 'react';
import { Loader2, TrendingUp, BookOpen, AlertOctagon, RefreshCcw, ExternalLink, ArrowRight, Pencil, Check, Download, Search } from 'lucide-react';
import { supabase } from '../src/lib/supabaseClient';
import ReactMarkdown from 'react-markdown';
import SEO from './SEO';
import { Navbar } from './Navbar';
import { PaywallModal } from './PaywallModal';
import { useNavigate, useSearchParams, useParams } from 'react-router-dom';
import { fetchYFinancePrice } from '../services/yfinanceService';
import { saveReport, fetchReportById } from '../services/historyService';

interface Source {
    id: number;
    title: string;
    url: string;
    publisher: string;
}

// Citation badge component - superscript style
function CitationBadge({ num, source }: { num: number; source?: Source }) {
    const [showTooltip, setShowTooltip] = useState(false);

    return (
        <span className="relative inline-block align-top" style={{ fontSize: '0.6em', lineHeight: '0' }}>
            <a
                href={source?.url || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-500 hover:text-emerald-400 font-bold ml-0.5 cursor-pointer no-underline"
                onMouseEnter={() => setShowTooltip(true)}
                onMouseLeave={() => setShowTooltip(false)}
                onClick={(e) => e.stopPropagation()}
            >
                [{num}]
            </a>
            {showTooltip && source && (
                <div className="absolute z-50 bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 border border-zinc-800 shadow-xl bg-zinc-950 text-xs rounded-sm">
                    <p className="text-slate-200 font-medium line-clamp-2 mb-1">{source.title}</p>
                    <p className="text-slate-500 text-[10px] flex items-center gap-1">
                        <ExternalLink className="w-3 h-3" />
                        {source.publisher}
                    </p>
                </div>
            )}
        </span>
    );
}

function LoadingMessage() {
    const [currentStep, setCurrentStep] = useState(0);
    const steps = [
        { label: 'Extracting SEC Filings & Financial Data', duration: 3000 },
        { label: 'Scanning Balance Sheet & Ownership', duration: 2500 },
        { label: 'Analyzing Peer Valuation Multiples', duration: 3000 },
        { label: 'Synthesizing Qualitative Intelligence', duration: 4000 },
        { label: 'Formatting Institutional Memo', duration: 5000 },
    ];

    useEffect(() => {
        if (currentStep >= steps.length) return;
        const timer = setTimeout(() => {
            setCurrentStep(prev => Math.min(prev + 1, steps.length));
        }, steps[currentStep].duration);
        return () => clearTimeout(timer);
    }, [currentStep]);

    return (
        <div className="space-y-3 text-left max-w-xs mx-auto">
            {steps.map((step, idx) => {
                const isDone = idx < currentStep;
                const isActive = idx === currentStep;
                return (
                    <div key={idx} className={`flex items-center gap-3 transition-all duration-500 ${isDone ? 'opacity-100' : isActive ? 'opacity-100' : 'opacity-30'}`}>
                        <div className="w-5 h-5 flex items-center justify-center flex-shrink-0">
                            {isDone ? (
                                <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                            ) : isActive ? (
                                <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" />
                            ) : (
                                <div className="w-1.5 h-1.5 rounded-full bg-zinc-600" />
                            )}
                        </div>
                        <span className={`font-mono text-[11px] tracking-wide ${isDone ? 'text-emerald-400' : isActive ? 'text-white' : 'text-zinc-600'
                            }`}>
                            {step.label}
                        </span>
                    </div>
                );
            })}
            <p className="font-mono text-[10px] text-zinc-600 mt-4 text-center">
                5 AI agents working in parallel...
            </p>
        </div>
    );
}

// Process text to replace [1], [2], [1, 2] with citation badges
function processTextWithCitations(text: string, sources: Source[]): React.ReactNode[] {
    // Regex matches [1], [1, 2], [1, 2, 3] etc.
    const parts = text.split(/(\[\d+(?:,\s*\d+)*\])/g);

    return parts.map((part, index) => {
        // Check if part is a citation block like [1] or [1, 2]
        if (/^\[\d+(?:,\s*\d+)*\]$/.test(part)) {
            // Extract numbers from the brackets
            const numbers = part.replace(/[\[\]]/g, '').split(',').map(n => parseInt(n.trim(), 10));

            // Map each number to a badge if source exists
            const validBadges = numbers.map(num => {
                const source = sources.find(s => s.id === num);
                // Only render badge if source exists
                if (source) {
                    return <CitationBadge key={`${index}-${num}`} num={num} source={source} />;
                }
                return null;
            }).filter(Boolean);

            if (validBadges.length > 0) {
                return <span key={index} className="inline-flex gap-0.5">{validBadges}</span>;
            }
            // If no valid sources found for the numbers, return nothing (cleaner)
            // or return original text if you prefer to keep invalid hints. 
            // User asked to "make sure it is not included", so we return null.
            return null;
        }
        return <span key={index}>{part}</span>;
    });
}

// Section component for report
function ReportSection({ id, title, children, isRisk = false }: { id: string; title: string; children: React.ReactNode; isRisk?: boolean }) {
    return (
        <section id={id} className={`mb-12 scroll-mt-24 ${isRisk ? 'bg-red-950/20 -mx-8 px-8 py-6 border-l-2 border-red-500/50' : ''}`}>
            <h2 className="font-mono text-xs uppercase tracking-widest text-gray-400 font-bold mb-6 border-l-2 border-emerald-500 pl-4">
                {title}
            </h2>
            <div className="text-gray-300 leading-relaxed text-base">
                {children}
            </div>
        </section>
    );
}

// Key-Value Grid for metrics
function MetricGrid({ items }: { items: { label: string; value: string }[] }) {
    return (
        <div className="grid gap-2 my-6">
            {items.map((item, idx) => (
                <div key={idx} className="flex items-center gap-4">
                    <span className="font-mono text-xs text-gray-500 uppercase tracking-wider w-40">{item.label}</span>
                    <span className="flex-1 border-b border-dotted border-zinc-800"></span>
                    <span className="font-mono text-sm text-white font-bold">{item.value}</span>
                </div>
            ))}
        </div>
    );
}

// Custom markdown renderer with serif styling
function RichText({ content, sources }: { content: string; sources: Source[] }) {
    const lines = content.split('\n');
    let currentSection = '';

    return (
        <div className="space-y-4">
            {lines.map((line, idx) => {
                if (!line.trim()) return null;

                // H2 Headers (Section Headers)
                if (line.startsWith('## ')) {
                    const title = line.replace('## ', '');
                    const isRisk = title.toLowerCase().includes('risk');
                    // Generate ID from title for anchor links
                    const sectionId = title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
                    return (
                        <h2 key={idx} id={sectionId} className={`font-mono text-xs uppercase tracking-widest text-gray-400 font-bold mt-10 mb-4 border-l-2 ${isRisk ? 'border-red-500' : 'border-emerald-500'} pl-4 scroll-mt-24`}>
                            {title}
                        </h2>
                    );
                }

                // H3 Headers (Main Section Markers: I., II., III., IV., V.)
                if (line.startsWith('### ')) {
                    const title = line.replace('### ', '');
                    const isRisk = title.toLowerCase().includes('risk');
                    const isInsider = title.toLowerCase().includes('insider');
                    // Generate ID from title for anchor links (strip Roman numerals and clean up)
                    const sectionId = title
                        .replace(/^[IVX]+\.\s*/i, '') // Remove Roman numerals like "I. ", "II. "
                        .toLowerCase()
                        .replace(/\s+/g, '-')
                        .replace(/[^a-z0-9-]/g, '');
                    const borderColor = isRisk ? 'border-red-500' : isInsider ? 'border-amber-500' : 'border-emerald-500';
                    return (
                        <h3 key={idx} id={sectionId} className={`font-mono text-xs uppercase tracking-widest text-gray-400 font-bold mt-10 mb-4 border-l-2 ${borderColor} pl-4 scroll-mt-24`}>
                            {title}
                        </h3>
                    );
                }

                // Bold labels
                if (line.startsWith('**') && line.includes('**')) {
                    const boldMatch = line.match(/^\*\*([^*]+)\*\*\s*[–-]?\s*(.*)/);
                    if (boldMatch) {
                        return (
                            <p key={idx} className="text-gray-300 leading-relaxed text-base mb-3">
                                <strong className="text-white font-semibold">{boldMatch[1]}</strong>
                                {boldMatch[2] && (
                                    <span className="text-gray-400">
                                        {' – '}
                                        {processTextWithCitations(boldMatch[2], sources)}
                                    </span>
                                )}
                            </p>
                        );
                    }
                }

                // Skip source headers - catch all variations: "Sources:", "**Sources:**", "Sources", etc.
                if (
                    line.startsWith('**Sources:**') ||
                    line.startsWith('Sources:') ||
                    line.startsWith('Sources') && line.trim().length <= 10 ||
                    line.startsWith('---') ||
                    line.match(/^\[\d+\]/)
                ) {
                    return null;
                }

                // Regular paragraphs
                return (
                    <p key={idx} className="text-gray-300 leading-relaxed text-base mb-3">
                        {processTextWithCitations(line, sources)}
                    </p>
                );
            })}
        </div>
    );
}

// Sidebar Navigation — matches new report section structure
const BASE_SECTIONS = [
    { id: 'investment-thesis', label: 'Investment Thesis' },
    { id: 'business-overview', label: 'Business Overview' },
    { id: 'financial-performance', label: 'Financial Performance' },
    { id: 'valuation', label: 'Valuation' },
    { id: 'liquidity--capital-allocation', label: 'Liquidity' },
    { id: 'management--governance', label: 'Management' },
    { id: 'catalysts-detailed', label: 'Catalysts' },
    { id: 'risks--pre-mortem', label: 'Risks' },
];

// Conditional section inserted before Sources if detected in report
const INSIDER_SECTION = { id: 'insider-activity', label: 'Insider Activity' };
const SOURCES_SECTION = { id: 'sources', label: 'Sources' };

function SidebarNav({ activeSection, setActiveSection, report }: { activeSection: string; setActiveSection: (id: string) => void; report: string | null }) {
    // Build dynamic sections based on report content
    const sections = React.useMemo(() => {
        const result = [...BASE_SECTIONS];
        if (report && /insider\s*activity/i.test(report)) {
            result.push(INSIDER_SECTION);
        }
        result.push(SOURCES_SECTION);
        return result;
    }, [report]);

    const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
        e.preventDefault();

        // Immediately update active section for instant color change
        setActiveSection(id);

        const el = document.getElementById(id);
        if (el) {
            // Use 96px offset to match scroll-mt-24 CSS property (24 * 4px = 96px)
            const offset = 96;
            const elementPosition = el.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - offset;

            window.scrollTo({
                top: offsetPosition,
                behavior: 'smooth'
            });
        }
    };

    return (
        <nav className="hidden xl:block fixed right-8 top-1/2 -translate-y-1/2 w-44">
            <p className="font-mono text-[10px] text-zinc-600 uppercase tracking-widest mb-4">Contents</p>
            <ul className="space-y-2">
                {sections.map((section) => {
                    const isRisk = section.id === 'risks-&-pre-mortem';
                    const isInsider = section.id === 'insider-activity';
                    const isCatalyst = section.id === 'catalysts';
                    return (
                        <li key={section.id}>
                            <a
                                href={`#${section.id}`}
                                onClick={(e) => handleClick(e, section.id)}
                                className={`block font-mono text-[11px] tracking-wide py-1 transition-colors ${activeSection === section.id
                                    ? `${isRisk ? 'text-red-400 border-red-400' : isInsider ? 'text-amber-400 border-amber-400' : isCatalyst ? 'text-blue-400 border-blue-400' : 'text-emerald-400 border-emerald-400'} border-l-2 pl-3`
                                    : `${isRisk ? 'text-red-600/60 hover:text-red-400' : isInsider ? 'text-amber-600/60 hover:text-amber-400' : isCatalyst ? 'text-blue-600/60 hover:text-blue-400' : 'text-zinc-600 hover:text-zinc-400'} pl-4`
                                    }`}
                            >
                                {section.label}
                            </a>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}

interface InvestmentWriteUpProps {
    session: any;
    onHistoryToggle: () => void;
    onSignIn: () => void;
}

export default function InvestmentWriteUp({ session, onHistoryToggle, onSignIn }: InvestmentWriteUpProps) {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { ticker: urlTicker } = useParams<{ ticker: string }>();
    const [ticker, setTicker] = useState(urlTicker?.toUpperCase() || '');
    const [newSearchTicker, setNewSearchTicker] = useState('');
    const [companyName, setCompanyName] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [report, setReport] = useState<string | null>(null);
    const [sources, setSources] = useState<Source[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [activeSection, setActiveSection] = useState('investment-thesis');
    const [isEditing, setIsEditing] = useState(false);
    const [editedReport, setEditedReport] = useState<string | null>(null);
    const [showUpgradeModal, setShowUpgradeModal] = useState(false);
    const [userProfile, setUserProfile] = useState<{ is_paid: boolean; free_reports_used: number } | null>(null);
    const hasTriggered = useRef(false);

    const lastFetchedTicker = useRef<string | null>(null);

    // Scroll to top when component mounts
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    // Fetch user profile to track free run usage
    useEffect(() => {
        const fetchProfile = async () => {
            if (!session?.user?.id) { setUserProfile(null); return; }
            const { data } = await supabase
                .from('profiles')
                .select('is_paid, free_reports_used, subscription_status')
                .eq('id', session.user.id)
                .single();
            if (data) {
                setUserProfile({
                    is_paid: data.is_paid === true || data.subscription_status === 'active',
                    free_reports_used: data.free_reports_used ?? 0,
                });
            }
        };
        fetchProfile();
    }, [session]);

    // Removed local session management - now receiving session from props

    // Load report from history if id is in URL
    useEffect(() => {
        const reportId = searchParams.get('id');
        if (reportId && session) {
            loadReportFromHistory(reportId);
        }
    }, [searchParams, session]);

    // Auto-trigger report generation when arriving from Home with a ticker
    useEffect(() => {
        const currentTicker = urlTicker?.toUpperCase();

        if (currentTicker && session && !loading && !error) {
            const reportId = searchParams.get('id');

            // Only generate specifically if we haven't fetched this ticker yet in this session
            // and we aren't loading a historical report
            if (!reportId && lastFetchedTicker.current !== currentTicker) {
                lastFetchedTicker.current = currentTicker;
                hasTriggered.current = true; // Keep for backward compat if used elsewhere, but main guard is above
                generateReport(currentTicker);
            }
        }
    }, [urlTicker, session, searchParams]);

    // Track active section on scroll
    useEffect(() => {
        let timeoutId: NodeJS.Timeout;

        const handleScroll = () => {
            // Throttle scroll events for better performance
            clearTimeout(timeoutId);
            timeoutId = setTimeout(() => {
                const dynamicSections = [...BASE_SECTIONS];
                if (report && /insider\s*activity/i.test(report)) {
                    dynamicSections.push(INSIDER_SECTION);
                }
                dynamicSections.push(SOURCES_SECTION);
                const sectionIds = dynamicSections.map(s => s.id);

                // Find the section that's currently most visible
                // Use 120px threshold (slightly above our 96px scroll offset)
                let foundSection = '';

                for (const id of sectionIds) {
                    const el = document.getElementById(id);
                    if (el) {
                        const rect = el.getBoundingClientRect();
                        // Section is active if its top is within viewport and above 120px
                        if (rect.top >= 0 && rect.top <= 120) {
                            foundSection = id;
                            break;
                        }
                        // Or if we're scrolled past it but not past the next section
                        if (rect.top < 0 && rect.bottom > 120) {
                            foundSection = id;
                        }
                    }
                }

                if (foundSection && foundSection !== activeSection) {
                    setActiveSection(foundSection);
                }
            }, 50); // 50ms throttle
        };

        window.addEventListener('scroll', handleScroll);
        handleScroll(); // Call once on mount to set initial state

        return () => {
            window.removeEventListener('scroll', handleScroll);
            clearTimeout(timeoutId);
        };
    }, [report, activeSection]);

    const loadReportFromHistory = async (reportId: string) => {
        if (!reportId) return;
        setLoading(true);
        try {
            const { data, error } = await fetchReportById(reportId);
            if (error) throw error;

            if (data) {
                setTicker(data.ticker || '');
                setCompanyName(data.company_name || '');
                setReport(data.report_content || '');
                // Ensure sources is always an array to prevent map errors
                const safeSources = Array.isArray(data.sources) ? data.sources : [];
                setSources(safeSources);
            }
        } catch (err) {
            console.error("Failed to load history:", err);
            setError("Could not load historical report. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const generateReport = async (tickerSymbol: string) => {
        if (!tickerSymbol.trim()) return;

        if (!session) {
            localStorage.setItem('pendingWriteUpTicker', tickerSymbol.toUpperCase());
            onSignIn();
            return;
        }

        // Client-side pre-flight: block free users who have used their 1 free report
        if (userProfile && !userProfile.is_paid && userProfile.free_reports_used >= 1) {
            setShowUpgradeModal(true);
            return;
        }

        localStorage.removeItem('pendingWriteUpTicker');

        setTicker(tickerSymbol.toUpperCase());
        setLoading(true);
        setError(null);
        setReport(null);
        setSources([]);

        try {
            const quote = await fetchYFinancePrice(tickerSymbol.toUpperCase());
            const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;

            // Get the user's JWT for auth inside the Edge Function
            const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
            const accessToken = sessionData?.session?.access_token || session?.access_token;

            if (!accessToken || sessionError) {
                console.warn('[Auth] Session fetch failed, prompting sign-in:', sessionError?.message);
                onSignIn();
                return;
            }

            // Use the anon key for the Authorization header (gateway JWT verification)
            // and pass the user's JWT via x-user-token so the Edge Function can auth the user.
            // This matches the pattern used by get-market-data which works reliably.
            const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

            const response = await fetch(`${supabaseUrl}/functions/v1/generate-writeup`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${anonKey}`,
                    'x-user-token': accessToken,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    ticker: tickerSymbol.toUpperCase(),
                    companyName: quote.longName
                })
            });

            if (!response.ok) {
                // Handle 402 (usage limit) — show upgrade paywall if it's the free limit
                if (response.status === 402) {
                    const errorText = await response.text();

                    // If it's a Pro user hitting their 50 limit, the message starts with "Monthly limit reached"
                    if (errorText.includes("Monthly limit")) {
                        throw new Error(JSON.parse(errorText).error || 'Monthly limit reached.');
                    }

                    // Refresh profile to reflect the exhausted state
                    if (session?.user?.id) {
                        const { data: refreshedProfile } = await supabase
                            .from('profiles')
                            .select('is_paid, free_reports_used, subscription_status')
                            .eq('id', session.user.id)
                            .single();
                        if (refreshedProfile) {
                            setUserProfile({
                                is_paid: refreshedProfile.is_paid === true || refreshedProfile.subscription_status === 'active',
                                free_reports_used: refreshedProfile.free_reports_used ?? 0,
                            });
                        }
                    }

                    setShowUpgradeModal(true);
                    setLoading(false);
                    return;
                }
                const errorText = await response.text();
                throw new Error(`Analysis Failed (${response.status}): ${errorText.slice(0, 100)}...`);
            }

            const data = await response.json();
            if (data.error) throw new Error(data.error);

            let cleanReport = data.report;
            if (cleanReport) {
                // Remove redundant Date and Company Name headers if present
                const lines = cleanReport.split(/\r?\n/);
                const filteredLines = lines.filter((line: string) => {
                    const trimmedLine = line.trim();
                    if (/^(\*\*|__)?Date(\*\*|__)?\s*[:\-–]/i.test(trimmedLine)) return false;
                    if (/^##\s+.*\(\w+\)$/.test(trimmedLine)) return false;
                    if (/^.*\(\w+\)$/.test(trimmedLine) && trimmedLine.length < 100) return false;
                    return true;
                });
                cleanReport = filteredLines.join('\n').trim();
            }

            setReport(cleanReport);
            setSources(data.sources || []);
            setCompanyName(quote.longName || null);

            // Update local free run counter so UI reflects the new count without a page reload
            if (userProfile && !userProfile.is_paid) {
                setUserProfile(prev => prev ? { ...prev, free_reports_used: prev.free_reports_used + 1 } : prev);
            }

            if (session?.user?.id) {
                await saveReport(session.user.id, tickerSymbol.toUpperCase(), quote.longName || null, data.report, data.sources || []);
            }
        } catch (err: any) {
            console.error("WriteUp Error:", err);
            setError(err.message || 'Failed to generate report');
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (!ticker.trim()) return;
        generateReport(ticker);
    };

    const handleNewSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newSearchTicker.trim()) return;

        // Prevent duplicate submissions if already loading or same ticker
        if (loading) return;

        const nextTicker = newSearchTicker.toUpperCase();

        // Clearing state to show "fresh" loading screen when route changes
        setReport(null);
        setSources([]);
        setError(null);
        setIsEditing(false);
        setEditedReport(null);
        setTicker(nextTicker);
        setNewSearchTicker('');

        // Reset our tracker so the effect knows to fire for this new ticker
        lastFetchedTicker.current = null;

        navigate(`/report/${nextTicker}`);
    };

    // Toggle edit mode
    const toggleEdit = () => {
        if (!isEditing) {
            setEditedReport(report);
        } else {
            if (editedReport) {
                setReport(editedReport);
            }
        }
        setIsEditing(!isEditing);
    };

    // Download report as professional PDF
    const downloadReport = () => {
        const printWindow = window.open('', '_blank');
        if (!printWindow) return;

        const content = isEditing ? editedReport : report;
        const dateStr = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

        const htmlContent = (content || '')
            .replace(/^### (.+)$/gm, '<h3 style="font-size: 14px; font-weight: 600; color: #1a1a1a; margin: 24px 0 12px 0; text-transform: uppercase; letter-spacing: 1px; border-bottom: 1px solid #e5e5e5; padding-bottom: 8px;">$1</h3>')
            .replace(/^## (.+)$/gm, '<h2 style="font-size: 16px; font-weight: 700; color: #1a1a1a; margin: 32px 0 16px 0;">$1</h2>')
            .replace(/\*\*([^*]+)\*\*/g, '<strong style="color: #1a1a1a;">$1</strong>')
            .replace(/\[([0-9]+)\]/g, '<sup style="font-size: 10px; color: #666;">[$1]</sup>')
            .replace(/\n/g, '<br/>');

        const sourcesHtml = sources.map(s =>
            `<div style="margin-bottom: 8px; font-size: 11px;">
                <span style="color: #10b981; font-weight: 600;">[${s.id}]</span> 
                <span style="color: #333;">${s.title}</span> - 
                <span style="color: #666;">${s.publisher}</span>
            </div>`
        ).join('');

        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>${ticker.toUpperCase()} Investment Memorandum</title>
                <style>
                    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
                    * { margin: 0; padding: 0; box-sizing: border-box; }
                    body { 
                        font-family: 'Inter', -apple-system, sans-serif; 
                        font-size: 12px; 
                        line-height: 1.6; 
                        color: #333; 
                        padding: 40px 60px;
                        max-width: 800px;
                        margin: 0 auto;
                    }
                    .header { border-bottom: 2px solid #1a1a1a; padding-bottom: 20px; margin-bottom: 30px; }
                    .ticker { font-size: 11px; letter-spacing: 2px; color: #10b981; text-transform: uppercase; font-weight: 600; margin-bottom: 8px; }
                    .title { font-size: 28px; font-weight: 700; color: #1a1a1a; margin-bottom: 8px; }
                    .date { font-size: 11px; color: #666; text-transform: uppercase; letter-spacing: 1px; }
                    .content { margin-bottom: 40px; }
                    .sources { border-top: 1px solid #e5e5e5; padding-top: 20px; margin-top: 40px; }
                    .sources-title { font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; color: #666; margin-bottom: 16px; }
                .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e5e5; font-size: 10px; color: #999; text-align: center; }
                    .watermark { font-size: 9px; color: #bbb; margin-top: 8px; letter-spacing: 0.5px; }
                    @media print { body { padding: 20px 40px; } }
                </style>
            </head>
            <body>
                <div class="header">
                    <div class="ticker">${ticker.toUpperCase()} / ${companyName || 'Company'}</div>
                    <div class="title">Investment Memorandum</div>
                    <div class="date">${dateStr}</div>
                </div>
                <div class="content">${htmlContent}</div>
                <div class="sources">
                    <div class="sources-title">Sources</div>
                    ${sourcesHtml}
                </div>
                <div class="footer">
                    CONFIDENTIAL - For Institutional Use Only
                    <div class="watermark">Generated by InvestmentGurus.io</div>
                </div>
            </body>
            </html>
        `);
        printWindow.document.close();

        setTimeout(() => {
            printWindow.print();
        }, 500);
    };

    return (
        <div className="min-h-screen text-gray-200" style={{ backgroundColor: '#050505', fontFamily: "'Inter', sans-serif" }}>
            <Navbar
                onReset={() => navigate('/')}
                onSignIn={onSignIn}
                onHistoryToggle={onHistoryToggle}
            />

            {/* Global HistorySidebar and PaywallModal are handled in App.tsx */}

            <main className="pt-14">

                {/* INLINE SEARCH HEADER — always visible */}
                <div className="border-b border-white/10 px-6 py-3 flex items-center gap-4">
                    <button
                        onClick={() => navigate('/')}
                        className="text-xs font-mono text-zinc-500 hover:text-white uppercase tracking-wider transition-colors"
                    >
                        ← Home
                    </button>
                    <div className="w-px h-5 bg-zinc-800" />
                    <form onSubmit={handleNewSearch} className="flex items-center gap-2 flex-1 max-w-md">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-600" />
                            <input
                                type="text"
                                value={newSearchTicker}
                                onChange={(e) => setNewSearchTicker(e.target.value.toUpperCase())}
                                placeholder="New ticker..."
                                className="w-full h-8 bg-zinc-900 border border-zinc-800 text-white pl-9 pr-3 font-mono text-xs placeholder-zinc-600 focus:outline-none focus:border-zinc-600 transition-colors"
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={!newSearchTicker.trim()}
                            className="h-8 px-4 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-mono uppercase tracking-wider disabled:opacity-30 transition-colors"
                        >
                            Go
                        </button>
                    </form>
                    <div className="ml-auto flex items-center gap-3">
                        {/* Free tier run counter */}
                        {session && userProfile && !userProfile.is_paid && (
                            <button
                                onClick={() => setShowUpgradeModal(true)}
                                className={`flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-mono uppercase tracking-widest border rounded-sm transition-colors ${
                                    userProfile.free_reports_used >= 1
                                        ? 'bg-red-950/50 border-red-700/50 text-red-400 hover:border-red-500'
                                        : 'bg-zinc-900 border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-white'
                                }`}
                            >
                                <span className={`w-1.5 h-1.5 rounded-full ${
                                    userProfile.free_reports_used >= 1 ? 'bg-red-400' : 'bg-zinc-500'
                                }`} />
                                {userProfile.free_reports_used >= 1
                                    ? 'Free limit reached — Upgrade'
                                    : `${1 - userProfile.free_reports_used} free run${1 - userProfile.free_reports_used !== 1 ? 's' : ''} left`
                                }
                            </button>
                        )}
                        {ticker && (
                            <p className="font-mono text-xs text-zinc-500">
                                Viewing: <span className="text-emerald-400">{ticker}</span>
                            </p>
                        )}
                    </div>
                </div>

                {/* Loading State */}
                {loading && (
                    <div className="max-w-2xl mx-auto px-6 py-32 text-center">
                        <div className="w-48 h-1 bg-zinc-800 overflow-hidden mx-auto mb-6 rounded-full relative">
                            <div className="h-full bg-emerald-500 animate-[loading_2s_ease-in-out_infinite] absolute top-0 left-0" style={{ width: '30%' }}></div>
                        </div>
                        <LoadingMessage />
                    </div>
                )}

                {/* Error State */}
                {error && (
                    <div className="max-w-2xl mx-auto px-6 py-20">
                        <div className="p-8 border border-red-900/50 text-center" style={{ backgroundColor: 'rgba(127, 29, 29, 0.1)' }}>
                            <div className="flex items-center justify-center gap-3 mb-4 text-red-500">
                                <AlertOctagon className="w-6 h-6" />
                                <h3 className="font-mono text-sm uppercase font-bold">Analysis Failed</h3>
                            </div>
                            <p className="text-gray-400 text-sm mb-6">{error}</p>
                            <button onClick={() => generateReport(ticker)} className="flex items-center gap-2 mx-auto px-4 py-2 bg-zinc-900 border border-zinc-800 text-gray-400 text-xs font-mono uppercase hover:text-gray-200 transition-all">
                                <RefreshCcw className="w-3 h-3" /> Retry
                            </button>
                        </div>
                    </div>
                )}

                {/* Waiting for auth — show paywall prompt if no session */}
                {!session && !loading && !report && !error && (
                    <div className="max-w-2xl mx-auto px-6 py-32 text-center">
                        <p className="font-mono text-xs text-zinc-500 uppercase tracking-widest mb-4">Authentication Required</p>
                        <p className="text-sm text-gray-400 mb-6">Sign in to generate your investment memorandum.</p>
                        <button
                            onClick={onSignIn}
                            className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono uppercase tracking-wider transition-colors"
                        >
                            Sign In
                        </button>
                    </div>
                )}

                {/* REPORT */}
                {report && (
                    <>
                        {/* Sidebar Navigation */}
                        <SidebarNav activeSection={activeSection} setActiveSection={setActiveSection} report={report} />

                        <div className="max-w-3xl mx-auto px-6 py-16">
                            {/* The "Paper" */}
                            <article className="bg-zinc-950 border border-zinc-800 p-8 md:p-12">
                                {/* Header Metadata */}
                                <header className="mb-8 pb-6 border-b border-zinc-800">
                                    <div className="flex items-start justify-between mb-4">
                                        <div>
                                            <p className="font-mono text-xs text-emerald-500 uppercase tracking-widest mb-1">
                                                {ticker.toUpperCase()} / {companyName?.toUpperCase() || 'COMPANY NAME'}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <button
                                                onClick={toggleEdit}
                                                className={`flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider transition-colors border rounded-sm ${isEditing
                                                    ? 'bg-emerald-600 border-emerald-600 text-white hover:bg-emerald-500'
                                                    : 'bg-transparent border-zinc-700 text-gray-400 hover:border-zinc-500 hover:text-white'
                                                    }`}
                                            >
                                                {isEditing ? (
                                                    <><Check className="w-3 h-3" /> Save</>
                                                ) : (
                                                    <><Pencil className="w-3 h-3" /> Edit</>
                                                )}
                                            </button>
                                            <button
                                                onClick={downloadReport}
                                                className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-800 border border-zinc-700 text-gray-300 text-[10px] font-mono uppercase tracking-wider hover:bg-zinc-700 hover:text-white transition-colors rounded-sm"
                                            >
                                                <Download className="w-3 h-3" /> PDF
                                            </button>
                                        </div>
                                    </div>
                                    <div className="flex items-end justify-between">
                                        <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
                                            Investment Memorandum
                                        </h1>
                                        <p className="font-mono text-xs text-gray-500 uppercase tracking-widest">
                                            {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase()}
                                        </p>
                                    </div>
                                </header>

                                {/* Report Content */}
                                <div className="prose prose-invert max-w-none">
                                    {isEditing ? (
                                        <textarea
                                            value={editedReport || ''}
                                            onChange={(e) => setEditedReport(e.target.value)}
                                            className="w-full min-h-[600px] bg-zinc-900 border border-zinc-700 text-gray-300 p-4 font-mono text-sm leading-relaxed focus:outline-none focus:border-emerald-500 resize-y"
                                            placeholder="Edit your report..."
                                        />
                                    ) : (
                                        <RichText content={report} sources={sources} />
                                    )}
                                </div>
                            </article>

                            {/* Sources Section */}
                            {sources.length > 0 && (
                                <div id="sources" className="mt-8 p-6 bg-zinc-950 border border-zinc-800 scroll-mt-24">
                                    <h4 className="font-mono text-xs text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                                        <BookOpen className="w-4 h-4" />
                                        Sources ({sources.length})
                                    </h4>
                                    <div className="grid gap-2">
                                        {sources.map((source) => (
                                            <a
                                                key={source.id}
                                                href={source.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-start gap-3 p-2 hover:bg-zinc-900/50 transition-colors group"
                                            >
                                                <span className="flex-shrink-0 w-5 h-5 flex items-center justify-center bg-zinc-800 text-emerald-400 text-[10px] font-mono font-bold">
                                                    {source.id}
                                                </span>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm text-gray-300 line-clamp-1 group-hover:text-emerald-400 transition-colors">
                                                        {source.title}
                                                    </p>
                                                    <p className="text-[10px] text-zinc-600 flex items-center gap-1 mt-0.5">
                                                        <ExternalLink className="w-3 h-3" />
                                                        {source.publisher}
                                                    </p>
                                                </div>
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Actions */}
                            <div className="mt-8">
                                <button
                                    onClick={() => navigate('/')}
                                    className="text-xs font-mono text-gray-500 hover:text-emerald-400 uppercase tracking-widest transition-colors"
                                >
                                    ← New Search
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </main>

            {/* Upgrade Paywall Modal — triggers on 402 (free limit reached) */}
            <PaywallModal
                isOpen={showUpgradeModal}
                onClose={() => setShowUpgradeModal(false)}
                mode="upgrade"
                session={session}
            />

            <style>{`
                @keyframes loading {
                    0% { transform: translateX(-100%); }
                    100% { transform: translateX(250%); }
                }
            `}</style>
        </div>
    );
}
