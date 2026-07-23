// email-notifications.js
// Email notification system for Prime Cargo Flow
// Uses Web3Forms (https://web3forms.com) — notifications are delivered
// to the email address registered with the access key below.

// ============================================================
// CONFIGURATION
// ============================================================
const WEB3FORMS_CONFIG = {
  accessKey: '2142c229-7d4b-4a06-9c01-a7d0c733624c',
  endpoint:  'https://api.web3forms.com/submit',
};

// Website domain
const SITE_DOMAIN = 'https://primelogisticscargo.com';

// ============================================================
// Send one notification email via Web3Forms
// ============================================================
async function sendEmailNotification(subject, message, replyTo) {
  try {
    console.log('📧 Sending Web3Forms notification:', subject);
    const payload = {
      access_key: WEB3FORMS_CONFIG.accessKey,
      subject:    subject,
      from_name:  'Prime Logistics Cargo',
      message:    message,
    };
    if (replyTo) payload.email = replyTo;

    const res = await fetch(WEB3FORMS_CONFIG.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();

    if (data.success) {
      console.log('✅ Notification sent:', subject);
      return { success: true };
    }
    console.error('❌ Web3Forms error:', data.message);
    return { success: false, reason: data.message || 'Unknown Web3Forms error' };
  } catch (error) {
    const errMsg = error.message || String(error);
    console.error('❌ Notification FAILED:', errMsg);
    return { success: false, reason: errMsg };
  }
}

// ============================================================
// Helpers
// ============================================================
function _shipmentSummary(shipment) {
  const trackingUrl = `${SITE_DOMAIN}/track.html?id=${encodeURIComponent(shipment.id)}`;
  return [
    `Tracking ID:   ${shipment.id}`,
    `Status:        ${shipment.status || 'PENDING'}`,
    `Service:       ${shipment.service || 'Standard'}`,
    `Origin:        ${shipment.origin || '--'}`,
    `Destination:   ${shipment.destination || '--'}`,
    `Weight:        ${shipment.weight || '--'} kg`,
    `ETA:           ${shipment.eta || 'TBD'}`,
    ``,
    `Sender:        ${shipment.shipperName || '--'} (${shipment.shipperEmail || 'no email'})`,
    `Receiver:      ${shipment.receiverName || '--'} (${shipment.receiverEmail || 'no email'})`,
    ``,
    `Track online:  ${trackingUrl}`,
  ].join('\n');
}

// ============================================================
// Notify on SHIPMENT CREATED
// ============================================================
async function notifyShipmentCreated(shipment) {
  const subject = `📦 New Shipment Created — ${shipment.id}`;
  const message =
    `A new shipment has been created on Prime Logistics Cargo.\n\n` +
    _shipmentSummary(shipment);

  const result = await sendEmailNotification(subject, message, shipment.shipperEmail && shipment.shipperEmail.trim() || undefined);
  return [{ role: 'Admin', email: 'your inbox (Web3Forms)', ...result }];
}

// ============================================================
// Notify on STATUS CHANGE
// ============================================================
async function notifyStatusChanged(shipment, oldStatus) {
  const subject = `🚚 Status Update — ${shipment.id}: ${oldStatus} → ${shipment.status}`;
  const message =
    `A shipment status has changed on Prime Logistics Cargo.\n\n` +
    `Previous Status: ${oldStatus}\n` +
    `New Status:      ${shipment.status}\n\n` +
    _shipmentSummary(shipment);

  const result = await sendEmailNotification(subject, message);
  return [{ role: 'Admin', email: 'your inbox (Web3Forms)', ...result }];
}

// ============================================================
// Notify on ANY SHIPMENT UPDATE (origin, destination, ETA, etc.)
// ============================================================
async function notifyShipmentUpdated(shipment, changes) {
  const changeLines = changes.map(c => `• ${c.field}: "${c.from}" → "${c.to}"`).join('\n');
  const subject = `✏️ Shipment Updated — ${shipment.id} (${changes.length} change${changes.length === 1 ? '' : 's'})`;
  const message =
    `A shipment was edited on Prime Logistics Cargo.\n\n` +
    `Changes:\n${changeLines}\n\n` +
    _shipmentSummary(shipment);

  const result = await sendEmailNotification(subject, message);
  return [{ role: 'Admin', email: 'your inbox (Web3Forms)', ...result }];
}
