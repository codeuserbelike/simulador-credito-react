import { Download, Table as TableIcon } from 'lucide-react';
import type { AmortizationRow } from '../types/credit';
import { formatCOP, scheduleToCsv } from '../utils/creditEngine';

interface AmortizationTableProps {
  rows: AmortizationRow[];
  productLabel: string;
}

export function AmortizationTable({ rows, productLabel }: AmortizationTableProps) {
  const handleExportCsv = () => {
    const csvContent = scheduleToCsv(rows);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `amortizacion-${productLabel.toLowerCase().replace(/\s+/g, '-')}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section
      aria-label="Tabla de amortización"
      className="rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/90"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-400">
            <TableIcon className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Tabla de Amortización Completa
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {rows.length} cuotas proyectadas · Método francés
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/40 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
        >
          <Download className="h-3.5 w-3.5" />
          Exportar CSV
        </button>
      </div>

      <div className="max-h-96 overflow-auto">
        <table className="w-full text-left text-xs">
          <thead className="sticky top-0 bg-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:bg-slate-800/95 dark:text-slate-300">
            <tr>
              <th className="px-5 py-3">Mes</th>
              <th className="px-5 py-3 text-right">Cuota</th>
              <th className="px-5 py-3 text-right">Interés</th>
              <th className="px-5 py-3 text-right">Abono a Capital</th>
              <th className="px-5 py-3 text-right">Saldo Final</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
            {rows.map((row) => (
              <tr
                key={row.month}
                className="transition hover:bg-slate-50 dark:hover:bg-slate-800/50"
              >
                <td className="px-5 py-2.5 font-mono font-medium text-slate-700 dark:text-slate-300">
                  {row.month}
                </td>
                <td className="px-5 py-2.5 text-right font-mono text-slate-900 dark:text-slate-100">
                  {formatCOP(row.payment)}
                </td>
                <td className="px-5 py-2.5 text-right font-mono text-cyan-700 dark:text-cyan-400">
                  {formatCOP(row.interest)}
                </td>
                <td className="px-5 py-2.5 text-right font-mono text-emerald-700 dark:text-emerald-400">
                  {formatCOP(row.principal)}
                </td>
                <td className="px-5 py-2.5 text-right font-mono font-medium text-slate-900 dark:text-slate-100">
                  {formatCOP(row.endingBalance)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
