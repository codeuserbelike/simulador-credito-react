import type {
  AmortizationResult,
  AmortizationRow,
  CreditHistory,
  DtiStatus,
  ProductPreset,
  ProductType,
  RiskEvaluation,
  RiskRecommendation,
  SimulationInput,
} from '../types/credit';

export const PRODUCT_PRESETS: Record<ProductType, ProductPreset> = {
  libre_inversion: {
    id: 'libre_inversion',
    label: 'Libre Inversión',
    description: 'Consumo sin garantía real',
    defaultEa: 22.5,
    minEa: 14,
    maxEa: 34,
    defaultAmount: 25_000_000,
    minAmount: 2_000_000,
    maxAmount: 150_000_000,
    amountStep: 1_000_000,
    defaultTerm: 48,
    lgd: 0.65,
  },
  vehiculo: {
    id: 'vehiculo',
    label: 'Vehículo',
    description: 'Prenda sobre vehículo particular',
    defaultEa: 16.8,
    minEa: 11,
    maxEa: 26,
    defaultAmount: 60_000_000,
    minAmount: 10_000_000,
    maxAmount: 220_000_000,
    amountStep: 2_000_000,
    defaultTerm: 60,
    lgd: 0.45,
  },
  vivienda: {
    id: 'vivienda',
    label: 'Vivienda',
    description: 'Crédito hipotecario en pesos',
    defaultEa: 12.2,
    minEa: 8.5,
    maxEa: 18,
    defaultAmount: 180_000_000,
    minAmount: 40_000_000,
    maxAmount: 500_000_000,
    amountStep: 5_000_000,
    defaultTerm: 120,
    lgd: 0.25,
  },
  microcredito: {
    id: 'microcredito',
    label: 'Microcrédito',
    description: 'Capital de trabajo independiente',
    defaultEa: 32.0,
    minEa: 20,
    maxEa: 45,
    defaultAmount: 8_000_000,
    minAmount: 1_000_000,
    maxAmount: 50_000_000,
    amountStep: 500_000,
    defaultTerm: 36,
    lgd: 0.7,
  },
};

export const CREDIT_HISTORY_OPTIONS: { value: CreditHistory; label: string }[] = [
  { value: 'excelente', label: 'Excelente' },
  { value: 'bueno', label: 'Bueno' },
  { value: 'regular', label: 'Regular' },
  { value: 'limitado', label: 'Limitado' },
];

/**
 * Convierte una Tasa Efectiva Anual (EA %) a Tasa Mensual Vencida (MV en decimal).
 * Fórmula estándar en Colombia: i_m = (1 + EA)^(1/12) - 1
 */
export function eaToMonthlyRate(eaPercent: number): number {
  if (eaPercent <= 0) {
    return 0;
  }
  const eaDecimal = eaPercent / 100;
  return Math.pow(1 + eaDecimal, 1 / 12) - 1;
}

/**
 * Calcula la cuota fija mensual bajo el sistema de amortización francés.
 */
export function calculateMonthlyPayment(
  principal: number,
  monthlyRate: number,
  termMonths: number
): number {
  if (principal <= 0 || termMonths <= 0) {
    return 0;
  }
  if (monthlyRate === 0) {
    return principal / termMonths;
  }
  const factor = Math.pow(1 + monthlyRate, termMonths);
  return (principal * (monthlyRate * factor)) / (factor - 1);
}

/**
 * Construye la tabla de amortización francesa con soporte para abono extra mensual a capital.
 */
export function buildAmortizationSchedule(
  principal: number,
  eaPercent: number,
  termMonths: number,
  extraMonthlyPayment = 0
): AmortizationResult {
  const safePrincipal = Math.max(0, principal);
  const safeTerm = Math.max(1, Math.round(termMonths));
  const safeExtra = Math.max(0, extraMonthlyPayment);
  const monthlyRate = eaToMonthlyRate(eaPercent);
  const basePayment = calculateMonthlyPayment(safePrincipal, monthlyRate, safeTerm);

  const rows: AmortizationRow[] = [];
  let balance = safePrincipal;
  let totalInterest = 0;
  let totalPaid = 0;

  for (let month = 1; month <= safeTerm && balance > 0.01; month += 1) {
    const interest = balance * monthlyRate;
    const scheduledPrincipal = basePayment - interest;
    const rawPrincipal = scheduledPrincipal + safeExtra;

    // En la última cuota o cuando el abono liquida el saldo, ajustamos exactamente al saldo restante.
    const isFinalDueToTerm = month === safeTerm && safeExtra === 0;
    const principalPaid = isFinalDueToTerm
      ? balance
      : Math.min(balance, Math.max(0, rawPrincipal));

    const payment = principalPaid + interest;
    let endingBalance = balance - principalPaid;
    if (endingBalance < 1) {
      endingBalance = 0;
    }

    totalInterest += interest;
    totalPaid += payment;

    rows.push({
      month,
      payment,
      interest,
      principal: principalPaid,
      endingBalance,
    });

    balance = endingBalance;
  }

  return {
    rows,
    monthlyRate,
    basePayment,
    totalInterest,
    totalPaid,
    actualMonths: rows.length,
  };
}

