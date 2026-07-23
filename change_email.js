const fs = require('fs');
const path = require('path');

const dir = __dirname;
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));
const NEW_EMAIL = 'primelogisticscargo24@gmail.com';

files.forEach(file => {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  let changed = false;

  if (content.includes('fluffyminicowsfarm22@gmail.com')) {
    content = content.replace(/fluffyminicowsfarm22@gmail\.com/g, NEW_EMAIL);
    changed = true;
  }
  if (content.includes('info@primecargoflow.com')) {
    content = content.replace(/info@primecargoflow\.com/g, NEW_EMAIL);
    changed = true;
  }
  if (content.includes('support@primecargoflow.com')) {
    content = content.replace(/support@primecargoflow\.com/g, NEW_EMAIL);
    changed = true;
  }
  if (content.includes('admin@primecargoflow.com')) {
    // Keep admin@ for login purposes in db-setup maybe? 
    // Wait, let's leave admin@primecargoflow.com alone to not break auth.
  }

  if (changed) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated email in ${file}`);
  }
});
