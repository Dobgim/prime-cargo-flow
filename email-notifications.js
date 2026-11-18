// email-notifications.js
// Email notification system for Prime Cargo Flow
// Uses Web3Forms (https://web3forms.com) for client-side email sending

// ============================================================
// CONFIGURATION
// ============================================================
const WEB3FORMS_ACCESS_KEY = '9a78c7ea-7d21-43b3-a45e-d062f36cb73e';
const ADMIN_EMAIL          = 'primecargoflow22@gmail.com';

// Website domain
const SITE_DOMAIN = 'https://primecargoflow.com';

// ============================================================
// Internal: Send one email via Web3Forms
// ============================================================
async function sendEmailNotification(to_email, to_name, subject, html_body) {
  const payload = {
    access_key: WEB3FORMS_ACCESS_KEY,
    email:      to_email,
    to:         to_email,
    name:       to_name,
    subject:    subject,
    message:    html_body,
    from_name:  'Prime Cargo Flow',
    replyto:    ADMIN_EMAIL,
  };

  try {
    console.log('📧 Sending email to:', to_email, '| Subject:', subject);
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(() => controller.abort(), 15000) : null;
    const response = await fetch('https://api.web3forms.com/submit', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body:    JSON.stringify(payload),
      signal: controller ? controller.signal : undefined,
    });
    if (timeoutId) clearTimeout(timeoutId);
    const data = await response.json();
    if (data.success) {
      console.log('✅ Email sent successfully to:', to_email);
      return { success: true };
    } else {
      console.error('❌ Email FAILED for:', to_email, '| Error:', data.message);
      return { success: false, reason: data.message };
    }
  } catch (error) {
    const reason = error.name === 'AbortError'
      ? 'Email request timed out'
      : (error.message || 'Network request failed');
    console.error('❌ Email FAILED for:', to_email, '| Error:', reason);
    return { success: false, reason };
  }
}

// ============================================================
// Helper: Build Shipment Created email body
// ============================================================
function _buildCreatedBody(name, role, shipment, trackingUrl) {
  return `<div style="font-family:'Helvetica Neue',Arial,sans-serif;max-width:600px;margin:0 auto;background:#f8fafc;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;">
  <div style="background:linear-gradient(135deg,#0a1628 0%,#1a2f4e 100%);padding:36px 40px;text-align:center;">
    <h1 style="font-size:24px;font-weight:800;color:#f5a623;margin:0 0 4px;">PRIME CARGO FLOW</h1>
    <p style="font-size:13px;color:rgba(255,255,255,0.6);margin:0;">Shipment Confirmation</p>
  </div>
  <div style="padding:36px 40px;">
    <p style="font-size:16px;color:#334155;margin:0 0 20px;">Dear <strong>${name}</strong>,</p>
    <p style="font-size:15px;color:#334155;margin:0 0 24px;">Your shipment has been <strong style="color:#0a9f50;">successfully created</strong>. You are receiving this as the <em>${role}</em>.</p>
    <div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:24px;margin-bottom:24px;">
      <table style="width:100%;border-collapse:collapse;font-size:14px;color:#475569;">
        <tr><td style="padding:8px 0;border-bottom:1px solid #f1f5f9;font-weight:600;width:160px;">Tracking ID</td><td style="padding:8px 0;border-bottom:1px solid #f1f5f9;font-family:monospace;color:#0a1628;font-weight:700;">${shipment.id}</td></tr>
        <tr><td style="padding:8px 0;border-bottom:1px solid #f1f5f9;font-weight:600;">Service</td><td style="padding:8px 0;border-bottom:1px solid #f1f5f9;">${shipment.service || 'Standard'}</td></tr>
        <tr><td style="padding:8px 0;border-bottom:1px solid #f1f5f9;font-weight:600;">Origin</td><td style="padding:8px 0;border-bottom:1px solid #f1f5f9;">${shipment.origin || '--'}</td></tr>
        <tr><td style="padding:8px 0;border-bottom:1px solid #f1f5f9;font-weight:600;">Destination</td><td style="padding:8px 0;border-bottom:1px solid #f1f5f9;">${shipment.destination || '--'}</td></tr>
        <tr><td style="padding:8px 0;border-bottom:1px solid #f1f5f9;font-weight:600;">Weight</td><td style="padding:8px 0;border-bottom:1px solid #f1f5f9;">${shipment.weight || '--'}</td></tr>
        <tr><td style="padding:8px 0;border-bottom:1px solid #f1f5f9;font-weight:600;">ETA</td><td style="padding:8px 0;border-bottom:1px solid #f1f5f9;">${shipment.eta || 'TBD'}</td></tr>
        <tr><td style="padding:8px 0;font-weight:600;">Status</td><td style="padding:8px 0;"><span style="background:#dcfce7;color:#16a34a;padding:3px 10px;border-radius:20px;font-weight:700;font-size:12px;">${shipment.status || 'PENDING'}</span></td></tr>
      </table>
    </div>
    <div style="text-align:center;margin-bottom:28px;">
      <a href="${trackingUrl}" style="display:inline-block;background:linear-gradient(135deg,#f5a623,#d4881a);color:#0a1628;font-weight:700;font-size:15px;padding:14px 36px;border-radius:8px;text-decoration:none;">Track Your Shipment &rarr;</a>
    </div>
    <p style="font-size:13px;color:#94a3b8;text-align:center;margin:0;">You will receive updates whenever your shipment status changes.<br/>Questions? Contact us at <a href="mailto:${ADMIN_EMAIL}" style="color:#f5a623;">${ADMIN_EMAIL}</a></p>
  </div>
  <div style="background:#0a1628;padding:18px 40px;text-align:center;">
    <p style="font-size:12px;color:rgba(255,255,255,0.4);margin:0;">&copy; ${new Date().getFullYear()} Prime Cargo Flow. All rights reserved.</p>
  </div>
</div>`;
}

