import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);

  const { barcode } = await req.json();

  if (!barcode) {
    return Response.json({ error: 'No barcode provided' }, { status: 400 });
  }

  const cleanBarcode = String(barcode).replace(/\D/g, '').trim();

  // Try Open Food Facts API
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

      return Response.json({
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
      });
    }
  } catch (err) {
    console.error('OpenFoodFacts error:', err.message);
  }

  // Also try the old API endpoint as fallback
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

      return Response.json({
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
      });
    }
  } catch (err) {
    console.error('OpenFoodFacts v0 error:', err.message);
  }

  return Response.json({ found: false, barcode: cleanBarcode });
});