/**
 * Evalúa el perfil de riesgo crediticio usando un modelo educativo transparente:
 * - Relación Cuota / Ingreso (DTI)
 * - Score interno (300 - 900)
 * - Probabilidad de Mora a 12 meses (PD %)
 * - Pérdida Esperada (EL = PD * LGD * EAD)
 */
export function evaluateCreditRisk(
  input: SimulationInput,
  monthlyPayment: number
): RiskEvaluation {
  const totalMonthlyObligations = Math.max(0, input.existingDebt) + Math.max(0, monthlyPayment);
  const dtiRatio = input.monthlyIncome > 0 ? totalMonthlyObligations / input.monthlyIncome : 1;
  const dtiPercent = Math.min(999, Math.max(0, dtiRatio * 100));

  let dtiStatus: DtiStatus = 'verde';
  if (dtiPercent > 50) {
    dtiStatus = 'roja';
  } else if (dtiPercent > 35) {
    dtiStatus = 'amarilla';
  }

  const historyBaseScore: Record<CreditHistory, number> = {
    excelente: 790,
    bueno: 700,
    regular: 590,
    limitado: 490,
  };

  let score = historyBaseScore[input.creditHistory];

  // Ajuste por nivel de endeudamiento (DTI)
  if (dtiPercent <= 25) {
    score += 60;
  } else if (dtiPercent <= 35) {
    score += 25;
  } else if (dtiPercent <= 45) {
    score -= 45;
  } else if (dtiPercent <= 55) {
    score -= 110;
  } else {
    score -= 185;
  }

  // Ajuste por relación monto / ingreso anual (LTI)
  const annualIncome = Math.max(1, input.monthlyIncome * 12);
  const lti = input.amount / annualIncome;
  if (input.product === 'vivienda') {
    if (lti > 5) score -= 40;
    else if (lti > 3.5) score -= 15;
    else score += 20;
  } else {
    if (lti > 2.5) score -= 45;
    else if (lti > 1.5) score -= 20;
    else score += 15;
  }

  // Ajuste por plazo y colateral del producto
  if (input.termMonths > 84 && input.product !== 'vivienda') {
    score -= 25;
  } else if (input.termMonths <= 36) {
    score += 15;
  }

  const productBonus: Record<ProductType, number> = {
    vivienda: 20,
    vehiculo: 10,
    libre_inversion: 0,
    microcredito: -25,
  };
  score += productBonus[input.product];

  score = Math.round(Math.min(900, Math.max(300, score)));

  // Calibración logística sintética de PD (Probabilidad de Default a 12 meses)
  const logit = (score - 510) / 72;
  const rawPd = 1 / (1 + Math.exp(logit));
  const pd = Math.min(0.45, Math.max(0.005, rawPd));

  const lgd = PRODUCT_PRESETS[input.product].lgd;
  const ead = Math.max(0, input.amount);
  const expectedLoss = pd * lgd * ead;

  let recommendation: RiskRecommendation = 'Alto Riesgo';
  if (score >= 680 && dtiPercent <= 40) {
    recommendation = 'Aprobado';
  } else if (score >= 560 && dtiPercent <= 55) {
    recommendation = 'Revisión Manual';
  }

  return {
    dtiPercent,
    dtiStatus,
    score,
    pdPercent: pd * 100,
    lgdPercent: lgd * 100,
    ead,
    expectedLoss,
    recommendation,
  };
}

/**
 * Serializa la tabla de amortización a formato CSV descargable.
 */
export function scheduleToCsv(rows: AmortizationRow[]): string {
  const header = 'Mes,Cuota,Interes,AbonoCapital,SaldoFinal';
  const lines = rows.map((row) =>
    [
      row.month,
      row.payment.toFixed(2),
      row.interest.toFixed(2),
      row.principal.toFixed(2),
      row.endingBalance.toFixed(2),
    ].join(',')
  );
  return [header, ...lines].join('\n');
}

export function formatCOP(value: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

export function formatPercent(value: number, decimals = 2): string {
  return `${value.toFixed(decimals)}%`;
}
