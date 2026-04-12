const fs = require('fs');
const path = require('path');

const workspaceDir = __dirname;

function rewriteCSS(filename) {
    const filepath = path.join(workspaceDir, filename);
    if (!fs.existsSync(filepath)) return;
    
    let content = fs.readFileSync(filepath, 'utf8');

    // Replace root variables
    const rootReplacements = {
        '--navy-deep:   #0a1628;': '--navy-deep:   #09090b;',
        '--navy-mid:    #132244;': '--navy-mid:    #18181b;',
        '--navy-royal:  #1a3a6e;': '--navy-royal:  #27272a;',
        '--gold:        #f5a623;': '--gold:        #00f0ff;',
        '--gold-light:  #ffc857;': '--gold-light:  #22d3ee;',
        '--gold-dark:   #d4881a;': '--gold-dark:   #0891b2;',
        '--white:       #ffffff;': '--white:       #ffffff;',
        '--off-white:   #f4f6fb;': '--off-white:   #121214;',
        '--gray-text:   #6b7a99;': '--gray-text:   #a1a1aa;',
        '--gray-light:  #e8edf5;': '--gray-light:  #27272a;',
        '--success:     #22c55e;': '--success:     #10b981;',
        '--shadow-sm:   0 2px 8px rgba(10,22,40,0.10);': '--shadow-sm:   0 2px 8px rgba(0,240,255,0.15);',
        '--shadow-md:   0 8px 32px rgba(10,22,40,0.15);': '--shadow-md:   0 8px 32px rgba(0,240,255,0.20);',
        '--shadow-lg:   0 20px 60px rgba(10,22,40,0.20);': '--shadow-lg:   0 20px 60px rgba(0,240,255,0.30);'
    };
    
    for (const [oldVal, newVal] of Object.entries(rootReplacements)) {
        content = content.split(oldVal).join(newVal);
    }

    // RGBA replaces
    content = content.split('rgba(245,166,35,').join('rgba(0,240,255,');
    content = content.split('rgba(10,22,40,').join('rgba(9,9,11,');
    content = content.split('rgba(26,58,110,').join('rgba(39,39,42,');

    // Specific Backgrounds
    content = content.split('background: linear-gradient(135deg, var(--navy-deep) 0%, var(--navy-mid) 50%, var(--navy-royal) 100%);').join('background: radial-gradient(circle at center, var(--navy-mid) 0%, var(--navy-deep) 100%);');
    content = content.split('background: linear-gradient(135deg, var(--navy-deep) 0%, var(--navy-mid) 60%, var(--navy-royal) 100%);').join('background: radial-gradient(circle at center, var(--navy-mid) 0%, var(--navy-deep) 100%);');

    // Add logo filter
    if (filename === 'styles.css') {
        const logoFilter = "\nimg[src=\"logo.png\"] { filter: brightness(0) invert(1) drop-shadow(0 0 5px rgba(0, 240, 255, 0.6)); }\n";
        if (!content.includes('img[src="logo.png"]')) {
            content += logoFilter;
            content += "\nbody { background-color: var(--navy-deep) !important; color: var(--gray-text); }\n";
            content += "\n.section-dark { background: transparent; }\n";
            content += "\n.section-title { color: var(--white); }\n";
            content += "\n.features-strip { border-top: 1px solid rgba(0,240,255,0.2); border-bottom: 1px solid rgba(0,240,255,0.2); }\n";
        }
    }

    // Glassmorphism overrides for regular cards
    const glassOverride = "\n  background: rgba(255,255,255,0.03) !important;\n  backdrop-filter: blur(12px) !important;\n  border: 1px solid rgba(0,240,255,0.2) !important;\n  color: var(--white) !important;\n";
    
    // Inject into rules
    const targets = ['.why-card {', '.service-card {', '.testimonial-card {', '.value-card {', '.team-card {', '.contact-info-item {', '.contact-form-wrap {', '.meta-item {', '.result-card {'];
    
    for (const t of targets) {
        content = content.split(t).join(t + glassOverride);
    }
        
    content = content.split('.why-card h3 {').join('.why-card h3 { color: var(--white); ');
    content = content.split('.team-name {').join('.team-name { color: var(--white); ');
    content = content.split('.value-card h3 {').join('.value-card h3 { color: var(--white); ');

    // Handle inline style hardcoded backgrounds inside HTML via CSS override if possible, or just ignore for now
    
    fs.writeFileSync(filepath, content, 'utf8');
}

rewriteCSS('styles.css');
rewriteCSS('admin.css');
console.log('CSS rewrite successful!');
