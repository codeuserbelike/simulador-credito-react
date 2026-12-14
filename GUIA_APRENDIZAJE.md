# Guía de Aprendizaje — Simulador de Crédito y Riesgo

Esta guía explica los fundamentos financieros, el modelo de riesgo crediticio y las decisiones de arquitectura en React + TypeScript utilizados en este proyecto, junto con preguntas frecuentes de entrevistas técnicas y de analítica bancaria en Colombia.

---

## 1. Tasa Efectiva Anual (EA) vs. Tasa Mensual Vencida (MV) en Colombia

En el sistema financiero colombiano (regulado por la Superintendencia Financiera), los créditos se cotizan en **Tasa Efectiva Anual (EA)**. Un error común al construir simuladores es dividir la tasa EA entre 12 (`EA / 12`), lo cual solo aplica a tasas *nominales*, no efectivas.

La conversión correcta respeta el interés compuesto:

$$i_{MV} = (1 + EA)^{\frac{1}{12}} - 1$$

Por ejemplo, para una tasa del **24% EA**:
- Incorrecto (nominal): `24% / 12 = 2.00%` mensual.
- Correcto (efectivo): `(1.24)^(1/12) - 1 = 1.8088%` mensual vencido.

En `src/utils/creditEngine.ts`, la función `eaToMonthlyRate(eaPercent)` encapsula esta fórmula como función pura y testeada.

---

## 2. Sistema de Amortización Francés y Abono Extra a Capital

En el método francés la cuota base es constante durante todo el plazo:
- Al inicio del crédito, una mayor proporción de la cuota paga **intereses** porque el saldo insoluto es alto.
- Con el paso de los meses, el saldo baja, los intereses disminuyen y el **abono a capital** crece progresivamente.

Cuando el cliente realiza un **abono extra mensual a capital**:
1. El abono reduce directamente el saldo remanente en cada periodo.
2. En el siguiente mes, los intereses se calculan sobre un saldo menor.
3. El crédito se liquida en menos cuotas y se genera un ahorro compuesto en intereses totales.

---

## 3. Indicadores de Riesgo Crediticio: DTI, PD, LGD, EAD y EL

- **DTI (Debt-to-Income / Relación Cuota-Ingreso):** Mide qué porcentaje del ingreso mensual se destina al pago total de obligaciones financieras (cuotas vigentes + nueva cuota). En banca minorista suele vigilarse en umbrales como ≤35% (saludable), 35%–50% (alerta) y >50% (sobreendeudamiento).
- **Score interno (300–900):** Puntaje sintético que combina historial crediticio, DTI, relación monto/ingreso anual (LTI), plazo y tipo de producto.
- **PD (Probability of Default):** Probabilidad estimada de que el deudor entre en mora grave en los próximos 12 meses. Se transforma desde el score mediante una función logística:
  $$PD = \frac{1}{1 + e^{(Score - 510) / 72}}$$
- **LGD (Loss Given Default):** Porcentaje de la exposición que no se recupera si ocurre incumplimiento. Productos con garantía real (`Vivienda`: 25%, `Vehículo`: 45%) tienen menor LGD que créditos sin colateral (`Libre Inversión`: 65%, `Microcrédito`: 70%).
- **EAD (Exposure at Default):** Monto expuesto en el momento del default (en el simulador, el monto inicial solicitado).
- **EL (Expected Loss / Pérdida Esperada):**
  $$EL = PD \times LGD \times EAD$$
  Es la base conceptual para estimar provisiones y fijar precios ajustados por riesgo (Risk-Based Pricing).

---

## 4. Arquitectura de Estado en React + TypeScript

- **Separación de dominio y vista:** Toda la matemática financiera vive en `src/utils/creditEngine.ts` sin dependencias de React ni del DOM. Esto permite probar el motor de cálculo en milisegundos con Vitest.
- **Estado mínimo y cálculos derivados:** `App.tsx` mantiene únicamente el estado de entrada (`SimulationInput`) y el tema (`isDark`). Las tablas de amortización (`baseSchedule`, `extraSchedule`) y la evaluación de riesgo (`risk`) se derivan de forma declarativa con `useMemo`, evitando estados duplicados o desincronizados.
- **Tipado estricto (`strict: true`):** Las uniones literales (`ProductType`, `CreditHistory`, `DtiStatus`, `RiskRecommendation`) previenen valores inválidos en tiempo de compilación.

---

## 5. 8 Preguntas y Respuestas de Entrevista

1. **¿Por qué no se debe dividir una tasa EA entre 12 para calcular una cuota mensual?**  
   Porque la EA ya incluye capitalización compuesta anual. Dividir entre 12 sobreestima la tasa mensual efectiva; debe usarse $(1 + EA)^{1/12} - 1$.

2. **¿Qué diferencia hay entre abonar a capital reduciendo plazo vs. reduciendo cuota?**  
   Reducir plazo mantiene la cuota mensual y liquida el saldo más rápido, maximizando el ahorro en intereses. Reducir cuota alivia el flujo de caja mensual (mejora el DTI) pero ahorra menos intereses totales.

3. **¿Por qué un crédito hipotecario suele tener menor tasa y menor EL que un crédito de libre inversión?**  
   Porque cuenta con una garantía real (hipoteca) que reduce drásticamente la severidad de la pérdida (**LGD**) en caso de incumplimiento.

4. **¿Qué significa que un cliente tenga un DTI del 55% aunque su historial sea "Bueno"?**  
   Indica riesgo de liquidez o sobreendeudamiento: más de la mitad de su ingreso bruto mensual se iría a servicio de deuda, dejando poco margen ante imprevistos.

5. **¿Cuál es la diferencia entre Pérdida Esperada (EL) y Pérdida Inesperada (UL)?**  
   La **EL** es el promedio estadístico de pérdida (se cubre con provisiones y margen de tasa). La **UL** es la desviación por encima de ese promedio en escenarios de estrés (se cubre con capital regulatorio).

6. **¿Por qué separar `creditEngine.ts` de los componentes de React?**  
   Facilita las pruebas unitarias puras, la reutilización del motor en otros clientes (o backend/API) y mantiene los componentes enfocados únicamente en presentación e interacción.

7. **¿Por qué usar `useMemo` para `baseSchedule`, `extraSchedule` y `risk` en lugar de `useEffect` + `useState`?**  
   Porque son valores derivados síncronos. Usar `useEffect` provocaría renders adicionales innecesarios y posibles inconsistencias transitorias de estado.

8. **¿Qué garantiza configurar `base: '/simulador-credito-react/'` en `vite.config.ts`?**  
   Asegura que las rutas de assets compilados (JS y CSS) resuelvan correctamente cuando la aplicación se sirve bajo una subruta en GitHub Pages en lugar de la raíz del dominio.
