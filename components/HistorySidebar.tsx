import React, { useState, useEffect } from 'react';
import { History, X, FileText, FlaskConical, Trash2, ChevronRight, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { fetchCombinedHistory, deleteReport, deleteThesisResult, HistoryItem } from '../services/historyService';

interface HistorySidebarProps {
    isOpen: boolean;
    onClose: () => void;
    session: any;
}

function formatRelativeTime(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return date.toLocaleDateString();
}

function groupByDate(items: HistoryItem[]): Record<string, HistoryItem[]> {
    const groups: Record<string, HistoryItem[]> = {};
    items.forEach(item => {
        const label = formatRelativeTime(item.created_at);
        if (!groups[label]) groups[label] = [];
        groups[label].push(item);
    });
    return groups;
}

export const HistorySidebar: React.FC<HistorySidebarProps> = ({ isOpen, onClose, session }) => {
    const navigate = useNavigate();
    const [history, setHistory] = useState<HistoryItem[]>([]);
    const [loading, setLoading] = useState(false);
    const [deleting, setDeleting] = useState<string | null>(null);

    useEffect(() => {
        if (isOpen && session) loadHistory();
    }, [isOpen, session]);

    const loadHistory = async () => {
        setLoading(true);
        const { data, error } = await fetchCombinedHistory(50);
        if (!error && data) setHistory(data);
        setLoading(false);
    };

    const handleDelete = async (item: HistoryItem, e: React.MouseEvent) => {
        e.stopPropagation();
        setDeleting(item.id);
        const { error } = item.type === 'writeup'
            ? await deleteReport(item.id)
            : await deleteThesisResult(item.id);
        if (!error) setHistory(prev => prev.filter(h => h.id !== item.id));
        setDeleting(null);
    };

    const handleItemClick = (item: HistoryItem) => {
        onClose();
        if (item.type === 'writeup') navigate(`/report/${item.ticker}?id=${item.id}`);
        else navigate(`/?ticker=${item.ticker}&history=${item.id}`);
    };

    const groupedHistory = groupByDate(history);

    if (!isOpen) return null;

    return (
        <>
            {/* Backdrop */}
            <div className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm" onClick={onClose} />

            {/* Sidebar */}
            <div className="fixed left-0 top-0 h-full w-80 z-50 flex flex-col border-r border-white/10" style={{ backgroundColor: '#050505' }}>
                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-white/10">
                    <div className="flex items-center gap-2">
                        <History className="w-5 h-5 text-emerald-500" />
                        <h2 className="font-mono text-sm uppercase tracking-widest text-gray-200">History</h2>
                    </div>
                    <button onClick={onClose} className="p-1 hover:bg-white/5 transition-colors">
                        <X className="w-5 h-5 text-gray-600" />
                    </button>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-4">
                    {!session ? (
                        <div className="text-center py-12">
                            <History className="w-12 h-12 text-gray-800 mx-auto mb-4" />
                            <p className="text-gray-600 text-sm">Sign in to view your history</p>
                        </div>
                    ) : loading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="w-6 h-6 text-emerald-500 animate-spin" />
                        </div>
                    ) : history.length === 0 ? (
                        <div className="text-center py-12">
                            <FileText className="w-12 h-12 text-gray-800 mx-auto mb-4" />
                            <p className="text-gray-600 text-sm">No reports yet</p>
                            <p className="text-gray-700 text-xs mt-1">Generate a report to see it here</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {Object.entries(groupedHistory).map(([dateLabel, items]) => (
                                <div key={dateLabel}>
                                    <h3 className="text-[10px] font-mono text-gray-700 uppercase tracking-widest mb-2">
                                        {dateLabel}
                                    </h3>
                                    <div className="space-y-1">
                                        {items.map(item => (
                                            <div
                                                key={item.id}
                                                onClick={() => handleItemClick(item)}
                                                className="group flex items-center gap-3 p-3 hover:bg-white/5 cursor-pointer transition-colors"
                                            >
                                                {/* Icon */}
                                                <div className={`p-2 ${item.type === 'writeup' ? 'bg-emerald-900/20' : 'bg-blue-900/20'}`}>
                                                    {item.type === 'writeup' ? (
                                                        <FileText className="w-4 h-4 text-emerald-500" />
                                                    ) : (
                                                        <FlaskConical className="w-4 h-4 text-blue-500" />
                                                    )}
                                                </div>

                                                {/* Content */}
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <span className="font-mono text-sm font-bold text-gray-200">
                                                            {item.ticker}
                                                        </span>
                                                        <span className={`text-[9px] font-mono uppercase px-1.5 py-0.5 ${item.type === 'writeup'
                                                            ? 'bg-emerald-900/50 text-emerald-400'
                                                            : 'bg-blue-900/50 text-blue-400'
                                                            }`}>
                                                            {item.type === 'writeup' ? 'WriteUp' : 'Thesis'}
                                                        </span>
                                                    </div>
                                                    {item.company_name && (
                                                        <p className="text-[10px] text-gray-600 truncate">
                                                            {item.company_name}
                                                        </p>
                                                    )}
                                                </div>

                                                {/* Actions */}
                                                <button
                                                    onClick={(e) => handleDelete(item, e)}
                                                    disabled={deleting === item.id}
                                                    className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-900/30 transition-all"
                                                >
                                                    {deleting === item.id ? (
                                                        <Loader2 className="w-4 h-4 text-red-500 animate-spin" />
                                                    ) : (
                                                        <Trash2 className="w-4 h-4 text-red-500" />
                                                    )}
                                                </button>
                                                <ChevronRight className="w-4 h-4 text-gray-700 opacity-0 group-hover:opacity-100 transition-opacity" />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer */}
                {session && history.length > 0 && (
                    <div className="p-4 border-t border-white/10">
                        <p className="text-[10px] font-mono text-gray-700 text-center">
                            Showing {history.length} reports
                        </p>
                    </div>
                )}
            </div>
        </>
    );
};
