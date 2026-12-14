import { describe, expect, it } from 'vitest';
import {
  buildAmortizationSchedule,
  eaToMonthlyRate,
  evaluateCreditRisk,
  scheduleToCsv,
} from './creditEngine';
import type { SimulationInput } from '../types/credit';

describe('creditEngine', () => {
  it('convierte Tasa Efectiva Anual (EA) a Tasa Mensual Vencida (MV) correctamente', () => {
    const monthly = eaToMonthlyRate(24);
    const expected = Math.pow(1.24, 1 / 12) - 1;
    expect(monthly).toBeCloseTo(expected, 8);
    expect(eaToMonthlyRate(0)).toBe(0);
  });

  it('genera una amortización francesa cuyo saldo final llega exactamente a 0', () => {
    const result = buildAmortizationSchedule(30_000_000, 18.5, 48, 0);
    expect(result.rows).toHaveLength(48);
    expect(result.actualMonths).toBe(48);
    expect(result.rows[result.rows.length - 1].endingBalance).toBe(0);
    expect(result.totalInterest).toBeGreaterThan(0);
    expect(result.totalPaid).toBeCloseTo(30_000_000 + result.totalInterest, 2);
  });

  it('reduce el total de intereses y los meses cuando hay abono extra a capital', () => {
    const normal = buildAmortizationSchedule(25_000_000, 22.5, 48, 0);
    const conAbono = buildAmortizationSchedule(25_000_000, 22.5, 48, 350_000);

    expect(conAbono.actualMonths).toBeLessThan(normal.actualMonths);
    expect(conAbono.totalInterest).toBeLessThan(normal.totalInterest);
    expect(conAbono.rows[conAbono.rows.length - 1].endingBalance).toBe(0);
  });

  it('clasifica correctamente DTI, score, recomendación y Pérdida Esperada (EL)', () => {
    const lowRiskInput: SimulationInput = {
      product: 'vivienda',
      amount: 120_000_000,
      termMonths: 120,
      eaRate: 12.2,
      monthlyIncome: 12_000_000,
      existingDebt: 500_000,
      creditHistory: 'excelente',
      extraMonthlyPayment: 0,
    };
    const lowRisk = evaluateCreditRisk(lowRiskInput, 1_650_000);
    expect(lowRisk.dtiStatus).toBe('verde');
    expect(lowRisk.recommendation).toBe('Aprobado');
    expect(lowRisk.score).toBeGreaterThanOrEqual(680);
    expect(lowRisk.expectedLoss).toBeCloseTo(
      (lowRisk.pdPercent / 100) * (lowRisk.lgdPercent / 100) * lowRisk.ead,
      2
    );

    const highRiskInput: SimulationInput = {
      product: 'microcredito',
      amount: 40_000_000,
      termMonths: 36,
      eaRate: 32.0,
      monthlyIncome: 2_500_000,
      existingDebt: 900_000,
      creditHistory: 'limitado',
      extraMonthlyPayment: 0,
    };
    const highRisk = evaluateCreditRisk(highRiskInput, 1_650_000);
    expect(highRisk.dtiStatus).toBe('roja');
    expect(highRisk.recommendation).toBe('Alto Riesgo');
    expect(highRisk.score).toBeLessThan(560);
  });

  it('formatea correctamente la tabla de amortización en CSV', () => {
    const schedule = buildAmortizationSchedule(10_000_000, 12, 12, 0);
    const csv = scheduleToCsv(schedule.rows);
    const lines = csv.split('\n');

    expect(lines[0]).toBe('Mes,Cuota,Interes,AbonoCapital,SaldoFinal');
    expect(lines).toHaveLength(13);
    expect(lines[12].endsWith(',0.00')).toBe(true);
  });
});
