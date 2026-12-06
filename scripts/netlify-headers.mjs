// Writes dist/_headers with the Content-Security-Policy for this deploy.
// Production gets the strict policy. Deploy previews and branch deploys also
// allow app.netlify.com, so Netlify's preview toolbar can load there.
// Netlify sets CONTEXT during builds; a local build counts as production.
import { appendFileSync } from 'node:fs';

const context = process.env.CONTEXT || 'production';
const frames = ['https://*.paypal.com', ...(context === 'production' ? [] : ['https://app.netlify.com'])];
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://www.paypal.com https://*.paypal.com", // PayPal: shop checkout only
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https://*.paypal.com https://*.paypalobjects.com",
  "font-src 'self'",
  "connect-src 'self' https://*.paypal.com",
  `frame-src ${frames.join(' ')}`,
  "frame-ancestors 'none'",
].join('; ');

appendFileSync('dist/_headers', `/*\n  Content-Security-Policy: ${csp}\n`);
console.log(`_headers: CSP for ${context}${context === 'production' ? '' : ' (+ Netlify preview toolbar)'}`);
