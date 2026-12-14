export type ProductType = 'libre_inversion' | 'vehiculo' | 'vivienda' | 'microcredito';

export type CreditHistory = 'excelente' | 'bueno' | 'regular' | 'limitado';

export type DtiStatus = 'verde' | 'amarilla' | 'roja';

export type RiskRecommendation = 'Aprobado' | 'Revisión Manual' | 'Alto Riesgo';

export interface ProductPreset {
  id: ProductType;
  label: string;
  description: string;
  defaultEa: number;
  minEa: number;
  maxEa: number;
  defaultAmount: number;
  minAmount: number;
  maxAmount: number;
  amountStep: number;
  defaultTerm: number;
  lgd: number;
}

export interface SimulationInput {
  product: ProductType;
  amount: number;
  termMonths: number;
  eaRate: number;
  monthlyIncome: number;
  existingDebt: number;
  creditHistory: CreditHistory;
  extraMonthlyPayment: number;
}

export interface AmortizationRow {
  month: number;
  payment: number;
  interest: number;
  principal: number;
  endingBalance: number;
}

export interface AmortizationResult {
  rows: AmortizationRow[];
  monthlyRate: number;
  basePayment: number;
  totalInterest: number;
  totalPaid: number;
  actualMonths: number;
}

export interface RiskEvaluation {
  dtiPercent: number;
  dtiStatus: DtiStatus;
  score: number;
  pdPercent: number;
  lgdPercent: number;
  ead: number;
  expectedLoss: number;
  recommendation: RiskRecommendation;
}
