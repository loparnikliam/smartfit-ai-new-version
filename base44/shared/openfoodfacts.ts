// Shared Open Food Facts lookup helper. Used by both `barcodelookup` (direct,
// quota-gated) and `aiBarcodeLookup` (OFF first, then AI fallback) so the OFF
// fetch logic isn't duplicated and the manualBarcode quota is consumed exactly
// once per call (no double-consume, no unmetered open proxy).
export async function lookupOpenFoodFacts(cleanBarcode) {
  // Try the v2 API
  try {
    const res = await fetch(
      `https://world.openfoodfacts.org/api/v2/product/${cleanBarcode}?fields=product_name,product_name_en,brands,nutriments,serving_size,serving_quantity`,
      {
        headers: {
          'User-Agent': 'SmartFitAI/1.0 (nutrition tracking app)',
        },
      }
    );

    const json = await res.json();

    if (json.status === 1 && json.product) {
      const p = json.product;
      const n = p.nutriments || {};

      const servingG = parseFloat(p.serving_quantity) || 100;
      const factor = servingG / 100;

      const kcalPer100 = n['energy-kcal_100g'] ?? n['energy-kcal'] ?? ((n['energy_100g'] ?? 0) / 4.184);

      return {
        found: true,
        source: 'openfoodfacts',
        food_name: p.product_name || p.product_name_en || '',
        brand: p.brands || '',
        calories: Math.round(kcalPer100 * factor),
        protein: Math.round((n.proteins_100g || 0) * factor * 10) / 10,
        carbs: Math.round((n.carbohydrates_100g || 0) * factor * 10) / 10,
        fat: Math.round((n.fat_100g || 0) * factor * 10) / 10,
        serving_size: p.serving_size || `${servingG}g`,
        barcode: cleanBarcode,
      };
    }
  } catch (err) {
    console.error('OpenFoodFacts error:', err.message);
  }

  // Fallback to the v0 API
  try {
    const res2 = await fetch(
      `https://world.openfoodfacts.org/api/v0/product/${cleanBarcode}.json`,
      { headers: { 'User-Agent': 'SmartFitAI/1.0' } }
    );
    const json2 = await res2.json();

    if (json2.status === 1 && json2.product) {
      const p = json2.product;
      const n = p.nutriments || {};
      const servingG = parseFloat(p.serving_quantity) || 100;
      const factor = servingG / 100;
      const kcalPer100 = n['energy-kcal_100g'] ?? n['energy-kcal'] ?? 0;

      return {
        found: true,
        source: 'openfoodfacts_v0',
        food_name: p.product_name || p.product_name_en || '',
        brand: p.brands || '',
        calories: Math.round(kcalPer100 * factor),
        protein: Math.round((n.proteins_100g || 0) * factor * 10) / 10,
        carbs: Math.round((n.carbohydrates_100g || 0) * factor * 10) / 10,
        fat: Math.round((n.fat_100g || 0) * factor * 10) / 10,
        serving_size: p.serving_size || `${servingG}g`,
        barcode: cleanBarcode,
      };
    }
  } catch (err) {
    console.error('OpenFoodFacts v0 error:', err.message);
  }

  return { found: false, barcode: cleanBarcode };
}