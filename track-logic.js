// track-logic.js — All tracking page logic
let map, directionsService, directionsRenderer, truckMarker, animationInterval, currentShipment = null;
var savedStep = 0; // Persists position for pause/resume
var currentRoutePath = null; // Store the route for reuse

const STEPS = [
  { id:'PENDING', label:'Created', icon:'file-text' },
  { id:'PICKED UP', label:'Picked Up', icon:'box' },
  { id:'IN TRANSIT', label:'In Transit', icon:'truck' },
  { id:'OUT FOR DELIVERY', label:'Out for Delivery', icon:'map' },
  { id:'DELIVERED', label:'Delivered', icon:'check-circle' }
];

function getStepIndex(status) {
  const s = status.toUpperCase();
  if (s === 'PENDING' || s === 'ON HOLD') return 0;
  if (s === 'PICKED UP') return 1;
  if (s === 'IN TRANSIT') return 2;
  if (s === 'OUT FOR DELIVERY') return 3;
  if (s === 'DELIVERED') return 4;
  return 0;
}

// Cargo bus SVG as a data URI so it always loads
var CARGO_BUS_SVG = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="4" y="16" width="50" height="28" rx="4" fill="%23007bff"/><rect x="54" y="22" width="6" height="16" rx="2" fill="%230056b3"/><rect x="8" y="20" width="12" height="10" rx="2" fill="%2390cdf4"/><rect x="24" y="20" width="12" height="10" rx="2" fill="%2390cdf4"/><rect x="40" y="20" width="10" height="10" rx="2" fill="%2390cdf4"/><circle cx="16" cy="46" r="5" fill="%23333"/><circle cx="16" cy="46" r="2.5" fill="%23999"/><circle cx="44" cy="46" r="5" fill="%23333"/><circle cx="44" cy="46" r="2.5" fill="%23999"/><rect x="4" y="38" width="50" height="4" fill="%230056b3"/><text x="14" y="38" font-size="7" fill="white" font-family="Arial" font-weight="bold">PRIME</text></svg>');

function loadGoogleMaps() {
  if (typeof google === 'object' && typeof google.maps === 'object') return;
  var s = document.createElement('script');
  s.src = 'https://maps.googleapis.com/maps/api/js?key=AIzaSyBpxYpVUtQlXjQgBCJNDvLkADlgTQ9IbLs&libraries=geometry&callback=onMapsReady';
  s.async = true; s.defer = true;
  document.head.appendChild(s);
}

window.onMapsReady = function() {
  directionsService = new google.maps.DirectionsService();
  directionsRenderer = new google.maps.DirectionsRenderer({
    suppressMarkers: true,
    polylineOptions: { strokeColor: '#2563eb', strokeWeight: 4, strokeOpacity: 0.8 }
  });
  map = new google.maps.Map(document.getElementById('liveMapContainer'), {
    zoom: 4, center: { lat: 20, lng: 0 }, mapTypeId: 'terrain'
  });
  directionsRenderer.setMap(map);
  if (currentShipment) renderMapRoute(currentShipment);
};

async function searchShipment() {
  var input = document.getElementById('trackInput').value.trim();
  var errorEl = document.getElementById('trackError');
  var btn = document.getElementById('scanBtn');
  var resultsEl = document.getElementById('trackingResults');
  if (!input) return;

  errorEl.style.display = 'none';
  btn.innerText = 'TRACKING...'; btn.disabled = true;
  if (animationInterval) clearInterval(animationInterval);

  try {
    var shipment = null;
    if (typeof getShipmentAsync === 'function') {
      try { shipment = await getShipmentAsync(input); } catch(e) { console.warn(e); }
    }
    if (!shipment && typeof getShipment === 'function') {
      shipment = getShipment(input);
    }

    if (!shipment) {
      errorEl.style.display = 'block';
      resultsEl.style.display = 'none';
    } else {
      currentShipment = shipment;
      resultsEl.style.display = 'block';
      populateInvoice(shipment);
      if (typeof google === 'object' && typeof google.maps === 'object') {
        renderMapRoute(shipment);
      } else {
        loadGoogleMaps();
      }
      resultsEl.scrollIntoView({ behavior: 'smooth' });
    }
  } catch (err) {
    console.error(err);
    errorEl.style.display = 'block';
    errorEl.innerText = 'Error fetching tracking data.';
  } finally {
    btn.innerText = 'TRACK PACKAGE'; btn.disabled = false;
  }
}

