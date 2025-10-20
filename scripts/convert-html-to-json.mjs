import { readFile, writeFile } from 'fs/promises';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';
import { JSDOM } from 'jsdom';
import { parseQuestionsFromHtml } from '../src/utils/parseHtml.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function main() {
  const inputPath = resolve(__dirname, '../hola.html');
  const outputPath = resolve(__dirname, '../questions-from-html.json');

  const { window } = new JSDOM('<!doctype html><html><body></body></html>');
  global.DOMParser = window.DOMParser;

  const html = await readFile(inputPath, 'utf8');
  const questions = parseQuestionsFromHtml(html);

  // Keep only items compatible with the Quiz component and strip heavy fields
  const normalized = questions
    // Only MC questions the app can render (must have options array)
    .filter(q => q && typeof q.question === 'string' && Array.isArray(q.options))
    // Minimal shape expected by the app
    .map(q => ({
      question: String(q.question).trim(),
      options: q.options.map(o => ({
        text: String(o.text || '').trim(),
        correct: Boolean(o.correct)
      })),
      ...(q.multi && Number(q.multi) > 1 ? { multi: Number(q.multi) } : {}),
      ...(Array.isArray(q.images) && q.images.length > 0 ? {
        images: q.images.slice(0, 3).map(img => ({
          src: String(img.src || '').trim(),
          ...(img.alt ? { alt: String(img.alt).trim() } : {})
        }))
      } : {})
    }));

  await writeFile(outputPath, JSON.stringify(normalized, null, 2), 'utf8');
  console.log(`Converted ${normalized.length} questions to ${outputPath}`);
}

main().catch(err => {
  console.error('Conversion failed:', err);
  process.exit(1);
});
