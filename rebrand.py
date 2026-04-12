import os
import glob

# Files to update
files = glob.glob('*.html') + glob.glob('*.js')

replacements = [
    ('Prestige Cargo', 'Prime Cargo Flow'),
    ('PRESTIGE', 'PRIME CARGO'),
    ('CARGO</span>', 'FLOW</span>'),
    ('prestigecargo.com', 'primecargoflow.com'),
    ('© 2025', '© 2018'),
    ('© 2024', '© 2018'),
    ('Prestige', 'Prime Cargo Flow'),
    ('prestige_cargo', 'prime_cargo')
]

for f in files:
    with open(f, 'r', encoding='utf-8') as file:
        content = file.read()
    
    new_content = content
    # Order matters. Replace Prestige Cargo first.
    # Wait, if we replace Prestige Cargo, then Prestige, it's fine.
    new_content = new_content.replace('Prestige Cargo', 'Prime Cargo Flow')
    new_content = new_content.replace('PRESTIGE Cargo', 'PRIME CARGO FLOW')
    new_content = new_content.replace('prestigecargo.com', 'primecargoflow.com')
    new_content = new_content.replace('<span class="brand-name">PRESTIGE</span>', '<span class="brand-name">PRIME CARGO</span>')
    new_content = new_content.replace('<span class="brand-sub">CARGO</span>', '<span class="brand-sub">FLOW</span>')
    new_content = new_content.replace('© 2025', '© 2018')
    new_content = new_content.replace('© 2024', '© 2018')
    new_content = new_content.replace('Prestige', 'Prime Cargo Flow')
    new_content = new_content.replace('prestige_cargo', 'prime_cargo_flow')
    
    # Custom fix for the sidebar brand
    new_content = new_content.replace('PRIME CARGO FLOW<span class=\"brand-sub\">FLOW</span>', 'PRIME CARGO<span class=\"brand-sub\">FLOW</span>')
    
    # Livechat addition to all HTML files
    if f.endswith('.html') and 'admin.html' not in f:
        chat_script = '''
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
})();
</script>
<!--End of Tawk.to Script-->
</body>'''
        new_content = new_content.replace('</body>', chat_script)

    with open(f, 'w', encoding='utf-8') as file:
        file.write(new_content)

print('Rebranding complete')
