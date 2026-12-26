// Barcode reading in the browser + product lookup via Open Food Facts.
export function barcodeSupport() {
  return 'BarcodeDetector' in window;
}

export async function detectBarcode(file) {
  if (!barcodeSupport()) return null;
  const bitmap = await createImageBitmap(file);
  const formats = await window.BarcodeDetector.getSupportedFormats?.() ?? [];
  const wanted = ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128'].filter(f => formats.includes(f));
  const detector = new window.BarcodeDetector(wanted.length ? { formats: wanted } : undefined);
  const codes = await detector.detect(bitmap);
  return codes.length ? codes[0].rawValue : null;
}

const FIELDS = 'product_name,product_name_en,brands,ingredients_text,ingredients_text_en,image_front_small_url,image_url,quantity,countries';

export async function lookupBarcode(code) {
  const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=${FIELDS}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('lookup-failed');
  const json = await res.json();
  if (json.status === 0 || !json.product) return null;
  const p = json.product;
  return {
    code,
    name: p.product_name_en || p.product_name || '',
    brand: (p.brands || '').split(',')[0].trim(),
    quantity: p.quantity || '',
    image: p.image_front_small_url || p.image_url || '',
    ingredients: p.ingredients_text_en || p.ingredients_text || ''
  };
}
