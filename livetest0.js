
// ===== Loader (guaranteed dismiss) =====
// Use DOMContentLoaded instead of 'load' to avoid waiting for heavy images/CDNs
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    document.getElementById('page-loader').classList.add('hidden');
  }, 1500);
});
// Safety net: force-hide loader after 4s no matter what
setTimeout(() => {
  const loader = document.getElementById('page-loader');
  if (loader && !loader.classList.contains('hidden')) {
    loader.classList.add('hidden');
  }
}, 4000);

// ===== Navbar scroll =====
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
  document.getElementById('backTop').classList.toggle('visible', window.scrollY > 400);
});

// ===== Hamburger =====
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  navLinks.classList.toggle('open');
});

// ===== Particles =====
const container = document.getElementById('particles');
for(let i = 0; i < 20; i++) {
  const p = document.createElement('div');
  p.className = 'particle';
  const size = Math.random() * 40 + 10;
  p.style.cssText = `
    width:${size}px; height:${size}px;
    left:${Math.random()*100}%;
    animation-duration:${Math.random()*15+10}s;
    animation-delay:${Math.random()*10}s;
    opacity:${Math.random()*0.4+0.05};
  `;
  container.appendChild(p);
}

// ===== Scroll animations =====
const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if(e.isIntersecting) { e.target.classList.add('visible'); }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.anim-fade-up').forEach(el => observer.observe(el));

// ===== Hero Live Tracking =====
async function heroTrack() {
  const input  = document.getElementById('heroTrackInput');
  const val    = input.value.trim().toUpperCase();

  const idle    = document.getElementById('heroIdle');
  const loader  = document.getElementById('heroLoading');
  const errBox  = document.getElementById('heroError');
  const result  = document.getElementById('heroResult');

  if (!val) {
    input.focus();
    input.style.borderColor = 'var(--gold)';
    input.style.boxShadow   = '0 0 0 3px rgba(0,240,255,0.25)';
    return;
  }

  input.style.borderColor = '';
  input.style.boxShadow   = '';

  // Show loader
  idle.style.display   = 'none';
  errBox.style.display = 'none';
  result.style.display = 'none';
  loader.style.display = 'block';

  await new Promise(r => setTimeout(r, 600)); // UI effect

  loader.style.display = 'none';

  // Query the DB
  let shipment;
  try {
    shipment = await (typeof getShipmentAsync === 'function' ? getShipmentAsync(val) : getShipment(val));
  } catch(err) {
    shipment = getShipment(val);
  }

    if (!shipment) {
      errBox.style.display  = 'flex';
      document.getElementById('heroErrorMsg').textContent =
        `No shipment found for "${val}". Please check the ID and try again.`;
      return;
    }

    // ---- Populate card ----
    result.style.display = 'block';

    // ID
    document.getElementById('hResId').textContent = shipment.id;

    // Status badge
    const badge = document.getElementById('hResStatus');
    badge.textContent = '● ' + shipment.status;
    const statusColors = {
      'DELIVERED':  { bg:'rgba(34,197,94,0.18)',  color:'#22c55e', border:'rgba(34,197,94,0.35)'  },
      'IN TRANSIT': { bg:'rgba(0,240,255,0.12)',  color:'var(--gold)', border:'rgba(0,240,255,0.3)' },
      'PENDING':    { bg:'rgba(251,191,36,0.15)', color:'#fbbf24',  border:'rgba(251,191,36,0.3)' },
      'ON HOLD':    { bg:'rgba(239,68,68,0.15)',  color:'#ef4444',  border:'rgba(239,68,68,0.3)'  },
    };
    const sc = statusColors[shipment.status] || statusColors['PENDING'];
    Object.assign(badge.style, { background: sc.bg, color: sc.color, borderColor: sc.border });

    // Origin → Destination
    document.getElementById('hResDest').innerHTML =
      `<strong>${shipment.origin}</strong> → <strong>${shipment.destination}</strong>`;

    // 4-step progress bar
    const STEPS = ['Picked Up', 'Processing', 'In Transit', 'Delivered'];
    const STATUS_STEP = { 'PENDING':0, 'IN TRANSIT':2, 'DELIVERED':3 };
    const activeStep = STATUS_STEP[shipment.status] ?? 1;

    let trackHtml = '';
    STEPS.forEach((label, i) => {
      const isDone   = i < activeStep;
      const isActive = i === activeStep;
      const dotClass = isDone ? 'done' : (isActive ? 'active' : '');
      trackHtml += `<div class="track-step"><div class="track-dot ${dotClass}"></div><span class="track-step-label${isActive?' active-label':''}">${label}</span></div>`;
      if (i < STEPS.length - 1) {
        trackHtml += `<div class="track-line ${isDone ? 'done' : ''}">${isActive ? '<div class="track-line-fill"></div>' : ''}</div>`;
      }
    });
    document.getElementById('hResTrack').innerHTML = trackHtml;

    // Latest event
    const latestEl = document.getElementById('hResLatest');
    if (shipment.events && shipment.events.length > 0) {
      document.getElementById('hResLatestText').textContent = shipment.events[0].loc + ' — ' + shipment.events[0].time;
      latestEl.style.display = 'flex';
    } else {
      latestEl.style.display = 'none';
    }

    // ETA
    document.getElementById('hResEta').textContent = shipment.eta || '—';

    // Full details link
    document.getElementById('hResLink').href = `track.html?id=${encodeURIComponent(shipment.id)}`;

    // Re-init Lucide icons inside the card
    if (typeof lucide !== 'undefined') lucide.createIcons();

  // Delay removed, async handled above
}

