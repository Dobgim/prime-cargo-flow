const fs = require('fs');
const path = require('path');

const workspaceDir = __dirname;
const htmlPath = path.join(workspaceDir, 'index.html');
const cssPath = path.join(workspaceDir, 'styles.css');

if (fs.existsSync(htmlPath)) {
    let html = fs.readFileSync(htmlPath, 'utf8');
    
    // Check if carousel already added
    if (!html.includes('hero-bg-carousel')) {
        const carouselHtml = `
  <!-- Background Carousel -->
  <div class="hero-bg-carousel">
    <div class="bg-slide slide-1"></div>
    <div class="bg-slide slide-2"></div>
    <div class="bg-slide slide-3"></div>
  </div>
`;
        html = html.replace('<section class="hero">', '<section class="hero">\n' + carouselHtml);
        fs.writeFileSync(htmlPath, html, 'utf8');
        console.log('Added carousel to index.html');
    }
}

if (fs.existsSync(cssPath)) {
    let css = fs.readFileSync(cssPath, 'utf8');
    
    if (!css.includes('hero-bg-carousel')) {
        const carouselCss = `
/* ===================== HERO CAROUSEL ===================== */
.hero {
  background: transparent !important;
}

.hero-bg-carousel {
  position: absolute;
  inset: 0;
  z-index: 0;
  overflow: hidden;
}

.bg-slide {
  position: absolute;
  inset: 0;
  background-size: cover;
  background-position: center;
  opacity: 0;
  animation: slideBg 18s infinite linear;
}

/* Dark glass Overlay so UI remains visible */
.bg-slide::after {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at center, rgba(24,24,27,0.5) 0%, rgba(9,9,11,0.7) 100%);
}

.slide-1 {
  background-image: url('https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?auto=format&fit=crop&w=1920&q=80'); /* Package Delivery */
  animation-delay: 0s;
}

.slide-2 {
  background-image: url('https://images.unsplash.com/photo-1580674684081-77625282dc52?auto=format&fit=crop&w=1920&q=80'); /* Warehouse Logistics */
  animation-delay: 6s;
}

.slide-3 {
  background-image: url('https://images.unsplash.com/photo-1577749007689-1065ac1b07bc?auto=format&fit=crop&w=1920&q=80'); /* Global Cargo Tracking */
  animation-delay: 12s;
}

@keyframes slideBg {
  0% { opacity: 0; transform: scale(1); }
  5% { opacity: 1; }
  33% { opacity: 1; }
  38% { opacity: 0; transform: scale(1.05); }
  100% { opacity: 0; transform: scale(1); }
}

.hero > *:not(.hero-bg-carousel) {
  position: relative;
  z-index: 2;
}
`;
        fs.appendFileSync(cssPath, carouselCss, 'utf8');
        console.log('Appended carousel CSS to styles.css');
    }
}
