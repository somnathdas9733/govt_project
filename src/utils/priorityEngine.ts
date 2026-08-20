import { DistrictData, CategoryType, PriorityScoreBreakdown } from '../types';

/**
 * Calculates Priority Score based on the 5-Factor Formulation:
 * Priority Score = Citizen Demand + Population Impact + Infrastructure Gap + Urgency + Existing Investment Gap
 * Normalized to a 0 - 100 Scale.
 */
export function calculateDistrictPriority(district: DistrictData): PriorityScoreBreakdown {
  // 1. Citizen Demand Factor (0 - 25 pts)
  // Higher citizen request volume indicates stronger grassroots pressure
  const citizenDemandNorm = Math.min(25, (district.citizenRequests / 2000) * 25);

  // 2. Population Impact Factor (0 - 20 pts)
  // Higher population density/total population magnifies the impact
  const populationImpactNorm = Math.min(20, (district.population / 1000000) * 20);

  // 3. Infrastructure Gap Factor (0 - 25 pts)
  // Inverse of current average infrastructure index (100 - avgIndex)
  const avgInfraScore = (
    district.roadIndex +
    district.healthcareIndex +
    district.waterIndex +
    district.educationIndex +
    district.electricityIndex +
    district.internetIndex +
    district.transportIndex
  ) / 7;
  const infrastructureGapNorm = ((100 - avgInfraScore) / 100) * 25;

  // 4. Urgency Factor (0 - 15 pts)
  // Proportion of high-priority / critical severity issues
  const urgencyRatio = district.citizenRequests > 0 
    ? district.highPriorityRequests / district.citizenRequests 
    : 0.3;
  const urgencyNorm = Math.min(15, urgencyRatio * 15 * 1.2);

  // 5. Existing Investment Gap Factor (0 - 15 pts)
  // Lower planned budget relative to population size indicates underfunding
  const investmentPerCapita = district.population > 0
    ? (district.investmentCr * 10000000) / district.population
    : 0; // ₹ per person
  // Target benchmark ₹2000/capita
  const underfundingRatio = Math.max(0, 1 - (investmentPerCapita / 2000));
  const investmentGapNorm = underfundingRatio * 15;

  // Total raw score sum
  const rawSum = citizenDemandNorm + populationImpactNorm + infrastructureGapNorm + urgencyNorm + investmentGapNorm;
  const overallScore = Math.min(99, Math.max(15, Math.round(rawSum)));

  // Calculate per-category priority scores
  const categories: CategoryType[] = ['Healthcare', 'Roads', 'Water', 'Education', 'Electricity', 'Internet', 'Transport'];
  const categoryScores: Record<CategoryType, number> = {} as Record<CategoryType, number>;

  categories.forEach((cat) => {
    let infraScore = 50;
    switch (cat) {
      case 'Roads': infraScore = district.roadIndex; break;
      case 'Healthcare': infraScore = district.healthcareIndex; break;
      case 'Water': infraScore = district.waterIndex; break;
      case 'Education': infraScore = district.educationIndex; break;
      case 'Electricity': infraScore = district.electricityIndex; break;
      case 'Internet': infraScore = district.internetIndex; break;
      case 'Transport': infraScore = district.transportIndex; break;
    }

    const catRequests = district.categoryBreakdown[cat] || 0;
    const catDemandNorm = Math.min(30, (catRequests / 800) * 30);
    const catGapNorm = ((100 - infraScore) / 100) * 35;
    const catPopNorm = (district.population / 1000000) * 20;
    const catUrgencyNorm = (urgencyRatio * 15);

    const catTotal = Math.min(99, Math.max(10, Math.round(catDemandNorm + catGapNorm + catPopNorm + catUrgencyNorm)));
    categoryScores[cat] = catTotal;
  });

  // Find top category
  let topCategory: CategoryType = 'Healthcare';
  let maxCatScore = -1;
  Object.entries(categoryScores).forEach(([cat, score]) => {
    if (score > maxCatScore) {
      maxCatScore = score;
      topCategory = cat as CategoryType;
    }
  });

  // Determine Level: High (>= 80), Medium (50 - 79), Low (< 50)
  let level: 'High' | 'Medium' | 'Low' = 'Medium';
  if (overallScore >= 80) {
    level = 'High';
  } else if (overallScore < 50) {
    level = 'Low';
  }

  return {
    districtId: district.id,
    overallScore,
    level,
    categoryScores,
    topCategory,
    factors: {
      citizenDemand: Math.round(citizenDemandNorm * 10) / 10,
      populationImpact: Math.round(populationImpactNorm * 10) / 10,
      infrastructureGap: Math.round(infrastructureGapNorm * 10) / 10,
      urgencyWeight: Math.round(urgencyNorm * 10) / 10,
      investmentGap: Math.round(investmentGapNorm * 10) / 10,
    },
  };
}

export function getPriorityColor(level: 'High' | 'Medium' | 'Low'): {
  bg: string;
  text: string;
  badge: string;
  dot: string;
  border: string;
} {
  switch (level) {
    case 'High':
      return {
        bg: 'bg-rose-500/10 dark:bg-rose-950/30',
        text: 'text-rose-600 dark:text-rose-400',
        badge: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-800',
        dot: 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.6)]',
        border: 'border-rose-300 dark:border-rose-800',
      };
    case 'Medium':
      return {
        bg: 'bg-amber-500/10 dark:bg-amber-950/30',
        text: 'text-amber-600 dark:text-amber-400',
        badge: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-800',
        dot: 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]',
        border: 'border-amber-300 dark:border-amber-800',
      };
    case 'Low':
    default:
      return {
        bg: 'bg-emerald-500/10 dark:bg-emerald-950/30',
        text: 'text-emerald-600 dark:text-emerald-400',
        badge: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800',
        dot: 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]',
        border: 'border-emerald-300 dark:border-emerald-800',
      };
  }
}
