import fs from 'fs';
import path from 'path';

export default function RootPage() {
  const filePath = path.join(process.cwd(), 'public', 'index.html');
  const rawHtml = fs.readFileSync(filePath, 'utf-8');

  // Strip outer document wrappers (<!DOCTYPE>, <html>, <head>, <body>) that cause SSR hydration mismatch when injected into <div>
  const cleanedHtml = rawHtml
    .replace(/<!DOCTYPE html>/gi, '')
    .replace(/<html\b[^>]*>/gi, '')
    .replace(/<\/html>/gi, '')
    .replace(/<head\b[^>]*>/gi, '')
    .replace(/<\/head>/gi, '')
    .replace(/<body\b[^>]*>/gi, '')
    .replace(/<\/body>/gi, '');

  return (
    <div 
      suppressHydrationWarning 
      dangerouslySetInnerHTML={{ __html: cleanedHtml }} 
    />
  );
}
