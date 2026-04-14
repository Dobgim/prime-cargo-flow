// email-notifications.js
// Email notification system for Prime Cargo Flow
// Uses EmailJS (https://www.emailjs.com) for client-side email sending
//
// SETUP INSTRUCTIONS:
// 1. Go to https://www.emailjs.com and create a free account
// 2. Add an Email Service (Gmail, Outlook, etc.)
// 3. Create TWO email templates:
//
//    Template 1: "shipment_created" with these variables:
//    - {{to_email}}      → Recipient email
//    - {{to_name}}       → Recipient name
//    - {{tracking_id}}   → Shipment tracking code
//    - {{service_type}}  → Air Freight, Sea Freight, etc.
//    - {{origin}}        → Origin city/country
//    - {{destination}}   → Destination city/country
//    - {{eta}}           → Estimated delivery date
//    - {{weight}}        → Package weight/details
//    - {{status}}        → Current status
//    - {{role}}          → "Shipper" or "Receiver"
//    - {{tracking_url}}  → Link to tracking page
//
//    Template 2: "status_updated" with these variables:
//    - {{to_email}}, {{to_name}}, {{tracking_id}}, {{status}}, 
//    - {{origin}}, {{destination}}, {{role}}, {{tracking_url}}
//
// 4. Copy your Public Key, Service ID, and Template IDs below:

// ============================================================
// CONFIGURATION — Replace these with your EmailJS credentials
// ============================================================
const EMAILJS_CONFIG = {
  publicKey:  'QyL7BqnQGwisU7yH9',
  serviceId:  'service_5ddoly1',
  templateCreated: 'shipment_created',        // Template ID for new shipment
  templateUpdated: 'status_updated',          // Template ID for status change
};

// Website domain (update this to your actual domain)
const SITE_DOMAIN = 'https://primecargoflow.com';

// ============================================================
// Check if EmailJS is configured
// ============================================================
function isEmailConfigured() {
  return EMAILJS_CONFIG.publicKey !== 'YOUR_EMAILJS_PUBLIC_KEY' &&
         EMAILJS_CONFIG.serviceId !== 'YOUR_EMAILJS_SERVICE_ID';
}

// ============================================================
// Initialize EmailJS
// ============================================================
function initEmailJS() {
  if (typeof emailjs !== 'undefined' && isEmailConfigured()) {
    emailjs.init(EMAILJS_CONFIG.publicKey);
    console.log('✅ EmailJS initialized for notifications');
    return true;
  }
  if (!isEmailConfigured()) {
    console.log('ℹ️ EmailJS not configured yet. Email notifications disabled.');
    console.log('   Set up your credentials in email-notifications.js');
  }
  return false;
}

// ============================================================
// Send email notification
// ============================================================
async function sendEmailNotification(templateId, params) {
  if (!isEmailConfigured()) {
    console.log('📧 [Skipped] Email not configured:', params.to_email);
    return { success: false, reason: 'not_configured' };
  }
  
  if (typeof emailjs === 'undefined') {
    console.warn('⚠️ EmailJS library not loaded');
    return { success: false, reason: 'library_not_loaded' };
  }

  try {
    const response = await emailjs.send(
      EMAILJS_CONFIG.serviceId,
      templateId,
      params
    );
    console.log('✅ Email sent to:', params.to_email, response.status);
    return { success: true };
  } catch (error) {
    console.error('❌ Email failed:', params.to_email, error);
    return { success: false, reason: error.text || error.message };
  }
}

// ============================================================
// Notify on SHIPMENT CREATED
// ============================================================
async function notifyShipmentCreated(shipment) {
  const trackingUrl = `${SITE_DOMAIN}/track.html?id=${encodeURIComponent(shipment.id)}`;
  
  const results = [];

  // 1. Notify Shipper
  if (shipment.shipperEmail) {
    const result = await sendEmailNotification(EMAILJS_CONFIG.templateCreated, {
      to_email:     shipment.shipperEmail,
      to_name:      shipment.shipperName || 'Valued Client',
      tracking_id:  shipment.id,
      service_type: shipment.service || 'Standard',
      origin:       shipment.origin,
      destination:  shipment.destination,
      eta:          shipment.eta || 'TBD',
      weight:       shipment.weight || '--',
      status:       shipment.status || 'PENDING',
      role:         'Shipper',
      tracking_url: trackingUrl,
    });
    results.push({ role: 'Shipper', email: shipment.shipperEmail, ...result });
  }

  // 2. Notify Receiver
  if (shipment.receiverEmail) {
    const result = await sendEmailNotification(EMAILJS_CONFIG.templateCreated, {
      to_email:     shipment.receiverEmail,
      to_name:      shipment.receiverName || 'Valued Client',
      tracking_id:  shipment.id,
      service_type: shipment.service || 'Standard',
      origin:       shipment.origin,
      destination:  shipment.destination,
      eta:          shipment.eta || 'TBD',
      weight:       shipment.weight || '--',
      status:       shipment.status || 'PENDING',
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

  // 1. Notify Shipper
  if (shipment.shipperEmail) {
    const result = await sendEmailNotification(EMAILJS_CONFIG.templateUpdated, {
      to_email:     shipment.shipperEmail,
      to_name:      shipment.shipperName || 'Valued Client',
      tracking_id:  shipment.id,
      old_status:   oldStatus,
      status:       shipment.status,
      origin:       shipment.origin,
      destination:  shipment.destination,
      eta:          shipment.eta || 'TBD',
      role:         'Shipper',
      tracking_url: trackingUrl,
    });
    results.push({ role: 'Shipper', email: shipment.shipperEmail, ...result });
  }

  // 2. Notify Receiver
  if (shipment.receiverEmail) {
    const result = await sendEmailNotification(EMAILJS_CONFIG.templateUpdated, {
      to_email:     shipment.receiverEmail,
      to_name:      shipment.receiverName || 'Valued Client',
      tracking_id:  shipment.id,
      old_status:   oldStatus,
      status:       shipment.status,
      origin:       shipment.origin,
      destination:  shipment.destination,
      eta:          shipment.eta || 'TBD',
      role:         'Receiver',
      tracking_url: trackingUrl,
    });
    results.push({ role: 'Receiver', email: shipment.receiverEmail, ...result });
  }

  return results;
}

// ============================================================
// Initialize on load
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  initEmailJS();
});
