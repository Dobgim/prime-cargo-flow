const fs = require('fs');
const path = require('path');

const dir = __dirname;
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));

files.forEach(file => {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');

  // Replace Nav links
  content = content.replace(/>Platform</g, '>Home<');
  content = content.replace(/>Network</g, '>About Us<');
  content = content.replace(/>Capabilities</g, '>Services<');
  content = content.replace(/>Connect</g, '>Contact Us<');
  content = content.replace(/>Track Asset</g, '>Track Package<');

  // Replace brand name
  content = content.replace(/AERIS/g, 'Prime Logistics Cargo');
  
  // Fix potential specific edge cases like the logo which had AERIS<span>.</span>
  content = content.replace(/Prime Logistics Cargo<span>\.<\/span>/g, 'Prime Logistics Cargo<span>.</span>');

  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Updated ${file}`);
});
