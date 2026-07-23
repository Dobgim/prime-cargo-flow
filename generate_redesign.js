const fs = require('fs');
const path = require('path');

const cssContent = `
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=DM+Sans:wght@400;500;700&display=swap');

:root {
  --bg-color: #0a0a0c;
  --bg-secondary: #121217;
  --accent-primary: #ff3b30;
  --accent-secondary: #ff9500;
  --text-primary: #ffffff;
  --text-secondary: #a1a1aa;
  --border-color: rgba(255, 255, 255, 0.08);
  --font-heading: 'Space Grotesk', sans-serif;
  --font-body: 'DM Sans', sans-serif;
}

* { margin: 0; padding: 0; box-sizing: border-box; }

body {
  font-family: var(--font-body);
  background-color: var(--bg-color);
  color: var(--text-primary);
  line-height: 1.6;
  overflow-x: hidden;
  perspective: 1000px;
}

h1, h2, h3, h4, h5, h6 { font-family: var(--font-heading); }

a { text-decoration: none; color: inherit; }

/* NAVBAR */
.navbar {
  position: fixed; top: 0; width: 100%; z-index: 1000;
  padding: 20px 40px; display: flex; justify-content: space-between;
  align-items: center; background: rgba(10, 10, 12, 0.8);
  backdrop-filter: blur(10px); border-bottom: 1px solid var(--border-color);
}
.nav-logo { font-family: var(--font-heading); font-size: 24px; font-weight: 700; color: var(--text-primary); }
.nav-logo span { color: var(--accent-primary); }
.nav-links { display: flex; gap: 30px; }
.nav-links a { font-size: 15px; font-weight: 500; transition: color 0.3s; }
.nav-links a:hover { color: var(--accent-primary); }
.nav-cta { background: var(--accent-primary); padding: 10px 20px; border-radius: 4px; font-weight: 700 !important; color: #fff !important; }

/* 3D HERO */
.hero {
  height: 100vh; display: flex; align-items: center; justify-content: space-between;
  padding: 0 80px; position: relative; overflow: hidden;
}
.hero-text { flex: 1; z-index: 2; }
.hero h1 { font-size: 4rem; line-height: 1.1; margin-bottom: 20px; font-weight: 700; }
.hero h1 span { background: linear-gradient(45deg, var(--accent-primary), var(--accent-secondary)); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
.hero p { font-size: 1.2rem; color: var(--text-secondary); margin-bottom: 40px; max-width: 500px; }

/* 3D IMAGE ANIMATION */
.hero-visual {
  flex: 1; height: 600px; display: flex; justify-content: center; align-items: center;
  perspective: 1200px; z-index: 2;
}
.scene-3d {
  width: 400px; height: 400px; position: relative;
  transform-style: preserve-3d;
  animation: rotate3d 20s infinite linear;
}
.cube-face {
  position: absolute; width: 100%; height: 100%;
  background-size: cover; background-position: center;
  border: 2px solid var(--accent-primary);
  box-shadow: 0 0 30px rgba(255, 59, 48, 0.3);
  opacity: 0.8;
}
.cube-face.front  { transform: translateZ(200px); background-image: url('hero_bg_1.png'); }
.cube-face.back   { transform: rotateY(180deg) translateZ(200px); background-image: url('hero_bg_2.png'); }
.cube-face.right  { transform: rotateY(90deg) translateZ(200px); background-image: url('hero_bg_3.png'); }
.cube-face.left   { transform: rotateY(-90deg) translateZ(200px); background-image: url('hero_bg_1.png'); }
.cube-face.top    { transform: rotateX(90deg) translateZ(200px); background-color: var(--bg-secondary); }
.cube-face.bottom { transform: rotateX(-90deg) translateZ(200px); background-color: var(--bg-secondary); }

@keyframes rotate3d {
  0% { transform: rotateX(-15deg) rotateY(0); }
  100% { transform: rotateX(-15deg) rotateY(360deg); }
}

/* CARDS WITH 3D HOVER */
.services-grid, .why-grid, .milestone-grid, .values-grid, .team-grid {
  display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 30px; padding: 100px 80px;
}
.service-card, .why-card, .milestone-card, .value-card, .team-card, .service-detail-card {
  background: var(--bg-secondary); padding: 40px; border-radius: 12px;
  border: 1px solid var(--border-color);
  transition: transform 0.5s cubic-bezier(0.23, 1, 0.32, 1), box-shadow 0.5s;
  transform-style: preserve-3d;
  position: relative;
}
.service-card:hover, .why-card:hover, .milestone-card:hover, .value-card:hover, .team-card:hover {
  transform: translateY(-10px) rotateX(5deg) rotateY(-5deg);
  box-shadow: 20px 20px 40px rgba(0,0,0,0.5), -10px -10px 30px rgba(255,59,48,0.1);
  border-color: rgba(255,59,48,0.3);
}
.service-card h3, .why-card h3, .value-card h3, .team-card .team-name { margin: 20px 0 10px; font-size: 1.5rem; transform: translateZ(30px); }
.service-card p, .why-card p, .value-card p, .team-card .team-role { color: var(--text-secondary); transform: translateZ(20px); }
.service-icon, .why-icon, .value-icon, .team-avatar { 
  font-size: 2rem; color: var(--accent-primary); margin-bottom: 20px;
  transform: translateZ(40px); display: inline-block;
}

/* TRACKING WIDGET */
.track-widget {
  background: rgba(255,255,255,0.03); border: 1px solid var(--border-color);
  padding: 30px; border-radius: 12px; backdrop-filter: blur(10px);
  max-width: 500px; margin-top: 30px;
  transform: translateZ(50px);
}
.track-widget input {
  width: 100%; padding: 15px; background: rgba(0,0,0,0.5); border: 1px solid var(--border-color);
  color: white; border-radius: 6px; margin-bottom: 15px; font-family: var(--font-body);
}
.track-widget button {
  width: 100%; padding: 15px; background: var(--accent-primary); border: none;
  color: white; font-weight: bold; border-radius: 6px; cursor: pointer; transition: 0.3s;
}
.track-widget button:hover { background: var(--accent-secondary); }

/* FOOTER */
footer {
  background: var(--bg-secondary); padding: 80px; border-top: 1px solid var(--border-color);
  display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 40px;
}
.footer-col h4 { margin-bottom: 20px; color: var(--accent-primary); }
.footer-col ul li { margin-bottom: 10px; color: var(--text-secondary); }

.page-header {
  padding: 150px 80px 80px; text-align: center; background: radial-gradient(circle at top, rgba(255,59,48,0.1), transparent 50%);
}
.page-header h1 { font-size: 3rem; margin-bottom: 20px; }

/* UTILS */
.btn-primary {
  display: inline-block; background: var(--accent-primary); color: white;
  padding: 12px 30px; border-radius: 6px; font-weight: bold; transition: 0.3s;
}
.btn-primary:hover { background: var(--accent-secondary); transform: scale(1.05); }

/* Remove old stuff */
#page-loader { display: none !important; }
.hero-bg-carousel { display: none; }
`;

const indexHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Nexus Logistics | Next-Gen Shipping</title>
  <link rel="stylesheet" href="styles.css">
  <script src="https://unpkg.com/lucide@latest"></script>
</head>
<body>
  <nav class="navbar">
    <a href="index.html" class="nav-logo">NEXUS<span>.</span></a>
    <div class="nav-links">
      <a href="index.html">Home</a>
      <a href="about.html">Company</a>
      <a href="services.html">Solutions</a>
      <a href="contact.html">Contact</a>
      <a href="track.html" class="nav-cta">Track Order</a>
    </div>
  </nav>

  <section class="hero">
    <div class="hero-text">
      <h1>Logistics for the <span>Future</span></h1>
      <p>Experience seamless, high-speed global shipping with our next-generation tracking and delivery network.</p>
      
      <div class="track-widget" style="transform: translateZ(0)">
        <h3 style="margin-bottom:15px; font-family:var(--font-heading)">Track Your Shipment</h3>
        <input type="text" id="heroTrackInput" placeholder="Enter tracking code...">
        <button onclick="window.location.href='track.html'">TRACK NOW</button>
      </div>
    </div>
    
    <div class="hero-visual">
      <div class="scene-3d">
        <div class="cube-face front"></div>
        <div class="cube-face back"></div>
        <div class="cube-face right"></div>
        <div class="cube-face left"></div>
        <div class="cube-face top"></div>
        <div class="cube-face bottom"></div>
      </div>
    </div>
  </section>

  <section class="services-grid" style="padding-top: 50px;">
    <div class="service-card">
      <div class="service-icon"><i data-lucide="zap"></i></div>
      <h3>Hyper-Fast Air</h3>
      <p>Next-day global delivery utilizing our advanced aerial network.</p>
    </div>
    <div class="service-card">
      <div class="service-icon"><i data-lucide="anchor"></i></div>
      <h3>Ocean Freight</h3>
      <p>Secure, large-scale maritime transport optimized by AI routing.</p>
    </div>
    <div class="service-card">
      <div class="service-icon"><i data-lucide="cpu"></i></div>
      <h3>Smart Tracking</h3>
      <p>Quantum-encrypted, real-time IoT tracking for every single parcel.</p>
    </div>
  </section>

  <footer>
    <div class="footer-col">
      <h4>NEXUS.</h4>
      <p style="color:var(--text-secondary)">Pioneering the future of global logistics.</p>
    </div>
    <div class="footer-col">
      <h4>Links</h4>
      <ul><li><a href="about.html">About</a></li><li><a href="services.html">Services</a></li><li><a href="track.html">Tracking</a></li></ul>
    </div>
    <div class="footer-col">
      <h4>Contact</h4>
      <ul><li>info@nexuslogistics.io</li><li>+1 (555) 0199</li></ul>
    </div>
  </footer>

  <script>lucide.createIcons();</script>
