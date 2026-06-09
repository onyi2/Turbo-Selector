export interface MatchAnalysisDetails {
  recentForm: string;
  homeAwayAdvantage: string;
  motivationIndex: string;
  squadNews: string;
  statisticalEdge: string;
  trapRisk: string;
}

export interface CustomMatchAnalysis {
  matchName: string;
  competition: string;
  recommendedMarket: string;
  confidenceScore: number;
  probability: number;
  riskLevel: string; // 'Low' | 'Medium' | 'High'
  verdict: string;
  teamA: string;
  teamB: string;
  analysis: MatchAnalysisDetails;
}

export interface RecommendedMatch {
  matchId: string;
  matchName: string;
  competition: string;
  recommendedMarket: string;
  confidenceScore: number;
  riskLevel: string; // 'Low' | 'Medium' | 'High'
  verdict: string;
  reasoningSummary: string;
  matchDate?: string;
}

export interface AvoidMatch {
  matchId: string;
  matchName: string;
  competition: string;
  avoidReason: string;
  riskLevel: string;
  matchDate?: string;
}

export interface DailyBulletin {
  top5Picks: RecommendedMatch[];
  top10JackpotPicks: RecommendedMatch[];
  upsetOpportunities: RecommendedMatch[];
  matchesToAvoid: AvoidMatch[];
}

export interface APIConfigStatus {
  hasApiKey: boolean;
  currentDate: string;
}
