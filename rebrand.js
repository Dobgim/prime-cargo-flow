const fs = require('fs');
const glob = require('glob');

// We don't have glob package guaranteed, let's just manually list them
const files = ['index.html', 'about.html', 'services.html', 'contact.html', 'track.html', 'admin.html', 'tracking-db.js', 'styles.css', 'admin.css'];

files.forEach(f => {
    if(!fs.existsSync(f)) return;
    let content = fs.readFileSync(f, 'utf8');
    
    content = content.replace(/Prestige Cargo/g, 'Prime Cargo Flow');
    content = content.replace(/PRESTIGE Cargo/g, 'PRIME CARGO FLOW');
    content = content.replace(/prestigecargo.com/g, 'primecargoflow.com');
    content = content.replace(/<span class="brand-name">PRESTIGE<\/span>/g, '<span class="brand-name">PRIME CARGO<\/span>');
    content = content.replace(/<span class="brand-sub">CARGO<\/span>/g, '<span class="brand-sub">FLOW<\/span>');
    content = content.replace(/© 2025/g, '© 2018');
    content = content.replace(/© 2024/g, '© 2018');
    content = content.replace(/Prestige/g, 'Prime Cargo Flow');
    content = content.replace(/prestige_cargo/g, 'prime_cargo_flow');
    
    // Custom fix for admin sidebar brand
    content = content.replace(/<div class="sidebar-brand">PRESTIGE<span>CARGO<\/span><\/div>/g, '<div class="sidebar-brand">PRIME CARGO<span>FLOW<\/span><\/div>');

    // Livechat addition to all HTML files except admin
    if (f.endsWith('.html') && f !== 'admin.html') {
        const chatScript = \
<!--Start of Tawk.to Script-->
<script type="text/javascript">
var Tawk_API=Tawk_API||{}, Tawk_LoadStart=new Date();
(function(){
var s1=document.createElement("script"),s0=document.getElementsByTagName("script")[0];
s1.async=true;
s1.src='https://embed.tawk.to/65f6c8d48d261e1b5f6e8c89/1hp4lsabc';
s1.charset='UTF-8';
s1.setAttribute('crossorigin','*');
s0.parentNode.insertBefore(s1,s0);
})();</script>
<!--End of Tawk.to Script-->
</body>\;
        if(!content.includes('embed.tawk.to')) {
            content = content.replace('</body>', chatScript);
        }
    }

    fs.writeFileSync(f, content, 'utf8');
});

console.log('Rebranding complete');
