// email-notifications.js
// Email notification system for Prime Cargo Flow
// Uses EmailJS (https://www.emailjs.com) for client-side email sending

// ============================================================
// CONFIGURATION
// ============================================================
const EMAILJS_CONFIG = {
  publicKey:       '7AjQGyp0tZ_33Ed9w',
  serviceId:       'service_wz4szqe',
  templateCreated: 'template_0pxhlex',   // Template for new shipment
  templateUpdated: 'template_6r5tfk1',   // Template for status change
};

// Website domain
const SITE_DOMAIN = 'https://primelogisticscargo.com';

// ============================================================
// Internal: Ensure EmailJS is ready before every send
// ============================================================
function _ensureEmailJS() {
  if (typeof emailjs === 'undefined') return false;
  try {
    emailjs.init(EMAILJS_CONFIG.publicKey);
    return true;
  } catch (e) {
    console.error('EmailJS init error:', e);
    return false;
  }
}

// ============================================================
// Send one email — re-initializes EmailJS each time
// ============================================================
async function sendEmailNotification(templateId, params) {
  // Always re-init to be safe
  if (!_ensureEmailJS()) {
    console.warn('⚠️ EmailJS library not loaded. Email skipped for:', params.to_email);
    return { success: false, reason: 'library_not_loaded' };
  }

  try {
    console.log('📧 Sending email to:', params.to_email, '| Template:', templateId);
    const response = await emailjs.send(
      EMAILJS_CONFIG.serviceId,
      templateId,
      params
    );
    console.log('✅ Email sent successfully to:', params.to_email, '| Status:', response.status, response.text);
    return { success: true };
  } catch (error) {
    const errMsg = error.text || error.message || JSON.stringify(error);
    console.error('❌ Email FAILED for:', params.to_email, '| Error:', errMsg);
    return { success: false, reason: errMsg };
  }
}

// ============================================================
// Notify on SHIPMENT CREATED
// ============================================================
async function notifyShipmentCreated(shipment) {
  const trackingUrl = `${SITE_DOMAIN}/track.html?id=${encodeURIComponent(shipment.id)}`;
  const results = [];

  // Notify Shipper
  if (shipment.shipperEmail && shipment.shipperEmail.trim() !== '') {
    const result = await sendEmailNotification(EMAILJS_CONFIG.templateCreated, {
      to_email:     shipment.shipperEmail.trim(),
      to_name:      shipment.shipperName  || 'Valued Client',
      tracking_id:  shipment.id,
      service_type: shipment.service      || 'Standard',
      origin:       shipment.origin       || '--',
      destination:  shipment.destination  || '--',
      eta:          shipment.eta          || 'TBD',
      weight:       shipment.weight       || '--',
      status:       shipment.status       || 'PENDING',
      role:         'Shipper',
      tracking_url: trackingUrl,
    });
    results.push({ role: 'Shipper', email: shipment.shipperEmail, ...result });
  }

  // Notify Receiver
  if (shipment.receiverEmail && shipment.receiverEmail.trim() !== '') {
    const result = await sendEmailNotification(EMAILJS_CONFIG.templateCreated, {
      to_email:     shipment.receiverEmail.trim(),
      to_name:      shipment.receiverName  || 'Valued Client',
      tracking_id:  shipment.id,
      service_type: shipment.service       || 'Standard',
      origin:       shipment.origin        || '--',
      destination:  shipment.destination   || '--',
      eta:          shipment.eta           || 'TBD',
      weight:       shipment.weight        || '--',
      status:       shipment.status        || 'PENDING',
      role:         'Receiver',
      tracking_url: trackingUrl,
    });
    results.push({ role: 'Receiver', email: shipment.receiverEmail, ...result });
  }

  return results;
}