</body>
</html>`;

const aboutHtml = indexHtml.replace('<title>Nexus Logistics | Next-Gen Shipping</title>', '<title>Company | Nexus Logistics</title>')
  .replace(/<section class="hero">[\\s\\S]*<\\/section>\\s*<section class="services-grid"[\\s\\S]*<\\/section>/, \`
  <div class="page-header">
    <h1>About <span>Nexus</span></h1>
    <p>Redefining how the world moves cargo.</p>
  </div>
  <section class="why-grid">
    <div class="why-card">
      <div class="why-icon"><i data-lucide="globe"></i></div>
      <h3>Global Reach</h3>
      <p>Operating in over 200 high-tech nodes worldwide.</p>
    </div>
    <div class="why-card">
      <div class="why-icon"><i data-lucide="shield"></i></div>
      <h3>Impenetrable Security</h3>
      <p>Military-grade encryption for all client data and tracking.</p>
    </div>
    <div class="why-card">
      <div class="why-icon"><i data-lucide="rocket"></i></div>
      <h3>Innovation First</h3>
      <p>Constantly pushing the boundaries of supply chain tech.</p>
    </div>
  </section>
\`);

const servicesHtml = indexHtml.replace('<title>Nexus Logistics | Next-Gen Shipping</title>', '<title>Solutions | Nexus Logistics</title>')
  .replace(/<section class="hero">[\\s\\S]*<\\/section>\\s*<section class="services-grid"[\\s\\S]*<\\/section>/, \`
  <div class="page-header">
    <h1>Our <span>Solutions</span></h1>
    <p>Advanced logistics services for the modern enterprise.</p>
  </div>
  <section class="services-grid">
    <div class="service-card"><div class="service-icon"><i data-lucide="plane"></i></div><h3>Aero-Transport</h3><p>High-altitude rapid delivery.</p></div>
    <div class="service-card"><div class="service-icon"><i data-lucide="ship"></i></div><h3>Maritime Network</h3><p>Automated port-to-port shipping.</p></div>
    <div class="service-card"><div class="service-icon"><i data-lucide="truck"></i></div><h3>Ground Fleet</h3><p>Autonomous trucking routes.</p></div>
    <div class="service-card"><div class="service-icon"><i data-lucide="box"></i></div><h3>Quantum Warehousing</h3><p>AI-driven inventory management.</p></div>
    <div class="service-card"><div class="service-icon"><i data-lucide="file-check"></i></div><h3>Digital Customs</h3><p>Seamless automated clearance.</p></div>
  </section>
\`);

const trackHtml = indexHtml.replace('<title>Nexus Logistics | Next-Gen Shipping</title>', '<title>Track Order | Nexus Logistics</title>')
  .replace(/<section class="hero">[\\s\\S]*<\\/section>\\s*<section class="services-grid"[\\s\\S]*<\\/section>/, \`
  <div class="page-header" style="height: 100vh; display:flex; flex-direction:column; justify-content:center; align-items:center;">
    <h1 style="margin-bottom: 20px;">Track <span>Shipment</span></h1>
    <div class="track-widget" style="width: 100%; transform: none;">
      <input type="text" id="trackInput" placeholder="Enter tracking code (e.g. NX-9921)">
      <button onclick="alert('Tracking system initializing...')">LOCATE CARGO</button>
    </div>
  </div>
\`);

const contactHtml = indexHtml.replace('<title>Nexus Logistics | Next-Gen Shipping</title>', '<title>Contact | Nexus Logistics</title>')
  .replace(/<section class="hero">[\\s\\S]*<\\/section>\\s*<section class="services-grid"[\\s\\S]*<\\/section>/, \`
  <div class="page-header">
    <h1>Communicate with <span>Nexus</span></h1>
    <p>Establish a secure link with our support team.</p>
  </div>
  <section class="services-grid">
    <div class="service-card" style="grid-column: 1 / -1; max-width: 600px; margin: 0 auto; width: 100%;">
      <form onsubmit="event.preventDefault(); alert('Message encrypted and sent.');">
        <input type="text" placeholder="Designation (Name)" style="width:100%; padding:15px; margin-bottom:15px; background:rgba(0,0,0,0.5); border:1px solid var(--border-color); color:white; border-radius:6px;">
        <input type="email" placeholder="Comms Channel (Email)" style="width:100%; padding:15px; margin-bottom:15px; background:rgba(0,0,0,0.5); border:1px solid var(--border-color); color:white; border-radius:6px;">
        <textarea placeholder="Transmission details..." rows="5" style="width:100%; padding:15px; margin-bottom:15px; background:rgba(0,0,0,0.5); border:1px solid var(--border-color); color:white; border-radius:6px;"></textarea>
        <button type="submit" class="btn-primary" style="width:100%; border:none; padding:15px;">TRANSMIT</button>
      </form>
    </div>
  </section>
\`);

fs.writeFileSync(path.join(__dirname, 'styles.css'), cssContent);
fs.writeFileSync(path.join(__dirname, 'index.html'), indexHtml);
fs.writeFileSync(path.join(__dirname, 'about.html'), aboutHtml);
fs.writeFileSync(path.join(__dirname, 'services.html'), servicesHtml);
fs.writeFileSync(path.join(__dirname, 'track.html'), trackHtml);
fs.writeFileSync(path.join(__dirname, 'contact.html'), contactHtml);

console.log('Redesign completed successfully.');
