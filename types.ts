export type FeeCategory = 'Green' | 'Yellow' | 'Red';

export interface Fee {
  name: string;
  amount: number;
  description: string;
  category: FeeCategory; 
}

export interface LoanDetails {
  lenderName: string;
  apr: number;
  termMonths: number;
  monthlyPayment: number;
  totalAmountFinanced: number;
  totalInterest: number;
}

export interface MarketComparison {
  fairApr: number;
  potentialMonthlySavings: number;
  potentialTotalSavings: number;
  rating: 'Bad' | 'Fair' | 'Good' | 'Great';
}

export interface AnalysisResult {
  loanDetails: LoanDetails;
  fees: Fee[];
  marketComparison: MarketComparison;
  negotiationScript: string;
  summary: string;
  confidenceScore: 'Low' | 'Medium' | 'High';
}

export enum AppState {
  HOME = 'HOME',
  ANALYZING = 'ANALYZING',
  RESULTS = 'RESULTS',
  DASHBOARD = 'DASHBOARD'
}
