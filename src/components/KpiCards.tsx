import {
  Banknote,
  Gauge,
  PiggyBank,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import type { AmortizationResult, RiskEvaluation } from '../types/credit';
import { formatCOP, formatPercent } from '../utils/creditEngine';

interface KpiCardsProps {
  baseSchedule: AmortizationResult;
  extraSchedule: AmortizationResult;
  risk: RiskEvaluation;
  hasExtraPayment: boolean;
}

export function KpiCards({
  baseSchedule,
  extraSchedule,
  risk,
  hasExtraPayment,
}: KpiCardsProps) {
  const interestSaved = Math.max(0, baseSchedule.totalInterest - extraSchedule.totalInterest);
  const monthsSaved = Math.max(0, baseSchedule.actualMonths - extraSchedule.actualMonths);

  const dtiBadgeStyles = {
    verde:
      'bg-emerald-500/10 text-emerald-700 border-emerald-500/30 dark:text-emerald-300 dark:bg-emerald-400/10',
    amarilla:
      'bg-amber-500/10 text-amber-700 border-amber-500/30 dark:text-amber-300 dark:bg-amber-400/10',
    roja: 'bg-rose-500/10 text-rose-700 border-rose-500/30 dark:text-rose-300 dark:bg-rose-400/10',
  }[risk.dtiStatus];

  const dtiLabel = {
    verde: 'Saludable (≤ 35%)',
    amarilla: 'Moderado (35–50%)',
    roja: 'Crítico (> 50%)',
  }[risk.dtiStatus];

  const recStyles = {
    Aprobado:
      'bg-emerald-500/15 text-emerald-700 border-emerald-500/30 dark:text-emerald-300',
    'Revisión Manual':
      'bg-amber-500/15 text-amber-700 border-amber-500/30 dark:text-amber-300',
    'Alto Riesgo': 'bg-rose-500/15 text-rose-700 border-rose-500/30 dark:text-rose-300',
  }[risk.recommendation];

  const RecIcon =
    risk.recommendation === 'Aprobado'
      ? CheckCircle2
      : risk.recommendation === 'Revisión Manual'
        ? AlertTriangle
        : ShieldAlert;

  return (
    <section
      aria-label="Indicadores clave financieros y de riesgo"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {/* KPI 1: Cuota Mensual */}
      <article className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Cuota Mensual Estimada
          </span>
          <Banknote className="h-4.5 w-4.5 text-cyan-600 dark:text-cyan-400" />
        </div>
        <div className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {formatCOP(baseSchedule.basePayment)}
        </div>
        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
          Tasa MV:{' '}
          <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
            {formatPercent(baseSchedule.monthlyRate * 100, 2)}
          </span>{' '}
          · {extraSchedule.actualMonths} cuotas
        </p>
      </article>

      {/* KPI 2: DTI */}
      <article className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Relación Cuota / Ingreso (DTI)
          </span>
          <Gauge className="h-4.5 w-4.5 text-cyan-600 dark:text-cyan-400" />
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {formatPercent(risk.dtiPercent, 1)}
          </span>
        </div>
        <div className="mt-2">
          <span
            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${dtiBadgeStyles}`}
          >
            {dtiLabel}
          </span>
        </div>
      </article>

      {/* KPI 3: Total Intereses + Ahorro */}
      <article className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Intereses
          </span>
          <PiggyBank className="h-4.5 w-4.5 text-emerald-600 dark:text-emerald-400" />
        </div>
        <div className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {formatCOP(extraSchedule.totalInterest)}
        </div>
        {hasExtraPayment && interestSaved > 0 ? (
          <p className="mt-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
            Ahorras {formatCOP(interestSaved)} ({monthsSaved} meses menos)
          </p>
        ) : (
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            Total a pagar: {formatCOP(extraSchedule.totalPaid)}
          </p>
        )}
      </article>

      {/* KPI 4: Perfil de Riesgo */}
      <article className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Perfil de Riesgo
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${recStyles}`}
          >
            <RecIcon className="h-3 w-3" />
            {risk.recommendation}
          </span>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {risk.score}
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">/ 900 score</span>
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-slate-600 dark:text-slate-300">
          <span>
            PD: <strong className="font-mono">{formatPercent(risk.pdPercent, 2)}</strong>
          </span>
          <span>
            LGD: <strong className="font-mono">{formatPercent(risk.lgdPercent, 0)}</strong>
          </span>
          <span>
            EL: <strong className="font-mono">{formatCOP(risk.expectedLoss)}</strong>
          </span>
        </div>
      </article>
    </section>
  );
}
