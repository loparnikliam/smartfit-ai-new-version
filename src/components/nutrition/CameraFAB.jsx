import React, { useState, useRef, useEffect } from 'react';
import { Camera, X, ScanLine, Sparkles, Loader2, Check, Plus, Keyboard, Pencil } from 'lucide-react';
import CameraScreen from './CameraScreen';
import { base44 } from '@/api/base44Client';
import { getToday } from '@/lib/fitness-utils';
import { useQueryClient, useQuery } from '@tanstack/react-query';
import { useLocation } from 'react-router-dom';
import ActionSheetSelect from '@/components/ui/ActionSheetSelect';
import PaywallModal from '@/components/profile/PaywallModal';
import { useLanguage } from '@/lib/LanguageContext';
import { useFreemiumLimits } from '@/hooks/useFreemiumLimits';

const EXCLUDED_PATHS = ['/profile'];

export default function CameraFAB() {
  const location = useLocation();
  const queryClient = useQueryClient();
  const { t } = useLanguage();
  const [showPaywall, setShowPaywall] = useState(false);

  const { data: profiles = [] } = useQuery({
    queryKey: ['userProfile'],
    queryFn: () => base44.entities.UserProfile.list(),
  });
  const profile = profiles[0];
  const isPremium = profile?.subscription === 'premium' || profile?.subscription === 'trial';
  const { data: user } = useQuery({ queryKey: ['currentUser'], queryFn: () => base44.auth.me() });
  const { canUseDaily, recordDaily, dailyRemaining } = useFreemiumLimits(user?.email, isPremium);
  const fileInputRef = useRef(null);
  const barcodeInputRef = useRef(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState('Analyzing...');
  const [result, setResult] = useState(null);
  const [mealType, setMealType] = useState('lunch');
  const [saved, setSaved] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState(null);

  // Manual barcode entry fallback
  const [showManualBarcode, setShowManualBarcode] = useState(false);
  const [manualBarcode, setManualBarcode] = useState('');
  const [error, setError] = useState(null);

  // Camera preview modal
  const [showCameraPreview, setShowCameraPreview] = useState(false);
  const [cameraMode, setCameraMode] = useState('food'); // 'food' | 'barcode'
  const galleryInputRef = useRef(null);
  const [capturedImageUrl, setCapturedImageUrl] = useState(null);

  const openCameraPreview = (mode) => {
    setCameraMode(mode);
    setShowCameraPreview(true);
    setMenuOpen(false);
  };

  const closeCameraPreview = () => setShowCameraPreview(false);

  const handleCameraCapture = (file, previewUrl) => {
    closeCameraPreview();
    setCapturedImageUrl(previewUrl);
    const fakeEvent = { target: { files: [file], value: '' } };
    if (cameraMode === 'food') handleFoodImage(fakeEvent, previewUrl);
    else handleBarcodeImage(fakeEvent);
  };

  const handleGallerySelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    const previewUrl = URL.createObjectURL(file);
    setCapturedImageUrl(previewUrl);
    const fakeEvent = { target: { files: [file], value: '' } };
    if (cameraMode === 'food') handleFoodImage(fakeEvent, previewUrl);
    else handleBarcodeImage(fakeEvent);
  };

  if (EXCLUDED_PATHS.includes(location.pathname)) return null;

  const resetSheet = () => {
    setResult(null);
    setEditing(false);
    setEditForm(null);
    setError(null);
    setSaved(false);
  };

  const lookupBarcode = async (barcode) => {
    const clean = String(barcode).replace(/\D/g, '').trim();
    if (clean.length < 6) return null;
    const res = await base44.functions.invoke('barcodelookup', { barcode: clean });
    if (res.data?.found) return res.data;
    return null;
  };

  const handleScanFood = () => {
    if (!canUseDaily('foodScan')) { setShowPaywall(true); return; }
    recordDaily('foodScan');
    openCameraPreview('food');
  };

  const handleScanBarcode = () => {
    if (!canUseDaily('barcodeScan')) { setShowPaywall(true); return; }
    recordDaily('barcodeScan');
    openCameraPreview('barcode');
  };

  const openResult = (data) => {
    setResult(data);
    setEditing(false);
    setEditForm(null);
  };

  const handleManualBarcodeSubmit = async () => {
    if (!manualBarcode.trim()) return;
    recordDaily('manualBarcode');
    setShowManualBarcode(false);
    setLoading(true);
    setLoadingMsg(`Looking up ${manualBarcode}...`);
    setResult(null);
    setError(null);
    setSaved(false);

    try {
      let productData = await lookupBarcode(manualBarcode);

      if (!productData) {
        setLoadingMsg('Looking up with AI...');
        const aiResult = await base44.integrations.Core.InvokeLLM({
          prompt: `Find nutritional info for barcode ${manualBarcode}. Provide realistic values per serving. Do NOT return zeros.`,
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
        productData = { ...aiResult, barcode: manualBarcode };
      }

      openResult(productData);
    } catch (err) {
      setError('Could not look up barcode. Please try again.');
    } finally {
      setLoading(false);
      setManualBarcode('');
    }
  };

  const handleFoodImage = async (e, previewUrl = null) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (e.target.value !== undefined) e.target.value = '';
    setLoading(true);
    setLoadingMsg('Identifying food...');
    setResult(null);
    setError(null);
    setSaved(false);

    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setLoadingMsg('Analyzing nutrition...');
      const data = await base44.integrations.Core.InvokeLLM({
        prompt: `You are an expert nutritionist. Analyze this food image carefully.
Identify every food item visible, estimate realistic portion sizes, and calculate ACCURATE total nutritional values for the full plate/portion shown.
Do not return zeros — always provide realistic estimates based on standard nutritional databases.
For ingredients, list each food component with its estimated weight in grams.`,
        file_urls: [file_url],
        response_json_schema: {
          type: 'object',
          properties: {
            food_name: { type: 'string' },
            portion_description: { type: 'string' },
            calories: { type: 'number' },
            protein: { type: 'number' },
            carbs: { type: 'number' },
            fat: { type: 'number' },
            description: { type: 'string' },
            ingredients: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  grams: { type: 'number' },
                },
              },
            },
          },
        },
      });
      openResult({ ...data, image_url: file_url, _previewUrl: previewUrl || file_url });
    } catch (err) {
      setError('Could not analyze image. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleBarcodeImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = ''; // reset immediately so same file can be selected again
    setLoading(true);
    setLoadingMsg('Reading barcode...');
    setResult(null);
    setError(null);
    setSaved(false);

    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });

      const extracted = await base44.integrations.Core.InvokeLLM({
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
        setLoadingMsg(`Found barcode ${barcode}, fetching data...`);
        productData = await lookupBarcode(barcode);
      }

      if (!productData) {
        setLoadingMsg('Fetching nutritional data...');
        const aiResult = await base44.integrations.Core.InvokeLLM({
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
        productData = { ...aiResult, barcode };
      }

      openResult(productData);
    } catch (err) {
      setError('Could not read barcode. Please try again or enter manually.');
    } finally {
      setLoading(false);
    }
  };

  const handleStartEdit = () => {
    setEditForm({
      food_name: result.food_name || '',
      portion_description: result.portion_description || result.serving_size || '',
      calories: result.calories || 0,
      protein: result.protein || 0,
      carbs: result.carbs || 0,
      fat: result.fat || 0,
      ingredients: result.ingredients ? result.ingredients.map(i => ({ ...i })) : [],
    });
    setEditing(true);
  };

  const recalcFromIngredients = (ingredients) => {
    // Recalculate calories from macros, not from ingredients (we don't have per-ingredient macros)
    // Just update the ingredients list, keep existing macros editable
    return ingredients;
  };

  const handleSaveEdit = async () => {
    setEditing(false);
    setLoading(true);
    setLoadingMsg('Recalculating nutrition...');

    try {
      const recalc = await base44.integrations.Core.InvokeLLM({
        prompt: `You are an expert nutritionist. Based on the food name, description, and portion size below, calculate accurate nutritional values and list the ingredients with estimated grams.

Food name: ${editForm.food_name}
Portion size: ${editForm.portion_description || 'standard serving'}
Description: ${result.description || ''}

Return REALISTIC values. Do not return zeros.`,
        response_json_schema: {
          type: 'object',
          properties: {
            food_name: { type: 'string' },
            portion_description: { type: 'string' },
            calories: { type: 'number' },
            protein: { type: 'number' },
            carbs: { type: 'number' },
            fat: { type: 'number' },
            description: { type: 'string' },
            ingredients: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  grams: { type: 'number' },
                },
              },
            },
          },
        },
      });
      setResult({ ...result, ...recalc, food_name: editForm.food_name, portion_description: editForm.portion_description });
      setEditForm(null);
    } catch (err) {
      setError('Recalculation failed. Please try again.');
      setEditing(true);
    } finally {
      setLoading(false);
    }
  };

  const updateIngredient = (index, field, value) => {
    setEditForm(prev => {
      const updated = [...prev.ingredients];
      updated[index] = { ...updated[index], [field]: field === 'grams' ? Number(value) : value };
      return { ...prev, ingredients: updated };
    });
  };

  const addIngredient = () => {
    setEditForm(prev => ({ ...prev, ingredients: [...prev.ingredients, { name: '', grams: 0 }] }));
  };

  const removeIngredient = (index) => {
    setEditForm(prev => ({ ...prev, ingredients: prev.ingredients.filter((_, i) => i !== index) }));
  };

  const handleLog = async () => {
    if (!result) return;
    await base44.entities.FoodLog.create({
      date: getToday(),
      meal_type: mealType,
      food_name: result.food_name || 'Unknown Food',
      calories: Math.round(result.calories || 0),
      protein: Math.round((result.protein || 0) * 10) / 10,
      carbs: Math.round((result.carbs || 0) * 10) / 10,
      fat: Math.round((result.fat || 0) * 10) / 10,
      ...(result.image_url ? { image_url: result.image_url } : {}),
    });
    queryClient.invalidateQueries({ queryKey: ['foodLogs', getToday()] });
    setSaved(true);
    setTimeout(() => {
      setResult(null);
      setSaved(false);
      setEditing(false);
      setEditForm(null);
    }, 1500);
  };

  return (
    <>
      {showPaywall && <PaywallModal onClose={() => setShowPaywall(false)} units={profile?.units || 'metric'} profile={profile} />}

      {/* Hidden gallery input */}
      <input ref={galleryInputRef} type="file" accept="image/*" className="hidden" onChange={handleGallerySelect} />
      {/* Hidden file inputs for barcode fallback */}
      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFoodImage} />
      <input ref={barcodeInputRef} type="file" accept="image/*" className="hidden" onChange={handleBarcodeImage} />

      {/* Camera Screen */}
      {showCameraPreview && (
        <CameraScreen
          mode={cameraMode}
          onCapture={handleCameraCapture}
          onClose={closeCameraPreview}
          galleryInputRef={galleryInputRef}
        />
      )}

      {/* Manual barcode entry modal */}
      {showManualBarcode && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowManualBarcode(false)} />
          <div className="relative bg-background rounded-t-3xl w-full max-w-lg p-6 pb-10 z-10 shadow-2xl">
            <h2 className="text-lg font-bold text-foreground mb-2">{t.enterBarcodeNumber || 'Enter Barcode Number'}</h2>
            <p className="text-sm text-gray-500 mb-4">{t.enterBarcodeDesc || 'Type the barcode digits shown under the barcode lines'}</p>
            <input
              type="number"
              autoFocus
              value={manualBarcode}
              onChange={e => setManualBarcode(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleManualBarcodeSubmit()}
              placeholder="e.g. 8004030005051"
              className="w-full h-12 px-4 rounded-xl border border-input bg-input text-foreground text-lg font-mono mb-4 placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
            <div className="flex gap-3">
              <button onClick={() => setShowManualBarcode(false)}
                className="flex-1 py-3 rounded-xl border border-border text-muted-foreground font-semibold">
                {t.cancel || 'Cancel'}
              </button>
              <button onClick={handleManualBarcodeSubmit}
                className="flex-1 py-3 rounded-xl font-semibold bg-primary text-primary-foreground">
                {t.lookUp || 'Look Up'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Result / Loading Sheet */}
      {(loading || result || error) && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <div className="absolute inset-0 bg-black/50"
            onClick={() => { if (!loading) resetSheet(); }} />
          <div className="relative bg-background rounded-t-3xl w-full max-w-lg z-10 shadow-2xl max-h-[90vh] flex flex-col">
            {loading ? (
              <div className="flex flex-col items-center py-16 gap-4 px-6">
                <Loader2 className="h-12 w-12 animate-spin text-orange-500" />
                <p className="font-bold text-lg text-foreground">{loadingMsg}</p>
                <p className="text-sm text-gray-400">Please wait...</p>
              </div>
            ) : error ? (
              <div className="flex flex-col items-center py-16 gap-4 px-6">
                <p className="text-4xl">😕</p>
                <p className="font-bold text-lg text-foreground text-center">{error}</p>
                <button onClick={resetSheet}
                  className="mt-2 px-6 py-3 rounded-2xl font-semibold bg-primary text-primary-foreground">
                  Try Again
                </button>
              </div>
            ) : result && !editing ? (
              /* ── VIEW MODE ── */
              <div className="overflow-y-auto pb-10">
                {/* Captured image preview */}
                {result._previewUrl && (
                  <div className="relative w-full h-48 bg-gray-100 overflow-hidden">
                    <img src={result._previewUrl} alt="captured food" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                  </div>
                )}
                <div className="p-6">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1 pr-2">
                    <h2 className="text-lg font-bold text-foreground">{result.food_name}</h2>
                    {result.brand && <p className="text-sm text-gray-500">{result.brand}</p>}
                    {(result.portion_description || result.serving_size) && (
                      <p className="text-sm text-orange-500 font-medium mt-0.5">
                        📏 {result.portion_description || result.serving_size}
                      </p>
                    )}
                    {result.barcode && <p className="text-xs text-gray-300">#{result.barcode}</p>}
                  </div>
                  <button onClick={resetSheet} className="p-1 text-gray-400">
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {result.description && (
                  <p className="text-xs text-gray-500 mb-3">{result.description}</p>
                )}

                {/* Ingredients */}
                {result.ingredients && result.ingredients.length > 0 && (
                  <div className="mb-3 bg-muted rounded-xl p-3">
                    <p className="text-xs font-semibold text-muted-foreground mb-2">{t.ingredientsLabel || 'Ingredients'}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {result.ingredients.map((ing, i) => (
                        <span key={i} className="text-xs bg-background border border-border rounded-full px-2.5 py-1 text-foreground">
                          {ing.name}{ing.grams ? ` · ${ing.grams}g` : ''}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-4 gap-2 text-center mb-4">
                  {[
                    { label: t.caloriesLabel || 'Calories', value: result.calories || 0, unit: 'kcal', color: 'text-orange-500', bg: 'bg-orange-50' },
                    { label: t.protein || 'Protein', value: result.protein || 0, unit: 'g', color: 'text-red-500', bg: 'bg-red-50' },
                    { label: t.carbsLabel || 'Carbs', value: result.carbs || 0, unit: 'g', color: 'text-amber-500', bg: 'bg-amber-50' },
                    { label: t.fatLabel || 'Fat', value: result.fat || 0, unit: 'g', color: 'text-blue-500', bg: 'bg-blue-50' },
                  ].map(({ label, value, unit, color, bg }) => (
                    <div key={label} className={`${bg} rounded-2xl py-3 px-1`}>
                      <p className={`text-xl font-bold ${color}`}>{Math.round((value || 0) * 10) / 10}</p>
                      <p className="text-[10px] text-gray-400">{unit}</p>
                      <p className="text-[10px] font-semibold text-gray-600">{label}</p>
                    </div>
                  ))}
                </div>

                <div className="mb-4">
                  <p className="text-xs text-gray-500 mb-1.5 font-medium">{t.mealType || 'Meal type'}</p>
                  <ActionSheetSelect value={mealType} onValueChange={setMealType}
                    triggerClassName="h-10 rounded-xl border-gray-200"
                    options={[
                      { value: 'breakfast', label: `🌅 ${t.breakfast || 'Breakfast'}` },
                      { value: 'lunch', label: `☀️ ${t.lunch || 'Lunch'}` },
                      { value: 'dinner', label: `🌙 ${t.dinner || 'Dinner'}` },
                      { value: 'snack', label: `🍎 ${t.snack || 'Snack'}` },
                      { value: 'drink', label: `🥤 ${t.drink || 'Drink'}` },
                    ]} />
                </div>

                <div className="flex gap-3">
                  <button onClick={handleStartEdit}
                    className="flex-1 py-4 rounded-2xl font-semibold flex items-center justify-center gap-2 border border-border text-foreground active:scale-95 transition-transform">
                    <Pencil className="h-4 w-4" /> {t.edit || 'Edit'}
                  </button>
                  <button onClick={handleLog} disabled={saved}
                    className="flex-1 py-4 rounded-2xl font-semibold flex items-center justify-center gap-2 active:scale-95 transition-transform bg-primary text-primary-foreground">
                    {saved
                      ? <><Check className="h-5 w-5 text-green-400" /> {t.logged || 'Logged!'}</>
                      : <><Plus className="h-5 w-5" /> {t.logThisMeal || 'Log This Meal'}</>}
                  </button>
                </div>
                </div>{/* end p-6 */}
              </div>
            ) : result && editing && editForm ? (
              /* ── EDIT MODE ── */
              <div className="overflow-y-auto p-6 pb-10">
                <div className="flex items-center justify-between mb-1">
                  <h2 className="text-lg font-bold text-foreground">Edit Details</h2>
                  <button onClick={() => { setEditing(false); setEditForm(null); setError(null); }} className="p-1 text-gray-400">
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <p className="text-xs text-gray-400 mb-4">Update the name or portion — AI will recalculate ingredients & calories automatically.</p>

                {/* Food name */}
                <div className="mb-3">
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Food name</label>
                  <input
                    value={editForm.food_name}
                    onChange={e => setEditForm(p => ({ ...p, food_name: e.target.value }))}
                    className="w-full h-10 px-3 rounded-xl border border-input bg-input text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-orange-400"
                  />
                </div>

                {/* Portion description */}
                <div className="mb-6">
                  <label className="text-xs font-medium text-muted-foreground mb-1 block">Portion size</label>
                  <input
                    value={editForm.portion_description}
                    onChange={e => setEditForm(p => ({ ...p, portion_description: e.target.value }))}
                    placeholder="e.g. 1 slice (~150g)"
                    className="w-full h-10 px-3 rounded-xl border border-input bg-input text-foreground text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-orange-400"
                  />
                </div>

                <button onClick={handleSaveEdit}
                  className="w-full py-4 rounded-2xl font-semibold flex items-center justify-center gap-2 active:scale-95 transition-transform bg-primary text-primary-foreground">
                  <Sparkles className="h-5 w-5" /> Recalculate & Review
                </button>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* FAB Menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)}>
          <div
            className="absolute bottom-28 right-20 flex flex-col items-end gap-3"
            onClick={e => e.stopPropagation()}
          >
            <button
              onClick={handleScanFood}
              aria-label="Scan food with camera"
              style={{ backgroundColor: '#ffffff', border: '1px solid #e5e7eb' }}
              className="flex items-center gap-3 shadow-2xl rounded-2xl px-5 py-3.5 whitespace-nowrap"
            >
              <Camera className="h-5 w-5 flex-shrink-0" style={{ color: '#111827' }} />
              <span className="text-sm font-bold" style={{ color: '#111827' }}>{t.scanFood || 'Scan Food'}</span>
            </button>
            <button
              onClick={handleScanBarcode}
              aria-label="Scan barcode with camera"
              style={{ backgroundColor: '#ffffff', border: '1px solid #e5e7eb' }}
              className="flex items-center gap-3 shadow-2xl rounded-2xl px-5 py-3.5 whitespace-nowrap"
            >
              <ScanLine className="h-5 w-5 flex-shrink-0" style={{ color: '#111827' }} />
              <span className="text-sm font-bold" style={{ color: '#111827' }}>{t.scanBarcode || 'Scan Barcode'}</span>
            </button>
            <button
              aria-label="Enter barcode manually"
              onClick={() => { setMenuOpen(false); if (!canUseDaily('manualBarcode', 2)) { setShowPaywall(true); return; } setShowManualBarcode(true); }}
              style={{ backgroundColor: '#ffffff', border: '1px solid #e5e7eb' }}
              className="flex items-center gap-3 shadow-2xl rounded-2xl px-5 py-3.5 whitespace-nowrap"
            >
              <Keyboard className="h-5 w-5 flex-shrink-0" style={{ color: '#6b7280' }} />
              <span className="text-sm font-bold" style={{ color: '#111827' }}>{t.enterBarcode || 'Enter Barcode'}</span>
            </button>
          </div>
        </div>
      )}

      {/* FAB Button */}
      <button
        onClick={() => setMenuOpen(o => !o)}
        aria-label={menuOpen ? 'Close scanner menu' : 'Open food scanner'}
        style={{ backgroundColor: '#111827' }}
        className="fixed bottom-24 right-5 z-40 w-14 h-14 text-white rounded-full shadow-2xl flex items-center justify-center transition-transform active:scale-95"
      >
        {menuOpen ? <X className="h-6 w-6" /> : <Camera className="h-6 w-6" />}
      </button>
    </>
  );
}