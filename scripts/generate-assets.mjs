/**
 * Generates all app icons and splash screen images for Bank Xizmatlari.
 * Run with: node scripts/generate-assets.mjs
 *
 * Outputs:
 *   assets/images/icon.png                      1024x1024  app icon
 *   assets/images/splash-icon.png                200x200   splash centre logo
 *   assets/images/android-icon-foreground.png   1024x1024  adaptive icon foreground
 *   assets/images/android-icon-background.png   1024x1024  adaptive icon background
 *   assets/images/android-icon-monochrome.png   1024x1024  monochrome icon
 *   assets/images/favicon.png                    48x48     web favicon
 */

import { Resvg } from '@resvg/resvg-js';
import { writeFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, '..', 'assets', 'images');

function render(svg, outPath, size) {
  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: size },
  });
  const png = resvg.render().asPng();
  writeFileSync(outPath, png);
  console.log(`✓ ${outPath.replace(join(__dirname, '..'), '')}  (${size}x${size})`);
}

// ─── Design tokens ───────────────────────────────────────────────
const BRAND   = '#0056D2';
const LIGHT   = '#3A7EE6';
const WHITE   = '#FFFFFF';
const BG      = '#F4F7FC';

// ─── 1. App icon (1024×1024) ─────────────────────────────────────
// Royal blue rounded-square background, white bank building icon
const iconSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0066FF"/>
      <stop offset="100%" stop-color="${BRAND}"/>
    </linearGradient>
    <linearGradient id="shine" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="rgba(255,255,255,0.18)"/>
      <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
    </linearGradient>
  </defs>

  <!-- Background -->
  <rect width="1024" height="1024" rx="230" fill="url(#bg)"/>
  <rect width="1024" height="1024" rx="230" fill="url(#shine)"/>

  <!-- Decorative circles -->
  <circle cx="900" cy="130" r="220" fill="rgba(255,255,255,0.06)"/>
  <circle cx="120" cy="900" r="180" fill="rgba(255,255,255,0.05)"/>

  <!-- Bank icon — columns + pediment + base -->
  <!-- Pediment (triangle top) -->
  <polygon points="512,210 760,340 264,340" fill="${WHITE}" opacity="0.95"/>
  <!-- Frieze bar -->
  <rect x="264" y="340" width="496" height="44" rx="4" fill="${WHITE}" opacity="0.95"/>
  <!-- Columns (5) -->
  <rect x="296" y="384" width="52" height="260" rx="10" fill="${WHITE}" opacity="0.9"/>
  <rect x="398" y="384" width="52" height="260" rx="10" fill="${WHITE}" opacity="0.9"/>
  <rect x="486" y="384" width="52" height="260" rx="10" fill="${WHITE}" opacity="0.9"/>
  <rect x="574" y="384" width="52" height="260" rx="10" fill="${WHITE}" opacity="0.9"/>
  <rect x="676" y="384" width="52" height="260" rx="10" fill="${WHITE}" opacity="0.9"/>
  <!-- Stylobate (step base) -->
  <rect x="240" y="644" width="544" height="44" rx="8" fill="${WHITE}" opacity="0.95"/>
  <rect x="210" y="688" width="604" height="40" rx="8" fill="${WHITE}" opacity="0.95"/>

  <!-- Bottom wordmark area -->
  <rect x="312" y="770" width="400" height="6" rx="3" fill="rgba(255,255,255,0.35)"/>
</svg>`;

render(iconSvg, join(OUT, 'icon.png'), 1024);

// ─── 2. Splash centre logo (200×200) ─────────────────────────────
// Just the bank building, white on transparent, used centred on the
// coloured splash background
const splashSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
  <!-- Rounded square badge -->
  <rect width="200" height="200" rx="44" fill="${BRAND}"/>

  <!-- Bank icon scaled to 200×200 -->
  <polygon points="100,38 148,64 52,64" fill="${WHITE}" opacity="0.95"/>
  <rect x="52" y="64" width="96" height="9" rx="2" fill="${WHITE}" opacity="0.95"/>
  <rect x="56" y="73" width="10" height="52" rx="3" fill="${WHITE}" opacity="0.9"/>
  <rect x="76" y="73" width="10" height="52" rx="3" fill="${WHITE}" opacity="0.9"/>
  <rect x="95" y="73" width="10" height="52" rx="3" fill="${WHITE}" opacity="0.9"/>
  <rect x="114" y="73" width="10" height="52" rx="3" fill="${WHITE}" opacity="0.9"/>
  <rect x="134" y="73" width="10" height="52" rx="3" fill="${WHITE}" opacity="0.9"/>
  <rect x="46" y="125" width="108" height="9" rx="3" fill="${WHITE}" opacity="0.95"/>
  <rect x="40" y="134" width="120" height="8" rx="3" fill="${WHITE}" opacity="0.95"/>
</svg>`;

