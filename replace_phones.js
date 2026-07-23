const fs = require('fs');
const path = require('path');

const files = [
  'index.html',
  'live_index.html',
  'about.html',
  'services.html',
  'contact.html',
  'track.html',
  'db-setup.html'
];

files.forEach(file => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Replace the specific patterns
    content = content.replace(/\+1 \(212\) 555-0199/g, '+1 4058735027');
    content = content.replace(/\+1 212-555-0199/g, '+1 4058735027');
    content = content.replace(/\+1 \(800\) 555-8899/g, '+1 4058735027');
    content = content.replace(/\+1 \(800\) 555-PRIME/g, '+1 4058735027');
    content = content.replace(/tel:\+12125550199/g, 'tel:+14058735027');

    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated ${file}`);
  }
});
