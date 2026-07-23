const fs = require('fs');
const path = require('path');

const dir = __dirname;
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));

files.forEach(file => {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');

  // Replace png with svg
  content = content.replace(/logo\.png/g, 'logo.svg');
  content = content.replace(/favicon\.png/g, 'favicon.svg');

  // Also make sure all pages have the favicon link in head
  if (!content.includes('favicon.svg') && content.includes('</head>')) {
      content = content.replace('</head>', '  <link rel="icon" href="favicon.svg">\n</head>');
  }

  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Updated assets in ${file}`);
});
