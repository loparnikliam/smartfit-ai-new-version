import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { checkOrConsumeQuota } from '../../shared/entitlement.ts';

// Reads a barcode from a photo, looks it up, and falls back to AI. Enforces
// the barcodeScan freemium quota (1/day free, unlimited premium) server-side.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { file_url } = await req.json();
    if (!file_url) return Response.json({ error: 'No image provided' }, { status: 400 });

    const quota = await checkOrConsumeQuota(base44, user.id, 'barcodeScan', 1);
    if (!quota.allowed) {
      return Response.json({ error: 'Daily limit reached', code: 'QUOTA_EXCEEDED' }, { status: 403 });
    }

    const extracted = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `Look at this image. Find the barcode and read the digits printed beneath it.
Barcodes typically show 8, 12, or 13 digits below the black lines.
Return the exact digits you can read. Also return any brand or product name visible.
IMPORTANT: Return only what you can actually see. The barcode_digits field must contain ONLY numbers, no spaces or dashes.`,
      file_urls: [file_url],
      response_json_schema: {
        type: 'object',
        properties: {
          barcode_digits: { type: 'string' },
          product_name_on_label: { type: 'string' },
          brand_on_label: { type: 'string' },
        },
      },
    });

    const barcode = (extracted?.barcode_digits || '').replace(/\D/g, '').trim();
    const labelName = extracted?.product_name_on_label || '';
    const labelBrand = extracted?.brand_on_label || '';

    let productData = null;

    if (barcode.length >= 6) {
      const lookup = await base44.asServiceRole.functions.invoke('barcodelookup', { barcode });
      if (lookup?.data?.found) productData = lookup.data;
    }

    if (!productData) {
      productData = await base44.asServiceRole.integrations.Core.InvokeLLM({
        prompt: `Identify this food product and provide accurate nutritional info per serving.
${barcode ? `Barcode number: ${barcode}` : 'Barcode could not be read clearly.'}
${labelName ? `Product name visible: ${labelName}` : ''}
${labelBrand ? `Brand visible: ${labelBrand}` : ''}
Provide REALISTIC nutritional values. Do not return zeros. Use your training data about this product.`,
        file_urls: [file_url],
        response_json_schema: {
          type: 'object',
          properties: {
            food_name: { type: 'string' },
            brand: { type: 'string' },
            calories: { type: 'number' },
            protein: { type: 'number' },
            carbs: { type: 'number' },
            fat: { type: 'number' },
            serving_size: { type: 'string' },
            portion_description: { type: 'string' },
          },
        },
      });
      productData = { ...productData, barcode };
    }

    return Response.json(productData);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}