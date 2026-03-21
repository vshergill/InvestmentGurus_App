export interface MispricedVariable {
  name: string;
  bullCase: string;
  bearCase: string;
  probability: 'Low' | 'Medium' | 'High';
  pricingError: 'Underpriced' | 'Fair' | 'Overpriced';
  rank: number;
  tripwire?: string;
}

export interface ResearchMeta {
  xFactor: string;
  unitEconomicsMetric: string;
  namedThreat: string;
  archetype: 'Commodity' | 'Deep Tech' | 'Retail' | 'Biotech' | 'General';
}

export interface ThesisAnchor {
  project: string;
  rationale: string;
}

export interface ComparativeAnalysis {
  tickers: string[];
  companyNames: string[];
  date: string;
  comparisonTable: {
    factor: string;
    ticker1Value: string;
    ticker2Value: string;
    fragilityImpact: string;
  }[];
  assumptionStretch: {
    ticker: string;
    score: number;
    reasoning: string;
  }[];
  winner: {
    ticker: string;
    rationale: string;
  };
  narrativeFragilitySummary: string;
}

export interface FailureMode {
  trigger: string;
  impact: string;
  horizon: string;
  pricedIn: 'Yes' | 'Partially' | 'No';
}

export interface Scenario {
  name: string;
  assumptions: string;
  probability: number;
  returnRange: string;
}

export interface ValidityScores {
  competitivePosition: number;
  competitivePositionReasoning: string;
  structuralMoat: number;
  structuralMoatReasoning: string;
  earningsVisibility: number;
  earningsVisibilityReasoning: string;
  balanceSheetResilience: number;
  balanceSheetResilienceReasoning: string;
  narrativeFragility: number;
  narrativeFragilityReasoning: string;
  weightedAverage: number;
}

export interface Source {
  title: string;
  uri: string;
  date?: string;
  publisher?: string;
}

export interface MarketSentiment {
  putCallRatio: number;
  sentiment: 'Bearish' | 'Bullish' | 'Neutral';
  label: string;
}

export interface MispricingBucket {
  name: string;
  marketAssumption: string;
  assessment: string;
  score: number; // 0-4
}

export interface MispricingScoreData {
  score: number; // 0-100
  label: string;
  buckets: MispricingBucket[];
  factorsToReduceScore: string[];
  factorsToIncreaseScore: string[];
}

export interface InversionCheck {
  scenario: string;
  trigger: string;
  watchItem: string;
  hiddenRisk: string;
}

export interface AnalysisData {
  ticker: string;
  companyName: string;
  currentPrice: string;
  date: string;
  researchMeta?: ResearchMeta;
  thesisAnchor?: ThesisAnchor;
  consensus: string;
  mispricedVariables: MispricedVariable[];
  failureModes: FailureMode[];
  scenarios: Scenario[];
  validityScore: ValidityScores;
  inversionCheck: InversionCheck;
  lastUpdated?: string;
  disconfirmingEvidence?: string[];
  mispricingScore?: MispricingScoreData;
  marketSentiment?: MarketSentiment;
  sources?: Source[];
}

export interface NewsItem {
  headline: string;
  url: string;
  source: string;
  date: string;
  summary: string;
  sentiment: 'Bullish' | 'Bearish' | 'Neutral';
  sentimentReasoning: string;
}

export interface AnalysisState {
  status: 'idle' | 'loading' | 'success' | 'error';
  data: AnalysisData | null;
  comparisonData?: ComparativeAnalysis | null;
  error?: string;

  isTeaser?: boolean;
  isSample?: boolean;
}

export interface Profile {
  id: string;
  email?: string;
  full_name?: string;
  avatar_url?: string;
  subscription_status: 'active' | 'past_due' | 'none' | 'cancelled';
  subscription_id?: string;
  current_period_end?: string;
  lemon_squeezy_customer_id?: string;
  is_paid: boolean;
  runs_count: number;
  runs_limit?: number;
  free_reports_used?: number;
  billing_cycle_start?: string;
  last_run_at?: string;
}