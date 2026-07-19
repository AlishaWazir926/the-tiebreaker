export type DecisionType = "pros_cons" | "comparison" | "swot";

export interface ProConFactor {
  factor: string;
  description: string;
  impact: number; // 1 to 5
}

export interface ProsConsOption {
  name: string;
  score: number; // 0 to 100
  pros: ProConFactor[];
  cons: ProConFactor[];
  summary: string;
}

export interface ProsConsAnalysis {
  options: ProsConsOption[];
  verdict: string;
  recommendation: string;
  actionPlan: string[];
}

export interface CriterionRating {
  option: string;
  score: number; // 1 to 10
  comment: string;
}

export interface ComparisonCriterion {
  name: string;
  description: string;
  ratings: CriterionRating[];
}

export interface ComparisonOptionSummary {
  option: string;
  overallScore: number;
  highlight: string;
  warning: string;
}

export interface ComparisonAnalysis {
  options: string[];
  criteria: ComparisonCriterion[];
  optionSummaries: ComparisonOptionSummary[];
  verdict: string;
  verdictReason: string;
  actionPlan: string[];
}

export interface SwotItem {
  point: string;
  description: string;
  priority: "High" | "Medium" | "Low";
}

export interface SwotAnalysis {
  title: string;
  strengths: SwotItem[];
  weaknesses: SwotItem[];
  opportunities: SwotItem[];
  threats: SwotItem[];
  strategicTakeaway: string;
  verdict: string;
  actionPlan: string[];
}

export interface DecisionHistoryItem {
  id: string;
  title: string;
  analysisType: DecisionType;
  context: string;
  options: string[];
  analyzedAt: string;
  result: ProsConsAnalysis | ComparisonAnalysis | SwotAnalysis;
}