document.getElementById('heroTrackInput').addEventListener('keypress', e => {
  if (e.key === 'Enter') heroTrack();
});


// ===== Hero Background Carousel (Ken Burns + Crossfade) =====
(function() {
  const carousel = document.getElementById('heroCarousel');
  if (!carousel) return;
  const slides = carousel.querySelectorAll('.bg-slide');
  if (slides.length < 2) return;

  const SHOW_MS = 5500;  // how long each image stays fully visible
  const FADE_MS = 1400;  // crossfade duration
  const ZOOM_MS = SHOW_MS + FADE_MS; // Ken Burns zoom duration

  let current = 0;

  // Init all slides
  slides.forEach((s, i) => {
    s.style.position   = 'absolute';
    s.style.inset      = '0';
    s.style.overflow   = 'hidden';
    s.style.opacity    = i === 0 ? '1' : '0';
    s.style.zIndex     = i === 0 ? '1' : '0';
    s.style.transition = `opacity ${FADE_MS}ms ease-in-out`;
    // Image fills slide
    const img = s.querySelector('img');
    if (img) {
      img.style.cssText = `
        position:absolute; inset:0;
        width:100%; height:100%;
        object-fit:cover; object-position:center;
        display:block;
        transform: scale(1.03);
        transition: transform ${ZOOM_MS}ms ease-out;
      `;
    }
  });

  // Start zooming the first image immediately
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const firstImg = slides[0].querySelector('img');
    if (firstImg) { firstImg.style.transform = 'scale(1.15)'; }
  }));

  function advance() {
    const prev    = slides[current];
    current       = (current + 1) % slides.length;
    const next    = slides[current];
    const nextImg = next.querySelector('img');

    // Reset next image zoom BEFORE fading in
    if (nextImg) {
      nextImg.style.transition = 'none';
      nextImg.style.transform  = 'scale(1.03)';
    }

    // Bring next slide forward, previous behind
    next.style.zIndex = '2';
    prev.style.zIndex = '1';

    // Trigger fade + zoom on next frame
    requestAnimationFrame(() => requestAnimationFrame(() => {
      next.style.opacity = '1';
      next.style.transition = `opacity ${FADE_MS}ms ease-in-out`;
      if (nextImg) {
        nextImg.style.transition = `transform ${ZOOM_MS}ms ease-out`;
        nextImg.style.transform  = 'scale(1.15)';
      }
      // Fade out previous
      prev.style.opacity = '0';
      prev.style.transition = `opacity ${FADE_MS}ms ease-in-out`;
    }));
  }

  setInterval(advance, SHOW_MS + FADE_MS);
})();
