// Genera public/og.png (1200x630) desde un SVG. Uso: npm run og
import sharp from 'sharp';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#000000"/>
  <rect x="60" y="60" width="1080" height="510" rx="24" fill="#181818" stroke="#313131" stroke-width="2"/>
  <circle cx="108" cy="108" r="8" fill="#7cffb2"/>
  <text x="130" y="116" font-family="Helvetica Neue, Arial, sans-serif" font-size="24" fill="#9b9b9b">nahuel.dev</text>
  <text x="100" y="330" font-family="Helvetica Neue, Arial, sans-serif" font-size="112" font-weight="700" fill="#ffffff">Nahuel Roldan</text>
  <text x="100" y="410" font-family="Helvetica Neue, Arial, sans-serif" font-size="40" fill="#9b9b9b">Consultoría IT · Web, API y Fullstack</text>
</svg>`;

await sharp(Buffer.from(svg)).png().toFile('public/og.png');
console.log('public/og.png generado');
