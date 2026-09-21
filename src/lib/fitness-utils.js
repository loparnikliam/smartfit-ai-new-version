import { format } from 'date-fns';

export function getToday() {
  return format(new Date(), 'yyyy-MM-dd');
}

export function calculateBMR(weight, height, age, gender) {
  if (gender === 'female') {
    return 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
  }
  return 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
}

export function calculateTDEE(bmr, activityLevel) {
  const multipliers = {
    sedentary: 1.2,
    lightly_active: 1.375,
    moderately_active: 1.55,
    very_active: 1.725,
    extra_active: 1.9,
  };
  return Math.round(bmr * (multipliers[activityLevel] || 1.55));
}

// weeklyLossKg: how many kg to lose per week (only relevant for lose_weight goal)
export function calculateCalorieTarget(tdee, goal, weeklyLossKg = 0.7) {
  switch (goal) {
    case 'lose_weight': {
      const dailyDeficit = Math.round((weeklyLossKg * 7700) / 7);
      return Math.max(1200, Math.round(tdee - dailyDeficit));
    }
    case 'gain_muscle': return Math.round(tdee + 300);
    case 'maintain': return tdee;
    case 'improve_fitness': return Math.round(tdee + 100);
    default: return tdee;
  }
}

export function calculateMacros(calories, goal) {
  switch (goal) {
    case 'lose_weight':
      return { protein: Math.round((calories * 0.35) / 4), carbs: Math.round((calories * 0.35) / 4), fat: Math.round((calories * 0.30) / 9) };
    case 'gain_muscle':
      return { protein: Math.round((calories * 0.30) / 4), carbs: Math.round((calories * 0.45) / 4), fat: Math.round((calories * 0.25) / 9) };
    default:
      return { protein: Math.round((calories * 0.25) / 4), carbs: Math.round((calories * 0.50) / 4), fat: Math.round((calories * 0.25) / 9) };
  }
}

export function calculateBMI(weight, heightCm) {
  const heightM = heightCm / 100;
  return (weight / (heightM * heightM)).toFixed(1);
}

export function getBMICategory(bmi) {
  if (bmi < 18.5) return { label: 'Underweight', color: 'text-chart-1' };
  if (bmi < 25) return { label: 'Normal', color: 'text-chart-4' };
  if (bmi < 30) return { label: 'Overweight', color: 'text-chart-2' };
  return { label: 'Obese', color: 'text-destructive' };
}

export function formatGoal(goal) {
  const map = { lose_weight: 'Lose Weight', gain_muscle: 'Build Muscle', maintain: 'Maintain Weight', improve_fitness: 'Improve Fitness' };
  return map[goal] || goal;
}

export function formatDiet(diet) {
  const map = { standard: 'Standard', vegan: 'Vegan', vegetarian: 'Vegetarian', keto: 'Keto', high_protein: 'High Protein', low_calorie: 'Low Calorie' };
  return map[diet] || diet;
}

export function formatActivity(level) {
  const map = { sedentary: 'Sedentary', lightly_active: 'Lightly Active', moderately_active: 'Moderately Active', very_active: 'Very Active', extra_active: 'Extra Active' };
  return map[level] || level;
}

// Unit conversion helpers
export function kgToLbs(kg) { return Math.round(kg * 2.20462 * 10) / 10; }
export function lbsToKg(lbs) { return Math.round(lbs * 0.453592 * 10) / 10; }
export function cmToFeetInches(cm) {
  const totalInches = cm / 2.54;
  const ft = Math.floor(totalInches / 12);
  const inches = Math.round(totalInches % 12);
  return { ft, inches };
}
export function feetInchesToCm(ft, inches) { return Math.round(((ft * 12) + inches) * 2.54); }

export function displayWeight(weightKg, units) {
  if (units === 'imperial') return `${kgToLbs(weightKg)} lbs`;
  return `${weightKg} kg`;
}
export function displayHeight(heightCm, units) {
  if (units === 'imperial') {
    const { ft, inches } = cmToFeetInches(heightCm);
    return `${ft}'${inches}"`;
  }
  return `${heightCm} cm`;
}
export function weightUnit(units) { return units === 'imperial' ? 'lbs' : 'kg'; }
export function heightUnit(units) { return units === 'imperial' ? 'ft/in' : 'cm'; }