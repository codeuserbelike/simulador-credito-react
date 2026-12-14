# Simulador de Crédito y Riesgo (React + TypeScript)

[![CI](https://github.com/codeuserbelike/simulador-credito-react/actions/workflows/ci.yml/badge.svg)](https://github.com/codeuserbelike/simulador-credito-react/actions/workflows/ci.yml)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-06b6d4?logo=githubpages&logoColor=white)](https://codeuserbelike.github.io/simulador-credito-react/)

Aplicación web interactiva en **React 18 + TypeScript 5** para simular créditos bajo el estándar financiero colombiano (conversión **Tasa Efectiva Anual EA → Tasa Mensual Vencida MV**, amortización francesa con abono extra a capital) y evaluar el perfil de riesgo crediticio (**DTI**, **Score interno**, **PD** y **Pérdida Esperada EL**).

> **Nota educativa:** Todos los parámetros, tasas de referencia y fórmulas de scoring son 100% sintéticos y educativos. No representan políticas ni ofertas de ninguna entidad financiera.

---

## Características principales

- **Panel interactivo de parámetros:** Selector de producto (`Libre Inversión`, `Vehículo`, `Vivienda`, `Microcrédito`) con tasas EA de referencia editables, monto en COP, plazo (12–120 meses), ingreso mensual, cuotas actuales, historial crediticio y abono extra mensual a capital.
- **4 KPIs ejecutivos en tiempo real:**
  - Cuota mensual estimada (COP) y tasa MV equivalente.
  - Relación Cuota/Ingreso (**DTI %**) con semáforo de alerta (`Verde`, `Amarilla`, `Roja`).
  - Total de intereses y ahorro en dinero/meses por abono extra a capital.
  - **Perfil de Riesgo:** Score interno (300–900), Probabilidad de Mora (**PD %**), Severidad (**LGD %**), Pérdida Esperada (**EL**) y recomendación (`Aprobado`, `Revisión Manual`, `Alto Riesgo`).
- **Visualizaciones interactivas (Recharts):**
  1. Composición mensual de **Capital vs. Interés** (gráfico de áreas apiladas).
  2. Curva comparativa de saldo remanente: **Plan Normal vs. Con Abono Extra**.
- **Tabla de amortización completa + Exportar CSV** en un clic.
- **Modo Oscuro / Claro** con estética ejecutiva (slate + cyan/emerald).

---

## Fórmulas financieras y de riesgo

### 1. Conversión de Tasa Efectiva Anual (EA) a Mensual Vencida (MV)
En Colombia, las tasas de interés de los créditos se expresan en términos Efectivos Anuales (EA). Para liquidar cuotas mensuales se aplica equivalencia compuesta:

$$i_m = (1 + EA)^{\frac{1}{12}} - 1$$

### 2. Cuota fija mensual (Sistema de Amortización Francés)

$$C = P \cdot \frac{i_m (1 + i_m)^n}{(1 + i_m)^n - 1}$$

Donde $P$ es el capital inicial, $i_m$ la tasa mensual vencida y $n$ el plazo en meses.

### 3. Pérdida Esperada (Expected Loss — Basilea)

$$EL = PD \times LGD \times EAD$$

- **PD:** Probabilidad de Default a 12 meses (calibración logística sobre el score interno).
- **LGD:** Severidad de la pérdida según garantía del producto (ej. 25% Vivienda, 65% Libre Inversión).
- **EAD:** Exposición al momento del incumplimiento (monto desembolsado).

---

## Arquitectura de la aplicación

```mermaid
flowchart LR
    UI[ControlsPanel.tsx] -->|SimulationInput| APP[App.tsx]
    APP -->|useMemo| ENG[creditEngine.ts]
    ENG -->|eaToMonthlyRate + buildAmortizationSchedule| KPI[KpiCards.tsx]
    ENG -->|evaluateCreditRisk| KPI
    ENG -->|baseSchedule & extraSchedule| CHARTS[ChartsSection.tsx]
    ENG -->|rows + scheduleToCsv| TABLE[AmortizationTable.tsx]
```

---

## Stack tecnológico

- **Frontend:** React 18, TypeScript 5 (`strict: true`), Vite 6
- **Estilos:** Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React
- **Visualización:** Recharts
- **Testing:** Vitest + React Testing Library + jsdom
- **CI/CD:** GitHub Actions (CI + despliegue automático a GitHub Pages)

---

## Cómo ejecutar localmente

```bash
npm install
npm run dev
```

### Validación y pruebas

```bash
npx tsc --noEmit
npm test
npm run build
```

---

## Estructura del proyecto

```text
simulador-credito-react/
├── .github/workflows/
│   ├── ci.yml                 # Typecheck, tests y build en cada push/PR
│   └── deploy.yml             # Despliegue automático a GitHub Pages
├── src/
│   ├── components/
│   │   ├── AmortizationTable.tsx
│   │   ├── ChartsSection.tsx
│   │   ├── ControlsPanel.tsx
│   │   └── KpiCards.tsx
│   ├── test/setup.ts
│   ├── types/credit.ts
│   ├── utils/
│   │   ├── creditEngine.ts
│   │   └── creditEngine.test.ts
│   ├── App.tsx
│   ├── App.test.tsx
│   ├── index.css
│   └── main.tsx
├── GUIA_APRENDIZAJE.md
├── LICENSE
├── package.json
├── tsconfig.json
└── vite.config.ts
```
