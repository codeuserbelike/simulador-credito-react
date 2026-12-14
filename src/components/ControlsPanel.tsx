import { SlidersHorizontal, Percent, Wallet, ShieldCheck } from 'lucide-react';
import type { CreditHistory, ProductType, SimulationInput } from '../types/credit';
import {
  CREDIT_HISTORY_OPTIONS,
  PRODUCT_PRESETS,
  eaToMonthlyRate,
  formatCOP,
  formatPercent,
} from '../utils/creditEngine';

interface ControlsPanelProps {
  input: SimulationInput;
  onChange: (next: SimulationInput) => void;
  onProductChange: (product: ProductType) => void;
}

export function ControlsPanel({ input, onChange, onProductChange }: ControlsPanelProps) {
  const preset = PRODUCT_PRESETS[input.product];
  const monthlyRatePercent = eaToMonthlyRate(input.eaRate) * 100;

  const updateField = <K extends keyof SimulationInput>(key: K, value: SimulationInput[K]) => {
    onChange({ ...input, [key]: value });
  };

  return (
    <aside
      aria-label="Parámetros de simulación"
      className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/90"
    >
      <div className="mb-5 flex items-center gap-2.5 border-b border-slate-200 pb-3.5 dark:border-slate-800">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-600 dark:bg-cyan-400/10 dark:text-cyan-400">
          <SlidersHorizontal className="h-4.5 w-4.5" />
        </div>
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Parámetros del Crédito
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Ajusta monto, tasa EA y perfil financiero
          </p>
        </div>
      </div>

      {/* Selector de producto */}
      <div className="mb-5">
        <span className="mb-2 block text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Producto Crediticio
        </span>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(PRODUCT_PRESETS) as ProductType[]).map((key) => {
            const item = PRODUCT_PRESETS[key];
            const active = input.product === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onProductChange(key)}
                className={`rounded-xl border px-3 py-2.5 text-left transition-all ${
                  active
                    ? 'border-cyan-500 bg-cyan-500/10 text-cyan-700 shadow-xs dark:border-cyan-400 dark:bg-cyan-400/10 dark:text-cyan-300'
                    : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="text-xs font-semibold">{item.label}</div>
                <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {item.defaultEa.toFixed(1)}% EA ref.
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-4">
        {/* Monto COP */}
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <label htmlFor="amount-slider" className="font-medium text-slate-700 dark:text-slate-300">
              Monto solicitado (COP)
            </label>
            <span className="font-semibold text-cyan-600 dark:text-cyan-400">
              {formatCOP(input.amount)}
            </span>
          </div>
          <input
            id="amount-slider"
            type="range"
            min={preset.minAmount}
            max={preset.maxAmount}
            step={preset.amountStep}
            value={input.amount}
            onChange={(e) => updateField('amount', Number(e.target.value))}
            className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-cyan-600 dark:bg-slate-800 dark:accent-cyan-400"
          />
          <div className="mt-1 flex justify-between text-[11px] text-slate-400">
            <span>{formatCOP(preset.minAmount)}</span>
            <span>{formatCOP(preset.maxAmount)}</span>
          </div>
        </div>

        {/* Plazo en meses */}
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <label htmlFor="term-slider" className="font-medium text-slate-700 dark:text-slate-300">
              Plazo (meses)
            </label>
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {input.termMonths} meses ({(input.termMonths / 12).toFixed(1)} años)
            </span>
          </div>
          <input
            id="term-slider"
            type="range"
            min={12}
            max={120}
            step={6}
            value={input.termMonths}
            onChange={(e) => updateField('termMonths', Number(e.target.value))}
            className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-cyan-600 dark:bg-slate-800 dark:accent-cyan-400"
          />
          <div className="mt-1 flex justify-between text-[11px] text-slate-400">
            <span>12 meses</span>
            <span>120 meses</span>
          </div>
        </div>

        {/* Tasa EA editable */}
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <label
              htmlFor="ea-slider"
              className="flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300"
            >
              <Percent className="h-3.5 w-3.5 text-cyan-500" />
              Tasa Efectiva Anual (EA)
            </label>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              {formatPercent(input.eaRate, 1)} EA
            </span>
          </div>
          <input
            id="ea-slider"
            type="range"
            min={preset.minEa}
            max={preset.maxEa}
            step={0.1}
            value={input.eaRate}
            onChange={(e) => updateField('eaRate', Number(e.target.value))}
            className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-emerald-600 dark:bg-slate-800 dark:accent-emerald-400"
          />
          <div className="mt-1 flex justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>Equivalente Mensual Vencida (MV):</span>
            <span className="font-mono font-medium text-slate-700 dark:text-slate-200">
              {formatPercent(monthlyRatePercent, 2)} MV
            </span>
          </div>
        </div>

        <hr className="border-slate-200 dark:border-slate-800" />

        {/* Capacidad de pago */}
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <Wallet className="h-3.5 w-3.5 text-cyan-500" />
            Capacidad de Pago
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between text-xs">
              <label htmlFor="income-input" className="font-medium text-slate-700 dark:text-slate-300">
                Ingreso mensual (COP)
              </label>
              <span className="font-medium text-slate-600 dark:text-slate-300">
                {formatCOP(input.monthlyIncome)}
              </span>
            </div>
            <input
              id="income-input"
              type="number"
              min={1_000_000}
              max={100_000_000}
              step={250_000}
              value={input.monthlyIncome}
              onChange={(e) => updateField('monthlyIncome', Math.max(0, Number(e.target.value)))}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between text-xs">
              <label htmlFor="debt-input" className="font-medium text-slate-700 dark:text-slate-300">
                Cuotas actuales (COP)
              </label>
              <span className="font-medium text-slate-600 dark:text-slate-300">
                {formatCOP(input.existingDebt)}
              </span>
            </div>
            <input
              id="debt-input"
              type="number"
              min={0}
              max={50_000_000}
              step={100_000}
              value={input.existingDebt}
              onChange={(e) => updateField('existingDebt', Math.max(0, Number(e.target.value)))}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="history-select"
              className="mb-1 flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
              Historial crediticio
            </label>
            <select
              id="history-select"
              value={input.creditHistory}
              onChange={(e) => updateField('creditHistory', e.target.value as CreditHistory)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-900 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {CREDIT_HISTORY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <hr className="border-slate-200 dark:border-slate-800" />

        {/* Abono extra mensual a capital */}
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <label htmlFor="extra-slider" className="font-medium text-slate-700 dark:text-slate-300">
              Abono extra mensual a capital
            </label>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              {formatCOP(input.extraMonthlyPayment)}
            </span>
          </div>
          <input
            id="extra-slider"
            type="range"
            min={0}
            max={3_000_000}
            step={50_000}
            value={input.extraMonthlyPayment}
            onChange={(e) => updateField('extraMonthlyPayment', Number(e.target.value))}
            className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-emerald-600 dark:bg-slate-800 dark:accent-emerald-400"
          />
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Reduce plazo e intereses manteniendo la cuota base.
          </p>
        </div>
      </div>
    </aside>
  );
}
