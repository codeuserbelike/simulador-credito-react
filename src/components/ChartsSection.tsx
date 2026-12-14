import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import type { AmortizationResult } from '../types/credit';
import { formatCOP } from '../utils/creditEngine';

interface ChartsSectionProps {
  baseSchedule: AmortizationResult;
  extraSchedule: AmortizationResult;
  isDark: boolean;
}

function formatMillions(value: number): string {
  if (value >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(1)}M`;
  }
  if (value >= 1_000) {
    return `$${Math.round(value / 1_000)}k`;
  }
  return `$${Math.round(value)}`;
}

export function ChartsSection({ baseSchedule, extraSchedule, isDark }: ChartsSectionProps) {
  const compositionData = extraSchedule.rows.map((row) => ({
    mes: `M${row.month}`,
    Capital: Math.round(row.principal),
    Interés: Math.round(row.interest),
  }));

  const balanceComparisonData = baseSchedule.rows.map((baseRow, idx) => {
    const extraRow = extraSchedule.rows[idx];
    return {
      mes: `M${baseRow.month}`,
      'Plan Normal': Math.round(baseRow.endingBalance),
      'Con Abono Extra': extraRow ? Math.round(extraRow.endingBalance) : 0,
    };
  });

  const gridColor = isDark ? '#1e293b' : '#e2e8f0';
  const tickColor = isDark ? '#94a3b8' : '#64748b';
  const tooltipStyle = {
    backgroundColor: isDark ? '#0f172a' : '#ffffff',
    borderColor: isDark ? '#334155' : '#cbd5e1',
    borderRadius: '0.75rem',
    color: isDark ? '#f8fafc' : '#0f172a',
    fontSize: '12px',
  };

  return (
    <section
      aria-label="Gráficos de amortización y saldo"
      className="grid grid-cols-1 gap-4 lg:grid-cols-2"
    >
      {/* Chart 1: Composición Capital vs Interés */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Composición de la Cuota: Capital vs. Interés
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Evolución mensual bajo sistema francés (plan activo)
          </p>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={compositionData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis
                dataKey="mes"
                tick={{ fill: tickColor, fontSize: 11 }}
                minTickGap={20}
              />
              <YAxis
                tick={{ fill: tickColor, fontSize: 11 }}
                tickFormatter={formatMillions}
                width={58}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(val: number) => formatCOP(val)}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Area
                type="monotone"
                dataKey="Capital"
                stackId="1"
                stroke="#10b981"
                fill="#10b981"
                fillOpacity={0.35}
              />
              <Area
                type="monotone"
                dataKey="Interés"
                stackId="1"
                stroke="#06b6d4"
                fill="#06b6d4"
                fillOpacity={0.35}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 2: Curva de Saldo Remanente */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Curva de Saldo: Plan Normal vs. Con Abono Extra
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Impacto del abono adicional a capital en la liquidación del crédito
          </p>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={balanceComparisonData}
              margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis
                dataKey="mes"
                tick={{ fill: tickColor, fontSize: 11 }}
                minTickGap={20}
              />
              <YAxis
                tick={{ fill: tickColor, fontSize: 11 }}
                tickFormatter={formatMillions}
                width={58}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                formatter={(val: number) => formatCOP(val)}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Line
                type="monotone"
                dataKey="Plan Normal"
                stroke="#64748b"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="Con Abono Extra"
                stroke="#10b981"
                strokeWidth={2.5}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