// ============================================================
// Helper: Build Shipment Updated email body
// ============================================================
function _buildUpdatedBody(name, role, shipment, oldStatus, changes_summary, trackingUrl) {
  const changesHtml = changes_summary
    ? `<div style="background:#fff8e1;border-left:4px solid #f5a623;padding:14px 18px;border-radius:0 8px 8px 0;margin-bottom:20px;font-size:13px;color:#334155;white-space:pre-line;">${changes_summary}</div>`
    : '';
  return `<div style="font-family:'Helvetica Neue',Arial,sans-serif;max-width:600px;margin:0 auto;background:#f8fafc;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;">
  <div style="background:linear-gradient(135deg,#0a1628 0%,#1a2f4e 100%);padding:36px 40px;text-align:center;">
    <h1 style="font-size:24px;font-weight:800;color:#f5a623;margin:0 0 4px;">PRIME CARGO FLOW</h1>
    <p style="font-size:13px;color:rgba(255,255,255,0.6);margin:0;">Shipment Update</p>
  </div>
  <div style="padding:36px 40px;">
    <p style="font-size:16px;color:#334155;margin:0 0 20px;">Dear <strong>${name}</strong>,</p>
    <p style="font-size:15px;color:#334155;margin:0 0 18px;">Your shipment has been <strong style="color:#f5a623;">updated</strong>. You are receiving this as the <em>${role}</em>.</p>
    ${changesHtml}
    <div style="background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:24px;margin-bottom:24px;">
      <table style="width:100%;border-collapse:collapse;font-size:14px;color:#475569;">
        <tr><td style="padding:8px 0;border-bottom:1px solid #f1f5f9;font-weight:600;width:160px;">Tracking ID</td><td style="padding:8px 0;border-bottom:1px solid #f1f5f9;font-family:monospace;color:#0a1628;font-weight:700;">${shipment.id}</td></tr>
        <tr><td style="padding:8px 0;border-bottom:1px solid #f1f5f9;font-weight:600;">Origin</td><td style="padding:8px 0;border-bottom:1px solid #f1f5f9;">${shipment.origin || '--'}</td></tr>
        <tr><td style="padding:8px 0;border-bottom:1px solid #f1f5f9;font-weight:600;">Destination</td><td style="padding:8px 0;border-bottom:1px solid #f1f5f9;">${shipment.destination || '--'}</td></tr>
        <tr><td style="padding:8px 0;border-bottom:1px solid #f1f5f9;font-weight:600;">ETA</td><td style="padding:8px 0;border-bottom:1px solid #f1f5f9;">${shipment.eta || 'TBD'}</td></tr>
        ${oldStatus ? `<tr><td style="padding:8px 0;border-bottom:1px solid #f1f5f9;font-weight:600;">Previous Status</td><td style="padding:8px 0;border-bottom:1px solid #f1f5f9;"><span style="background:#fee2e2;color:#dc2626;padding:3px 10px;border-radius:20px;font-size:12px;">${oldStatus}</span></td></tr>` : ''}
        <tr><td style="padding:8px 0;font-weight:600;">Current Status</td><td style="padding:8px 0;"><span style="background:#dcfce7;color:#16a34a;padding:3px 10px;border-radius:20px;font-weight:700;font-size:12px;">${shipment.status || '--'}</span></td></tr>
      </table>
    </div>
    <div style="text-align:center;margin-bottom:28px;">
      <a href="${trackingUrl}" style="display:inline-block;background:linear-gradient(135deg,#f5a623,#d4881a);color:#0a1628;font-weight:700;font-size:15px;padding:14px 36px;border-radius:8px;text-decoration:none;">View Live Tracking &rarr;</a>
    </div>
    <p style="font-size:13px;color:#94a3b8;text-align:center;margin:0;">Questions? Contact us at <a href="mailto:${ADMIN_EMAIL}" style="color:#f5a623;">${ADMIN_EMAIL}</a></p>
  </div>
  <div style="background:#0a1628;padding:18px 40px;text-align:center;">
    <p style="font-size:12px;color:rgba(255,255,255,0.4);margin:0;">&copy; ${new Date().getFullYear()} Prime Cargo Flow. All rights reserved.</p>
  </div>
</div>`;
}

