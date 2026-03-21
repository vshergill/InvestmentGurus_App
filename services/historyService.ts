import { supabase } from '../src/lib/supabaseClient';

// Types for the database records
export interface SavedReport {
  id: string;
  user_id: string;
  ticker: string;
  company_name: string | null;
  report_content: string;
  sources: any[];
  created_at: string;
  updated_at: string;
}

export interface SavedThesisResult {
  id: string;
  user_id: string;
  ticker: string;
  company_name: string | null;
  current_price: string | null;
  analysis_data: any;
  is_sample: boolean;
  created_at: string;
}

export type HistoryItem = {
  id: string;
  ticker: string;
  company_name: string | null;
  type: 'writeup' | 'thesis';
  created_at: string;
  preview?: string;
};

// ============ REPORTS (Investment Write-Ups) ============

export async function saveReport(
  userId: string,
  ticker: string,
  companyName: string | null,
  reportContent: string,
  sources: any[]
): Promise<{ data: SavedReport | null; error: any }> {
  // 1. Check for recent existing report (created in last 5 minutes)
  const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
  
  const { data: existing } = await supabase
    .from('reports')
    .select('id')
    .eq('user_id', userId)
    .eq('ticker', ticker.toUpperCase())
    .gt('created_at', fiveMinutesAgo)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (existing) {
     // 2. Update existing report instead of creating new one
     console.log('Update existing report to prevent duplicate:', existing.id);
     const { data, error } = await supabase
       .from('reports')
       .update({
         company_name: companyName,
         report_content: reportContent,
         sources,
         updated_at: new Date().toISOString()
       })
       .eq('id', existing.id)
       .select()
       .single();
     return { data, error };
  }

  // 3. Insert new report if no recent one exists
  const { data, error } = await supabase
    .from('reports')
    .insert({
      user_id: userId,
      ticker: ticker.toUpperCase(),
      company_name: companyName,
      report_content: reportContent,
      sources
    })
    .select()
    .single();

  return { data, error };
}

export async function fetchUserReports(limit = 50): Promise<{ data: SavedReport[] | null; error: any }> {
  const { data, error } = await supabase
    .from('reports')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);

  return { data, error };
}

export async function fetchReportById(reportId: string): Promise<{ data: SavedReport | null; error: any }> {
  const { data, error } = await supabase
    .from('reports')
    .select('*')
    .eq('id', reportId)
    .single();

  return { data, error };
}

export async function deleteReport(reportId: string): Promise<{ error: any }> {
  const { error } = await supabase
    .from('reports')
    .delete()
    .eq('id', reportId);

  return { error };
}

// ============ THESIS RESULTS ============

export async function saveThesisResult(
  userId: string,
  ticker: string,
  companyName: string | null,
  currentPrice: string | null,
  analysisData: any,
  isSample = false
): Promise<{ data: SavedThesisResult | null; error: any }> {
  const { data, error } = await supabase
    .from('thesis_results')
    .insert({
      user_id: userId,
      ticker: ticker.toUpperCase(),
      company_name: companyName,
      current_price: currentPrice,
      analysis_data: analysisData,
      is_sample: isSample
    })
    .select()
    .single();

  return { data, error };
}

export async function fetchUserThesisResults(limit = 50): Promise<{ data: SavedThesisResult[] | null; error: any }> {
  const { data, error } = await supabase
    .from('thesis_results')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);

  return { data, error };
}

export async function fetchThesisById(thesisId: string): Promise<{ data: SavedThesisResult | null; error: any }> {
  const { data, error } = await supabase
    .from('thesis_results')
    .select('*')
    .eq('id', thesisId)
    .single();

  return { data, error };
}

export async function deleteThesisResult(thesisId: string): Promise<{ error: any }> {
  const { error } = await supabase
    .from('thesis_results')
    .delete()
    .eq('id', thesisId);

  return { error };
}

// ============ COMBINED HISTORY ============

export async function fetchCombinedHistory(limit = 50): Promise<{ data: HistoryItem[]; error: any }> {
  // Fetch both reports and thesis results
  const [reportsResult, thesisResult] = await Promise.all([
    fetchUserReports(limit),
    fetchUserThesisResults(limit)
  ]);

  if (reportsResult.error || thesisResult.error) {
    return { data: [], error: reportsResult.error || thesisResult.error };
  }

  const reports: HistoryItem[] = (reportsResult.data || []).map(r => ({
    id: r.id,
    ticker: r.ticker,
    company_name: r.company_name,
    type: 'writeup' as const,
    created_at: r.created_at,
    preview: r.report_content.slice(0, 100) + '...'
  }));

  const theses: HistoryItem[] = (thesisResult.data || [])
    .filter(t => !t.is_sample) // Exclude samples from history
    .map(t => ({
      id: t.id,
      ticker: t.ticker,
      company_name: t.company_name,
      type: 'thesis' as const,
      created_at: t.created_at,
      preview: t.analysis_data?.consensus?.slice(0, 100) + '...' || ''
    }));

  // Combine and sort by date
  const combined = [...reports, ...theses].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  return { data: combined.slice(0, limit), error: null };
}