render(splashSvg, join(OUT, 'splash-icon.png'), 200);

// ─── 3. Android adaptive icon — foreground (1024×1024) ───────────
// The bank building centred in the safe zone (66% = 680px circle)
const androidFgSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <!-- transparent background — colour comes from background layer -->

  <!-- Bank icon centred, slightly smaller than safe zone -->
  <polygon points="512,230 736,350 288,350" fill="${WHITE}" opacity="0.97"/>
  <rect x="288" y="350" width="448" height="40" rx="4" fill="${WHITE}" opacity="0.97"/>
  <rect x="308" y="390" width="48" height="240" rx="8" fill="${WHITE}" opacity="0.93"/>
  <rect x="402" y="390" width="48" height="240" rx="8" fill="${WHITE}" opacity="0.93"/>
  <rect x="488" y="390" width="48" height="240" rx="8" fill="${WHITE}" opacity="0.93"/>
  <rect x="574" y="390" width="48" height="240" rx="8" fill="${WHITE}" opacity="0.93"/>
  <rect x="668" y="390" width="48" height="240" rx="8" fill="${WHITE}" opacity="0.93"/>
  <rect x="264" y="630" width="496" height="40" rx="6" fill="${WHITE}" opacity="0.97"/>
  <rect x="236" y="670" width="552" height="38" rx="6" fill="${WHITE}" opacity="0.97"/>
</svg>`;

render(androidFgSvg, join(OUT, 'android-icon-foreground.png'), 1024);

// ─── 4. Android adaptive icon — background (1024×1024) ───────────
const androidBgSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0066FF"/>
      <stop offset="100%" stop-color="${BRAND}"/>
    </linearGradient>
  </defs>
  <rect width="1024" height="1024" fill="url(#g)"/>
  <circle cx="900" cy="130" r="260" fill="rgba(255,255,255,0.06)"/>
  <circle cx="100" cy="920" r="200" fill="rgba(255,255,255,0.05)"/>
</svg>`;

render(androidBgSvg, join(OUT, 'android-icon-background.png'), 1024);

// ─── 5. Android monochrome (1024×1024) ───────────────────────────
// Pure white on black — used for notification icons / themed icons
const monoSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <rect width="1024" height="1024" fill="black"/>
  <polygon points="512,230 736,350 288,350" fill="white"/>
  <rect x="288" y="350" width="448" height="40" rx="4" fill="white"/>
  <rect x="308" y="390" width="48" height="240" rx="8" fill="white"/>
  <rect x="402" y="390" width="48" height="240" rx="8" fill="white"/>
  <rect x="488" y="390" width="48" height="240" rx="8" fill="white"/>
  <rect x="574" y="390" width="48" height="240" rx="8" fill="white"/>
  <rect x="668" y="390" width="48" height="240" rx="8" fill="white"/>
  <rect x="264" y="630" width="496" height="40" rx="6" fill="white"/>
  <rect x="236" y="670" width="552" height="38" rx="6" fill="white"/>
</svg>`;

render(monoSvg, join(OUT, 'android-icon-monochrome.png'), 1024);

// ─── 6. Favicon (48×48) ──────────────────────────────────────────
const faviconSvg = `
<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48">
  <rect width="48" height="48" rx="10" fill="${BRAND}"/>
  <polygon points="24,8 36,15 12,15" fill="white"/>
  <rect x="12" y="15" width="24" height="4" rx="1" fill="white"/>
  <rect x="13" y="19" width="4" height="12" rx="1" fill="white"/>
  <rect x="20" y="19" width="4" height="12" rx="1" fill="white"/>
  <rect x="24" y="19" width="4" height="12" rx="1" fill="white"/>
  <rect x="31" y="19" width="4" height="12" rx="1" fill="white"/>
  <rect x="10" y="31" width="28" height="4" rx="1" fill="white"/>
  <rect x="8"  y="35" width="32" height="4" rx="1" fill="white"/>
</svg>`;

render(faviconSvg, join(OUT, 'favicon.png'), 48);

console.log('\nAll assets generated successfully!');
