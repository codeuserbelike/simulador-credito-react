import { useEffect, useMemo, useState } from 'react';
import { Landmark, Moon, Sun, Info } from 'lucide-react';
import type { ProductType, SimulationInput } from './types/credit';
import {
  PRODUCT_PRESETS,
  buildAmortizationSchedule,
  evaluateCreditRisk,
} from './utils/creditEngine';
import { ControlsPanel } from './components/ControlsPanel';
import { KpiCards } from './components/KpiCards';
import { ChartsSection } from './components/ChartsSection';
import { AmortizationTable } from './components/AmortizationTable';

const INITIAL_INPUT: SimulationInput = {
  product: 'libre_inversion',
  amount: PRODUCT_PRESETS.libre_inversion.defaultAmount,
  termMonths: PRODUCT_PRESETS.libre_inversion.defaultTerm,
  eaRate: PRODUCT_PRESETS.libre_inversion.defaultEa,
  monthlyIncome: 5_500_000,
  existingDebt: 650_000,
  creditHistory: 'bueno',
  extraMonthlyPayment: 200_000,
};

export default function App() {
  const [isDark, setIsDark] = useState(true);
  const [input, setInput] = useState<SimulationInput>(INITIAL_INPUT);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  const handleProductChange = (product: ProductType) => {
    const preset = PRODUCT_PRESETS[product];
    setInput((prev) => ({
      ...prev,
      product,
      eaRate: preset.defaultEa,
      amount: preset.defaultAmount,
      termMonths: preset.defaultTerm,
    }));
  };

  const baseSchedule = useMemo(
    () => buildAmortizationSchedule(input.amount, input.eaRate, input.termMonths, 0),
    [input.amount, input.eaRate, input.termMonths]
  );

  const extraSchedule = useMemo(
    () =>
      buildAmortizationSchedule(
        input.amount,
        input.eaRate,
        input.termMonths,
        input.extraMonthlyPayment
      ),
    [input.amount, input.eaRate, input.termMonths, input.extraMonthlyPayment]
  );

  const risk = useMemo(
    () => evaluateCreditRisk(input, baseSchedule.basePayment),
    [input, baseSchedule.basePayment]
  );

  const preset = PRODUCT_PRESETS[input.product];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/85">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-emerald-500 text-white shadow-sm">
              <Landmark className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg dark:text-white">
                Simulador de Crédito y Riesgo
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Amortización francesa · Conversión EA → MV · Scoring &amp; Pérdida Esperada (EL)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsDark((prev) => !prev)}
            aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-200 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-cyan-600" />}
            <span className="hidden sm:inline">{isDark ? 'Modo Claro' : 'Modo Oscuro'}</span>
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left sidebar controls */}
          <div className="lg:col-span-4 xl:col-span-3">
            <ControlsPanel
              input={input}
              onChange={setInput}
              onProductChange={handleProductChange}
            />
          </div>

          {/* Right analytics dashboard */}
          <div className="space-y-6 lg:col-span-8 xl:col-span-9">
            <KpiCards
              baseSchedule={baseSchedule}
              extraSchedule={extraSchedule}
              risk={risk}
              hasExtraPayment={input.extraMonthlyPayment > 0}
            />

            <ChartsSection
              baseSchedule={baseSchedule}
              extraSchedule={extraSchedule}
              isDark={isDark}
            />

            <AmortizationTable
              rows={extraSchedule.rows}
              productLabel={preset.label}
            />

            {/* Disclaimer */}
            <footer className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 bg-slate-100/70 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan-600 dark:text-cyan-400" />
              <p>
                <strong>Modelo 100% educativo y sintético:</strong> las tasas de referencia, el score
                interno (300–900), la Probabilidad de Mora (PD) y la Pérdida Esperada (
                <code className="font-mono">EL = PD × LGD × EAD</code>) son ilustrativos y no
                constituyen una oferta vinculante ni evaluación oficial de ninguna entidad financiera.
              </p>
            </footer>
          </div>
        </div>
      </main>
    </div>
  );
}
