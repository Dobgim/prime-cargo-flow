const fs = require('fs');
const path = require('path');

const workspaceDir = __dirname;
const htmlFiles = ['index.html', 'about.html', 'services.html', 'contact.html', 'track.html', 'admin.html'];

const emojiMap = {
    '📦': '<i data-lucide="package"></i>',
    '✈️': '<i data-lucide="plane"></i>',
    '🛡️': '<i data-lucide="shield-check"></i>',
    '⚡': '<i data-lucide="zap"></i>',
    '💰': '<i data-lucide="coins"></i>',
    '🌱': '<i data-lucide="leaf"></i>',
    '🌍': '<i data-lucide="globe"></i>',
    '🔒': '<i data-lucide="lock"></i>',
    '🌐': '<i data-lucide="globe"></i>',
    '📡': '<i data-lucide="radio"></i>',
    '🔐': '<i data-lucide="lock"></i>',
    '🚀': '<i data-lucide="rocket"></i>',
    '💬': '<i data-lucide="message-circle"></i>',
    '♻️': '<i data-lucide="recycle"></i>',
    '🚢': '<i data-lucide="ship"></i>',
    '🚛': '<i data-lucide="truck"></i>',
    '📋': '<i data-lucide="clipboard-check"></i>',
    '🏭': '<i data-lucide="factory"></i>',
    '🐾': '<i data-lucide="paw-print"></i>',
    '📅': '<i data-lucide="calendar"></i>',
    '📍': '<i data-lucide="map-pin"></i>',
    '📞': '<i data-lucide="phone"></i>',
    '✉️': '<i data-lucide="mail"></i>',
    '🕐': '<i data-lucide="clock"></i>',
    '📘': '<i data-lucide="facebook"></i>',
    '🐦': '<i data-lucide="twitter"></i>',
    '📷': '<i data-lucide="instagram"></i>',
    '💼': '<i data-lucide="linkedin"></i>',
    '📦': '<i data-lucide="package"></i>',
    '🛠️': '<i data-lucide="wrench"></i>',
    '👨‍💼': '<i data-lucide="user"></i>',
    '💡': '<i data-lucide="lightbulb"></i>',
    '📊': '<i data-lucide="bar-chart-2"></i>',
    '🎯': '<i data-lucide="target"></i>',
    '💎': '<i data-lucide="gem"></i>',
    '🤝': '<i data-lucide="handshake"></i>',
    '⭐': '<i data-lucide="star"></i>',
    '✅': '<i data-lucide="check-circle"></i>'
};

const lucideScript = `
<!-- Lucide Icons -->
<script src="https://unpkg.com/lucide@latest"></script>
<script>
  setTimeout(() => {
    lucide.createIcons();
  }, 100);
</script>
</body>`;

for (const file of htmlFiles) {
    const filepath = path.join(workspaceDir, file);
    if (!fs.existsSync(filepath)) continue;
    
    let content = fs.readFileSync(filepath, 'utf8');

    // Substitute emojis
    for (const [emoji, svg] of Object.entries(emojiMap)) {
        content = content.split(emoji).join(svg);
    }
    
    // Add exact regex replace for loose ★ in testimonials (index.html, about.html, etc.)
    content = content.replace(/★★★★★/g, '<i data-lucide="star" class="star" fill="currentColor"></i><i data-lucide="star" class="star" fill="currentColor"></i><i data-lucide="star" class="star" fill="currentColor"></i><i data-lucide="star" class="star" fill="currentColor"></i><i data-lucide="star" class="star" fill="currentColor"></i>');
    content = content.replace(/★★★★☆/g, '<i data-lucide="star" class="star" fill="currentColor"></i><i data-lucide="star" class="star" fill="currentColor"></i><i data-lucide="star" class="star" fill="currentColor"></i><i data-lucide="star" class="star" fill="currentColor"></i><i data-lucide="star" class="star" style="color:var(--gray-text)"></i>');
    

    // Inject lucide scripts
    if (!content.includes('unpkg.com/lucide@latest')) {
        content = content.replace('</body>', lucideScript);
    }
    
    fs.writeFileSync(filepath, content, 'utf8');
    console.log(`Replaced emojis in ${file}`);
}
