const fs = require('fs');
const path = require('path');

const files = ['index.html', 'about.html', 'services.html', 'contact.html', 'track.html'];

files.forEach(file => {
    const filePath = path.join(__dirname, file);
    if (fs.existsSync(filePath)) {
        let content = fs.readFileSync(filePath, 'utf8');
        
        // Add CSS to head if not present
        if (!content.includes('chat-widget.css')) {
            content = content.replace('</head>', '  <link rel="stylesheet" href="chat-widget.css">\n</head>');
        }
        
        // Add emailjs and chat-widget js to body end if not present
        if (!content.includes('chat-widget.js')) {
            const scriptsToAdd = `
  <script src="https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js"></script>
  <script src="email-notifications.js"></script>
  <script src="chat-widget.js"></script>
</body>`;
            content = content.replace('</body>', scriptsToAdd);
        }
        
        fs.writeFileSync(filePath, content);
        console.log(`Updated ${file}`);
    }
});
