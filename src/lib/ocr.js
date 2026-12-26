// Label text recognition, running fully in the browser (tesseract.js).
let workerPromise = null;

async function getWorker(onProgress) {
  if (!workerPromise) {
    workerPromise = (async () => {
      const { createWorker } = await import('tesseract.js');
      const worker = await createWorker('eng', 1, {
        logger: (m) => {
          if (m.status === 'recognizing text' && onProgress) onProgress(m.progress);
        }
      });
      return worker;
    })();
  }
  return workerPromise;
}

export async function readLabel(imageSource, onProgress) {
  const worker = await getWorker(onProgress);
  const { data } = await worker.recognize(imageSource);
  return (data.text || '').trim();
}

/** Pull the ingredient block out of a whole-panel OCR result. */
export function extractIngredientBlock(text) {
  const t = text.replace(/\r/g, '');
  const start = t.search(/ingredients?\b|zutaten\b|ingr[eé]dients?\b|ingredientes\b|içindekiler|المكونات/i);
  if (start === -1) return t.trim();
  const after = t.slice(start);
  const end = after.search(/\b(nutrition|n[äa]hrwert|valeurs? nutritionnelles|informaci[óo]n nutricional|best before|mindestens haltbar|store in|kühl|allergen|distributed|hergestellt)\b/i);
  return (end > 40 ? after.slice(0, end) : after).trim();
}
