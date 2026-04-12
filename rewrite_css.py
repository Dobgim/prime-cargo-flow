import re
import os

workspace_dir = r"c:\Users\Dobgima Joshua\Desktop\tracking 2"

def rewrite_css(filename):
    filepath = os.path.join(workspace_dir, filename)
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    # Replace root variables
    root_replacements = {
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
    }
    for old, new in root_replacements.items():
        content = content.replace(old, new)

    # RGBA replaces
    content = content.replace('rgba(245,166,35,', 'rgba(0,240,255,')
    content = content.replace('rgba(10,22,40,', 'rgba(9,9,11,')
    content = content.replace('rgba(26,58,110,', 'rgba(39,39,42,')

    # Specific Backgrounds
    content = content.replace(
        'background: linear-gradient(135deg, var(--navy-deep) 0%, var(--navy-mid) 50%, var(--navy-royal) 100%);',
        'background: radial-gradient(circle at center, var(--navy-mid) 0%, var(--navy-deep) 100%);'
    )
    content = content.replace(
        'background: linear-gradient(135deg, var(--navy-deep) 0%, var(--navy-mid) 60%, var(--navy-royal) 100%);',
        'background: radial-gradient(circle at center, var(--navy-mid) 0%, var(--navy-deep) 100%);'
    )

    # Add logo filter
    if filename == 'styles.css':
        logo_filter = "\nimg[src=\"logo.png\"] { filter: brightness(0) invert(1) drop-shadow(0 0 5px rgba(0, 240, 255, 0.6)); }\n"
        if "img[src=\"logo.png\"]" not in content:
            content += logo_filter
            content += "\nbody { background-color: var(--navy-deep); color: var(--off-white); }\n"
            content += "\n.section-dark { background: transparent; }\n"
            content += "\n.section-title { color: var(--white); }\n"
            content += "\n.features-strip { border-top: 1px solid rgba(0,240,255,0.2); border-bottom: 1px solid rgba(0,240,255,0.2); }\n"

    # Glassmorphism overrides for regular cards
    glass_override = "\n  background: rgba(255,255,255,0.03) !important;\n  backdrop-filter: blur(12px) !important;\n  border: 1px solid rgba(0,240,255,0.2) !important;\n  color: var(--white) !important;\n"
    
    # Inject into rules
    targets = ['.why-card {', '.service-card {', '.testimonial-card {', '.value-card {', '.team-card {', '.contact-info-item {', '.contact-form-wrap {', '.meta-item {', '.result-card {']
    for t in targets:
        content = content.replace(t, t + glass_override)
        
    content = content.replace('.why-card h3 {', '.why-card h3 { color: var(--white); ')
    content = content.replace('.team-name {', '.team-name { color: var(--white); ')
    content = content.replace('.value-card h3 {', '.value-card h3 { color: var(--white); ')

    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)

rewrite_css('styles.css')
rewrite_css('admin.css')
print("CSS rewrite successful!")
