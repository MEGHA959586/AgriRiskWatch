export interface RiskProfile {
  weatherRisk: number;
  priceRisk: number;
  newsRisk: number;
  inputCostRisk: number;
  risk30d: number;
  risk60d: number;
  risk90d: number;
}

export interface Intervention {
  id: number;
  farmer_id: number;
  type: string;
  notes: string;
  ai_summary?: string;
  risk_level: string;
  notification_sent: boolean;
  date: string;
}

export interface Notification {
  id: number;
  farmer_id: number;
  intervention_id?: number;
  subject: string;
  message: string;
  ai_summary?: string;
  notification_type: string;
  status: string;
  risk_level: string;
  sent_at: string;
  created_at: string;
}

export interface Farmer {
  id: number;
  name: string;
  email: string;
  location: string;
  crop: string;
  loan_amount: number;
  disbursement_date: string;
  risk: RiskProfile;
  interventions?: Intervention[];
  notifications?: Notification[];
}

export interface Stats {
  high: number;
  medium: number;
  low: number;
  total: number;
  byCrop: Record<string, { high: number, medium: number, low: number, total: number }>;
  byRegion: Record<string, { high: number, medium: number, low: number, total: number }>;
}
