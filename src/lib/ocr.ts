import { createWorker } from 'tesseract.js';

/**
 * Recognize text from an image Blob using Tesseract.js.
 * The worker is instantiated, loaded, and terminated for each call to keep the
 * function simple and stateless. For production use you may want to reuse the
 * worker across calls for performance.
 */
export const recognizeImage = async (blob: Blob): Promise<string> => {
  const worker = await createWorker({
    logger: m => console.debug('tesseract', m),
  });
  await worker.load();
  await worker.loadLanguage('eng');
  await worker.initialize('eng');
  const {
    data: { text },
  } = await worker.recognize(blob);
  await worker.terminate();
  return text;
};

/**
 * Very lightweight parser that attempts to extract a product name and SKU from the
 * raw OCR text. It uses simple heuristics – the first non‑empty line is treated as
 * the product name, and a SKU is looked for using common patterns such as "SKU:"
 * or a sequence of at least 4 alphanumeric characters.
 */
export const parseResult = (ocrText: string): { name: string; sku: string } => {
  const lines = ocrText
    .split('\n')
    .map(l => l.trim())
    .filter(l => l.length > 0);
  const name = lines[0] ?? '';
  let sku = '';

  // Look for explicit "SKU" label.
  const explicitMatch = ocrText.match(/SKU[:\s]*([A-Za-z0-9-]+)/i);
  if (explicitMatch) {
    sku = explicitMatch[1];
  } else {
    // Fallback: any block of 4+ alphanumeric characters that looks like a code.
    const fallbackMatch = ocrText.match(/([A-Za-z0-9]{4,})/);
    if (fallbackMatch) {
      sku = fallbackMatch[1];
    }
  }
  return { name, sku };
};
