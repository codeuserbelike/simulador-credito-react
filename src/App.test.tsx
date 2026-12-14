import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';

describe('App', () => {
  it('renderiza el simulador, los 4 KPIs y el botón de exportar CSV', () => {
    render(<App />);

    expect(screen.getByText('Simulador de Crédito y Riesgo')).toBeInTheDocument();
    expect(screen.getByText('Cuota Mensual Estimada')).toBeInTheDocument();
    expect(screen.getByText('Relación Cuota / Ingreso (DTI)')).toBeInTheDocument();
    expect(screen.getByText('Total Intereses')).toBeInTheDocument();
    expect(screen.getByText('Perfil de Riesgo')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Exportar CSV/i })).toBeInTheDocument();
  });

  it('permite cambiar de producto crediticio y alternar modo oscuro/claro', () => {
    render(<App />);

    const viviendaBtn = screen.getByRole('button', { name: /Vivienda/i });
    fireEvent.click(viviendaBtn);
    expect(screen.getByLabelText(/Tasa Efectiva Anual/i)).toHaveValue('12.2');

    const themeBtn = screen.getByRole('button', { name: /Cambiar a modo claro/i });
    fireEvent.click(themeBtn);
    expect(screen.getByRole('button', { name: /Cambiar a modo oscuro/i })).toBeInTheDocument();
  });
});
