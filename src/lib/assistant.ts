import { AREAS, averageScore } from "@/data/areas";

/**
 * Assistant service layer. Today it returns SCRIPTED replies from sample data.
 * To connect a real LLM, replace the body of `askAssistant` with a call to your own backend route.
 */
export async function askAssistant(question: string): Promise<string> {
  await new Promise((r) => setTimeout(r, 700));
  const q = question.trim().toLowerCase();
  if (!q) throw new Error("Please type a question first.");
  const hits = AREAS.filter((a) => q.includes(a.name.toLowerCase().split(/[ -]/)[0]));
  if (hits.length >= 2) {
    const [a, b] = hits;
    return `${a.name} vs ${b.name} (sample data): about PKR ${a.ratePerSqYd.toLocaleString()} vs PKR ${b.ratePerSqYd.toLocaleString()} per sq yd, and overall location scores of ${averageScore(a).toFixed(1)} vs ${averageScore(b).toFixed(1)}. Open Area Comparison for every metric.`;
  }
  if (hits.length === 1) {
    const a = hits[0];
    return `${a.name} (sample data): roughly PKR ${a.ratePerSqYd.toLocaleString()} per sq yd with an assumed growth of ${a.growthPct}% a year and an overall location score of ${averageScore(a).toFixed(1)}/10. ${a.note}`;
  }
  if (/rent|buy/.test(q)) return "A common rule of thumb: if a year of rent is below about 4% of the purchase price, renting is often cheaper in cash terms. Use Investment Analysis to test your own numbers.";
  if (/price|fair|ask|worth/.test(q)) return "Use Price Check: enter the area, size, condition and the asking price to see an illustrative fair range and an Underpriced / Fair price / Overpriced verdict.";
  if (/forecast|predict|future/.test(q)) return "The Forecast page shows 1, 3 and 5-year scenarios from an assumed growth rate. They are scenarios, not verified predictions.";
  return "I am a demo assistant with scripted answers. Try asking about an area (for example PECHS), renting versus buying, or how price checks work.";
}