// ============================================================
// Notify on SHIPMENT CREATED
// ============================================================
async function notifyShipmentCreated(shipment) {
  const trackingUrl = `${SITE_DOMAIN}/track.html?id=${encodeURIComponent(shipment.id)}`;
  const results = [];

  // Notify Admin
  const adminResult = await sendEmailNotification(
    ADMIN_EMAIL,
    'Prime Cargo Flow Admin',
    `New Shipment Created — ${shipment.id}`,
    _buildCreatedBody('Admin', 'Admin', shipment, trackingUrl)
  );
  results.push({ role: 'Admin', email: ADMIN_EMAIL, ...adminResult });

  // Notify Shipper
  if (shipment.shipperEmail && shipment.shipperEmail.trim() !== '') {
    const result = await sendEmailNotification(
      shipment.shipperEmail.trim(),
      shipment.shipperName || 'Valued Client',
      `Your Shipment Has Been Created — Tracking ID: ${shipment.id}`,
      _buildCreatedBody(shipment.shipperName || 'Valued Client', 'Shipper', shipment, trackingUrl)
    );
    results.push({ role: 'Shipper', email: shipment.shipperEmail, ...result });
  }

  // Notify Receiver
  if (shipment.receiverEmail && shipment.receiverEmail.trim() !== '') {
    const result = await sendEmailNotification(
      shipment.receiverEmail.trim(),
      shipment.receiverName || 'Valued Client',
      `A Shipment Is On Its Way To You — Tracking ID: ${shipment.id}`,
      _buildCreatedBody(shipment.receiverName || 'Valued Client', 'Receiver', shipment, trackingUrl)
    );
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

  // Notify Admin
  const adminResult = await sendEmailNotification(
    ADMIN_EMAIL,
    'Prime Cargo Flow Admin',
    `Shipment Status Changed — ${shipment.id}: ${oldStatus} to ${shipment.status}`,
    _buildUpdatedBody('Admin', 'Admin', shipment, oldStatus, null, trackingUrl)
  );
  results.push({ role: 'Admin', email: ADMIN_EMAIL, ...adminResult });

  // Notify Shipper
  if (shipment.shipperEmail && shipment.shipperEmail.trim() !== '') {
    const result = await sendEmailNotification(
      shipment.shipperEmail.trim(),
      shipment.shipperName || 'Valued Client',
      `Shipment Status Update — ${shipment.id}: Now ${shipment.status}`,
      _buildUpdatedBody(shipment.shipperName || 'Valued Client', 'Shipper', shipment, oldStatus, null, trackingUrl)
    );
    results.push({ role: 'Shipper', email: shipment.shipperEmail, ...result });
  }

  // Notify Receiver
  if (shipment.receiverEmail && shipment.receiverEmail.trim() !== '') {
    const result = await sendEmailNotification(
      shipment.receiverEmail.trim(),
      shipment.receiverName || 'Valued Client',
      `Shipment Status Update — ${shipment.id}: Now ${shipment.status}`,
      _buildUpdatedBody(shipment.receiverName || 'Valued Client', 'Receiver', shipment, oldStatus, null, trackingUrl)
    );
    results.push({ role: 'Receiver', email: shipment.receiverEmail, ...result });
  }

  return results;
}

// ============================================================
// Notify on ANY SHIPMENT UPDATE (origin, destination, ETA, etc.)
// ============================================================
async function notifyShipmentUpdated(shipment, changes) {
  const trackingUrl = `${SITE_DOMAIN}/track.html?id=${encodeURIComponent(shipment.id)}`;
  const changeLines = changes.map(c => `• ${c.field}: "${c.from}" → "${c.to}"`);
  const changes_summary = changeLines.join('\n');
  const oldStatus = changes.find(c => c.field === 'Shipment Status')?.from || null;

  const results = [];

  // Notify Admin
  const adminResult = await sendEmailNotification(
    ADMIN_EMAIL,
    'Prime Cargo Flow Admin',
    `Shipment Updated — ${shipment.id} (${changes.length} change${changes.length !== 1 ? 's' : ''})`,
    _buildUpdatedBody('Admin', 'Admin', shipment, oldStatus, changes_summary, trackingUrl)
  );
  results.push({ role: 'Admin', email: ADMIN_EMAIL, ...adminResult });

  // Notify Shipper
  if (shipment.shipperEmail && shipment.shipperEmail.trim() !== '') {
    const result = await sendEmailNotification(
      shipment.shipperEmail.trim(),
      shipment.shipperName || 'Valued Client',
      `Your Shipment Has Been Updated — ${shipment.id}`,
      _buildUpdatedBody(shipment.shipperName || 'Valued Client', 'Shipper', shipment, oldStatus, changes_summary, trackingUrl)
    );
    results.push({ role: 'Shipper', email: shipment.shipperEmail, ...result });
  }

  // Notify Receiver
  if (shipment.receiverEmail && shipment.receiverEmail.trim() !== '') {
    const result = await sendEmailNotification(
      shipment.receiverEmail.trim(),
      shipment.receiverName || 'Valued Client',
      `Shipment Update — ${shipment.id}`,
      _buildUpdatedBody(shipment.receiverName || 'Valued Client', 'Receiver', shipment, oldStatus, changes_summary, trackingUrl)
    );
    results.push({ role: 'Receiver', email: shipment.receiverEmail, ...result });
  }

  return results;
}

console.log('✅ Web3Forms email notification system loaded — primecargoflow22@gmail.com');