// ============================================================
// Notify on STATUS CHANGE
// ============================================================
async function notifyStatusChanged(shipment, oldStatus) {
  const trackingUrl = `${SITE_DOMAIN}/track.html?id=${encodeURIComponent(shipment.id)}`;
  const results = [];

  // Notify Shipper
  if (shipment.shipperEmail && shipment.shipperEmail.trim() !== '') {
    const result = await sendEmailNotification(EMAILJS_CONFIG.templateUpdated, {
      to_email:     shipment.shipperEmail.trim(),
      to_name:      shipment.shipperName || 'Valued Client',
      tracking_id:  shipment.id,
      old_status:   oldStatus,
      status:       shipment.status,
      origin:       shipment.origin      || '--',
      destination:  shipment.destination || '--',
      eta:          shipment.eta         || 'TBD',
      role:         'Shipper',
      tracking_url: trackingUrl,
    });
    results.push({ role: 'Shipper', email: shipment.shipperEmail, ...result });
  }

  // Notify Receiver
  if (shipment.receiverEmail && shipment.receiverEmail.trim() !== '') {
    const result = await sendEmailNotification(EMAILJS_CONFIG.templateUpdated, {
      to_email:     shipment.receiverEmail.trim(),
      to_name:      shipment.receiverName || 'Valued Client',
      tracking_id:  shipment.id,
      old_status:   oldStatus,
      status:       shipment.status,
      origin:       shipment.origin       || '--',
      destination:  shipment.destination  || '--',
      eta:          shipment.eta          || 'TBD',
      role:         'Receiver',
      tracking_url: trackingUrl,
    });
    results.push({ role: 'Receiver', email: shipment.receiverEmail, ...result });
  }

  return results;
}

// ============================================================
// Notify on ANY SHIPMENT UPDATE (origin, destination, ETA, etc.)
// ============================================================
async function notifyShipmentUpdated(shipment, changes) {
  const trackingUrl = `${SITE_DOMAIN}/track.html?id=${encodeURIComponent(shipment.id)}`;

  // Build a plain-text and HTML summary of what changed
  const changeLines = changes.map(c => `• ${c.field}: "${c.from}" → "${c.to}"`);
  const changes_summary = changeLines.join('\n');
  const changes_html = changeLines
    .map(line => `<div style="padding:6px 0;border-bottom:1px solid #f0f0f0;font-size:13px;color:#334155;">${line}</div>`)
    .join('');

  const results = [];

  // Notify Shipper
  if (shipment.shipperEmail && shipment.shipperEmail.trim() !== '') {
    const result = await sendEmailNotification(EMAILJS_CONFIG.templateUpdated, {
      to_email:        shipment.shipperEmail.trim(),
      to_name:         shipment.shipperName   || 'Valued Client',
      tracking_id:     shipment.id,
      old_status:      changes.find(c => c.field === 'Shipment Status')?.from || shipment.status,
      status:          shipment.status,
      origin:          shipment.origin        || '--',
      destination:     shipment.destination   || '--',
      eta:             shipment.eta           || 'TBD',
      role:            'Shipper',
      tracking_url:    trackingUrl,
      changes_summary: changes_summary,
      changes_html:    changes_html,
      changes_count:   changes.length,
    });
    results.push({ role: 'Shipper', email: shipment.shipperEmail, ...result });
  }

  // Notify Receiver
  if (shipment.receiverEmail && shipment.receiverEmail.trim() !== '') {
    const result = await sendEmailNotification(EMAILJS_CONFIG.templateUpdated, {
      to_email:        shipment.receiverEmail.trim(),
      to_name:         shipment.receiverName   || 'Valued Client',
      tracking_id:     shipment.id,
      old_status:      changes.find(c => c.field === 'Shipment Status')?.from || shipment.status,
      status:          shipment.status,
      origin:          shipment.origin         || '--',
      destination:     shipment.destination    || '--',
      eta:             shipment.eta            || 'TBD',
      role:            'Receiver',
      tracking_url:    trackingUrl,
      changes_summary: changes_summary,
      changes_html:    changes_html,
      changes_count:   changes.length,
    });
    results.push({ role: 'Receiver', email: shipment.receiverEmail, ...result });
  }

  return results;
}

// ============================================================
// Initialize on page load (best-effort)
// ============================================================
window.addEventListener('load', () => {
  if (typeof emailjs !== 'undefined') {
    emailjs.init(EMAILJS_CONFIG.publicKey);
    console.log('✅ EmailJS initialized on load.');
  } else {
    console.warn('⚠️ EmailJS library not yet available on load — will retry per-send.');
  }
});