function populateInvoice(s) {
  var el = function(id) { return document.getElementById(id); };
  el('resTrackingId').innerText = s.id || '---';
  el('resServiceHeader').innerText = s.service || 'Standard Logistics';

  var status = (s.status || 'PENDING').toUpperCase();
  var alertBox = el('statusAlertBox');
  var alertMain = el('resStatusMain');
  var alertSub = el('resStatusSub');
  var alertIcon = el('statusAlertIcon');

  var configs = {
    'ON HOLD':          { bg:'rgba(220,38,38,0.1)', border:'#dc2626', color:'#ef4444', icon:'pause-circle', text:'On Hold', sub:'Shipment is on hold. Contact support.' },
    'DELIVERED':        { bg:'rgba(16,185,129,0.1)', border:'#10b981', color:'#10b981', icon:'check-circle', text:'Delivered', sub:'Shipment has been successfully delivered.' },
    'IN TRANSIT':       { bg:'rgba(245,158,11,0.1)', border:'#f59e0b', color:'#f59e0b', icon:'truck', text:'In Transit', sub:'Shipment is moving towards its destination.' },
    'OUT FOR DELIVERY': { bg:'rgba(139,92,246,0.1)', border:'#8b5cf6', color:'#8b5cf6', icon:'map-pin', text:'Out for Delivery', sub:'Shipment is out for final delivery.' },
    'PICKED UP':        { bg:'rgba(6,182,212,0.1)', border:'#06b6d4', color:'#06b6d4', icon:'box', text:'Picked Up', sub:'Shipment has been picked up from sender.' }
  };
  var cfg = configs[status] || { bg:'rgba(59,130,246,0.1)', border:'#3b82f6', color:'#3b82f6', icon:'info', text:s.status, sub:'Shipment is being processed.' };
  alertBox.style.background = cfg.bg; alertBox.style.borderColor = cfg.border;
  alertMain.style.color = cfg.color; alertMain.innerText = cfg.text; alertSub.innerText = cfg.sub;
  alertIcon.innerHTML = '<i data-lucide="'+cfg.icon+'" style="width:32px;height:32px;color:'+cfg.color+'"></i>';

  // Stepper
  var idx = getStepIndex(status);
  el('stepperActiveLine').style.width = (idx / (STEPS.length-1)) * 100 + '%';
  var stepHTML = '';
  STEPS.forEach(function(step, i) {
    var cls = i < idx ? 'completed' : (i === idx ? 'active' : '');
    var ic = i < idx ? 'check' : step.icon;
    stepHTML += '<div class="step '+cls+'"><div class="step-icon"><i data-lucide="'+ic+'" style="width:16px;height:16px"></i></div><div class="step-label">'+step.label+'</div></div>';
  });
  el('stepperContainer').innerHTML = stepHTML;

  el('resShipperName').innerText = s.shipperName || '---';
  el('resShipperEmail').innerText = s.shipperEmail || '---';
  el('resShipperPhone').innerText = s.shipperPhone || '---';
  el('resOrigin').innerText = s.origin || '---';
  el('resReceiverName').innerText = s.receiverName || '---';
  el('resReceiverEmail').innerText = s.receiverEmail || '---';
  el('resReceiverPhone').innerText = s.receiverPhone || '---';
  el('resDest').innerText = s.destination || '---';

  el('resDesc').innerText = s.description || 'General Cargo';
  el('resWeightTbl').innerText = s.weight || '---';
  el('resShipDateTbl').innerText = s.shipDate || '---';
  el('resEtaTbl').innerText = s.eta || '---';
  el('resServiceTbl').innerText = s.service || '---';
  el('resPieceTypeTbl').innerText = s.pieceType || '---';

  var tl = el('resEventsList'); tl.innerHTML = '';
  if (s.events && s.events.length > 0) {
    s.events.forEach(function(ev) {
      tl.innerHTML += '<div class="timeline-item"><div class="timeline-time">'+(ev.time||'')+'</div><div class="timeline-title">'+(ev.title||'')+'</div><div class="timeline-loc"><i data-lucide="map-pin" style="width:14px;height:14px"></i> '+(ev.loc||'')+'</div></div>';
    });
  } else {
    tl.innerHTML = '<p style="color:#6b7280;">No tracking history available yet.</p>';
  }

  el('resMapRouteText').innerHTML = (s.origin||'Origin') + ' → ' + (s.destination||'Destination');
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

function renderMapRoute(shipment) {
  if (!shipment.origin || !shipment.destination) return;
  directionsService.route({
    origin: shipment.origin, destination: shipment.destination, travelMode: 'DRIVING'
  }, function(result, status) {
    if (status === 'OK') {
      directionsRenderer.setDirections(result);
      var path = result.routes[0].overview_path;
      var startLoc = result.routes[0].legs[0].start_location;
      var endLoc = result.routes[0].legs[0].end_location;
      placeMarkersAndAnimate(path, startLoc, endLoc, shipment);
    } else {
      var geocoder = new google.maps.Geocoder();
      geocoder.geocode({ address: shipment.origin }, function(r1, s1) {
        if (s1 !== 'OK') return;
        var startLoc = r1[0].geometry.location;
        geocoder.geocode({ address: shipment.destination }, function(r2, s2) {
          if (s2 !== 'OK') return;
          var endLoc = r2[0].geometry.location;
          new google.maps.Polyline({ path:[startLoc,endLoc], geodesic:true, strokeColor:'#2563eb', strokeOpacity:0.8, strokeWeight:4 }).setMap(map);
          var bounds = new google.maps.LatLngBounds(); bounds.extend(startLoc); bounds.extend(endLoc); map.fitBounds(bounds);
          var pts = [];
          for(var i=0;i<=80;i++) pts.push(google.maps.geometry.spherical.interpolate(startLoc, endLoc, i/80));
          placeMarkersAndAnimate(pts, startLoc, endLoc, shipment);
        });
      });
    }
  });
}

function placeMarkersAndAnimate(routePath, startLoc, endLoc, shipment) {
  currentRoutePath = routePath;

  new google.maps.Marker({ position:startLoc, map:map, title:shipment.origin, icon:'https://maps.google.com/mapfiles/ms/icons/green-dot.png' });
  new google.maps.Marker({ position:endLoc, map:map, title:shipment.destination, icon:'https://maps.google.com/mapfiles/ms/icons/red-dot.png' });

  if (truckMarker) truckMarker.setMap(null);
  if (animationInterval) clearInterval(animationInterval);

  var busIcon = {
    url: CARGO_BUS_SVG,
    scaledSize: new google.maps.Size(48, 48),
    anchor: new google.maps.Point(24, 24)
  };

  var st = (shipment.status || '').toUpperCase();
  var savedStepKey = 'pr_step_' + shipment.id;
  savedStep = parseInt(localStorage.getItem(savedStepKey)) || 0;

  if (st === 'DELIVERED') {
    // Bus at destination
    savedStep = routePath.length - 1;
    localStorage.setItem(savedStepKey, savedStep);
    truckMarker = new google.maps.Marker({ position: routePath[savedStep], map: map, icon: busIcon });
  } else if (st === 'IN TRANSIT' || st === 'OUT FOR DELIVERY') {
    // Bus moves from savedStep (resumes if was paused)
    truckMarker = new google.maps.Marker({ position: routePath[Math.min(savedStep, routePath.length-1)], map: map, icon: busIcon });
    var total = routePath.length;
    animationInterval = setInterval(function() {
      savedStep = savedStep + 1;
      if (savedStep >= total) savedStep = total - 1; // Stop at destination, don't loop
      truckMarker.setPosition(routePath[savedStep]);
      localStorage.setItem(savedStepKey, savedStep);
      if (savedStep >= total - 1) clearInterval(animationInterval); // Arrived
    }, 400);
  } else if (st === 'ON HOLD') {
    // Bus stays frozen at savedStep — does NOT reset to origin
    truckMarker = new google.maps.Marker({ position: routePath[Math.min(savedStep, routePath.length-1)], map: map, icon: busIcon });
  } else {
    // PENDING or other — bus at origin
    savedStep = 0;
    localStorage.setItem(savedStepKey, savedStep);
    truckMarker = new google.maps.Marker({ position: routePath[0], map: map, icon: busIcon });
  }
}

window.addEventListener('DOMContentLoaded', function() {
  var urlParams = new URLSearchParams(window.location.search);
  var id = urlParams.get('id');
  if (id) { document.getElementById('trackInput').value = id; searchShipment(); }
});
