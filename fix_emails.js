const fs = require('fs');
const path = require('path');

const dir = __dirname;
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));

files.forEach(file => {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');

  // Fix email addresses
  content = content.replace(/secure@Prime Logistics Cargo\.network/g, 'secure@primecargoflow.com');
  content = content.replace(/\+1 \(800\) 555-Prime Logistics Cargo/g, '+1 (800) 555-PRIME');

  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Updated emails in ${file}`);
});
