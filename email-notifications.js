// email-notifications.js
// Email notification system for Prime Cargo Flow
// Uses Web3Forms (https://web3forms.com) — no library needed, plain fetch()
//
// ┌──────────────────────────────────────────────────────────────┐
// │  SETUP (one time):                                           │
// │  1. Go to https://web3forms.com                              │
// │  2. Enter your email (dobgimajoshua52@gmail.com) and click   │
// │     "Create Access Key" — the key arrives in your inbox.     │
// │  3. Paste the key below in accessKey.                        │
// └──────────────────────────────────────────────────────────────┘
const WEB3FORMS_CONFIG = {
  accessKey: '2142c229-7d4b-4a06-9c01-a7d0c733624c',
  endpoint:  'https://api.web3forms.com/submit',
  fromName:  'Prime Logistics Cargo',
};

// Website domain
const SITE_DOMAIN = 'https://primecargoflow.com';

// ============================================================
// Internal: send one submission through Web3Forms.
// The email is delivered to the inbox linked to the access key
// (the admin). Shipper/receiver addresses are added as CC so
// they receive a copy too.
// ============================================================
async function _sendWeb3Form({ subject, message, ccEmails, replyTo }) {
  if (!WEB3FORMS_CONFIG.accessKey || WEB3FORMS_CONFIG.accessKey.startsWith('PASTE_')) {
    console.error('❌ Web3Forms access key not set. Edit email-notifications.js and paste your key.');
    return { success: false, reason: 'Web3Forms access key not configured' };
  }

  const payload = {
    access_key: WEB3FORMS_CONFIG.accessKey,
    from_name:  WEB3FORMS_CONFIG.fromName,
    subject:    subject,
    message:    message,
  };
  if (ccEmails && ccEmails.length > 0) payload.ccemail = ccEmails.join(',');
  if (replyTo) payload.email = replyTo;

  try {
    console.log('📧 Sending via Web3Forms | Subject:', subject, '| CC:', payload.ccemail || '(none)');
    const res  = await fetch(WEB3FORMS_CONFIG.endpoint, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body:    JSON.stringify(payload),
    });
    const data = await res.json();
    if (data.success) {
      console.log('✅ Web3Forms email sent:', data.message);
      return { success: true };
    }
    console.error('❌ Web3Forms rejected:', data.message);
    return { success: false, reason: data.message || 'rejected by Web3Forms' };
  } catch (err) {
    const msg = err.message || String(err);
    console.error('❌ Web3Forms network error:', msg);
    return { success: false, reason: msg };
  }
}

// Collect the customer emails on a shipment (shipper + receiver)
function _shipmentRecipients(shipment) {
  const list = [];
  if (shipment.shipperEmail  && shipment.shipperEmail.trim())  list.push({ role: 'Shipper',  email: shipment.shipperEmail.trim() });
  if (shipment.receiverEmail && shipment.receiverEmail.trim()) list.push({ role: 'Receiver', email: shipment.receiverEmail.trim() });
  return list;
}

function _shipmentDetailsBlock(shipment) {
  return [
    `Tracking ID:   ${shipment.id}`,
    `Service:       ${shipment.service     || 'Standard'}`,
    `Origin:        ${shipment.origin      || '--'}`,
    `Destination:   ${shipment.destination || '--'}`,
    `Weight:        ${shipment.weight      || '--'} kg`,
    `Status:        ${shipment.status      || 'PENDING'}`,
    `Expected ETA:  ${shipment.eta         || 'TBD'}`,
    ``,
    `Track online:  ${SITE_DOMAIN}/track.html?id=${encodeURIComponent(shipment.id)}`,
  ].join('\n');
}

// ============================================================
// Notify on SHIPMENT CREATED
// ============================================================
async function notifyShipmentCreated(shipment) {
  const recipients = _shipmentRecipients(shipment);

  const message = [
    `A new shipment has been created.`,
    ``,
    `Shipper:  ${shipment.shipperName  || '--'} ${shipment.shipperEmail  ? '<' + shipment.shipperEmail.trim()  + '>' : ''}`,
    `Receiver: ${shipment.receiverName || '--'} ${shipment.receiverEmail ? '<' + shipment.receiverEmail.trim() + '>' : ''}`,
    ``,
    _shipmentDetailsBlock(shipment),
  ].join('\n');

  const result = await _sendWeb3Form({
    subject:  `📦 Shipment Created — ${shipment.id}`,
    message:  message,
    ccEmails: recipients.map(r => r.email),
  });

  // One send covers admin + all CCs; report per-recipient for the dashboard toasts
  if (recipients.length === 0) return [];
  return recipients.map(r => ({ role: r.role, email: r.email, ...result }));
}

// ============================================================
// Notify on STATUS CHANGE
// ============================================================
async function notifyStatusChanged(shipment, oldStatus) {
  const recipients = _shipmentRecipients(shipment);

  const message = [
    `Shipment status updated.`,
    ``,
    `Status change: ${oldStatus} → ${shipment.status}`,
    ``,
    _shipmentDetailsBlock(shipment),
  ].join('\n');

  const result = await _sendWeb3Form({
    subject:  `🚚 Status Update — ${shipment.id}: ${shipment.status}`,
    message:  message,
    ccEmails: recipients.map(r => r.email),
  });

  if (recipients.length === 0) return [];
  return recipients.map(r => ({ role: r.role, email: r.email, ...result }));
}

// ============================================================
// Notify on ANY SHIPMENT UPDATE (origin, destination, ETA, etc.)
// ============================================================
async function notifyShipmentUpdated(shipment, changes) {
  const recipients = _shipmentRecipients(shipment);

  const changeLines = changes.map(c => `• ${c.field}: "${c.from}" → "${c.to}"`);

  const message = [
    `Shipment ${shipment.id} has been updated (${changes.length} change${changes.length === 1 ? '' : 's'}):`,
    ``,
    ...changeLines,
    ``,
    _shipmentDetailsBlock(shipment),
  ].join('\n');

  const result = await _sendWeb3Form({
    subject:  `✏️ Shipment Updated — ${shipment.id}`,
    message:  message,
    ccEmails: recipients.map(r => r.email),
  });

  if (recipients.length === 0) return [];
  return recipients.map(r => ({ role: r.role, email: r.email, ...result }));
}
