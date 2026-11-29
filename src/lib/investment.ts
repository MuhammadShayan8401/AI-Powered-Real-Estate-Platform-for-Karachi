export interface InvestmentInput { price: number; monthlyRent: number; expensePct: number; annualCosts: number; vacancyPct: number; appreciationPct: number; years: number }
export interface InvestmentResult {
  annualRent: number; expenses: number; netIncome: number; grossYield: number; netYield: number;
  appreciation: number; totalReturn: number; roiPct: number; annualRoiPct: number; verdict: string; tone: "good" | "ok" | "weak";
  cumulative: number[];
}

export function analyseInvestment(i: InvestmentInput): InvestmentResult {
  const annualRent = i.monthlyRent * 12 * (1 - i.vacancyPct / 100);
  const expenses = annualRent * (i.expensePct / 100) + i.annualCosts;
  const netIncome = annualRent - expenses;
  const grossYield = i.price > 0 ? ((i.monthlyRent * 12) / i.price) * 100 : 0;
  const netYield = i.price > 0 ? (netIncome / i.price) * 100 : 0;
  const appreciation = i.price * (Math.pow(1 + i.appreciationPct / 100, i.years) - 1);
  const totalReturn = netIncome * i.years + appreciation;
  const roiPct = i.price > 0 ? (totalReturn / i.price) * 100 : 0;
  const annualRoiPct = i.years > 0 ? roiPct / i.years : 0;
  const cumulative = Array.from({ length: i.years + 1 }, (_, y) => netIncome * y + i.price * (Math.pow(1 + i.appreciationPct / 100, y) - 1));
  const [verdict, tone] = netYield >= 6 ? ["Strong net yield", "good"] as const : netYield >= 3.5 ? ["Moderate net yield", "ok"] as const : ["Weak net yield", "weak"] as const;
  return { annualRent, expenses, netIncome, grossYield, netYield, appreciation, totalReturn, roiPct, annualRoiPct, verdict, tone, cumulative };
}
