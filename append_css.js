const fs = require('fs');
const path = require('path');

const cssPath = path.join(__dirname, 'styles.css');

const cssToAppend = `
/* ===================== SVG ICON UTILS ===================== */
i[data-lucide] {
  width: 1em;
  height: 1em;
  stroke: var(--gold);
  stroke-width: 2.2;
  stroke-linecap: round;
  stroke-linejoin: round;
  vertical-align: middle;
  transition: var(--transition);
}

.feature-item i[data-lucide],
.service-icon i[data-lucide],
.why-icon i[data-lucide],
.contact-icon i[data-lucide] {
  width: 1.2em;
  height: 1.2em;
}

.star {
  stroke: none !important;
  fill: var(--gold);
  width: 18px !important;
  height: 18px !important;
}

.feature-item i { stroke: var(--gold-light); }
.service-icon i { stroke: var(--white); font-size: 32px; filter: drop-shadow(0 0 10px rgba(0,240,255,0.4)); }
.why-icon i { stroke: var(--gold); font-size: 28px; }

`;

fs.appendFileSync(cssPath, cssToAppend, 'utf8');
console.log('Appended Lucide CSS.');
