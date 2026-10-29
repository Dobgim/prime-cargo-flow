(function () {
  if (document.getElementById('custom-chat-widget')) return;

  // ============================================================
  // CONFIG — Set your admin email here
  // ============================================================
  const ADMIN_NOTIFY_EMAIL = 'primecargoflow22@gmail.com'; // <-- Your email to receive chat leads

  // ============================================================
  // STATE
  // ============================================================
  let chatState = 'pre-chat'; // 'pre-chat' | 'chatting'
  let visitor = { name: '', email: '', phone: '' };

  // ============================================================
  // BUILD HTML
  // ============================================================
  const widgetContainer = document.createElement('div');
  widgetContainer.id = 'custom-chat-widget';
  widgetContainer.innerHTML = `
    <!-- Floating Button -->
    <div class="chat-widget-button" id="chatWidgetBtn" title="Chat with us">
      <svg class="chat-icon-chat" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
      <svg class="chat-icon-close" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="display:none"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      <span class="chat-notif-dot" id="chatNotifDot"></span>
    </div>

    <!-- Chat Window -->
    <div class="chat-widget-window" id="chatWidgetWindow">

      <!-- Header -->
      <div class="chat-widget-header">
        <div class="chat-widget-header-info">
          <div class="chat-widget-avatar">P</div>
          <div>
            <div class="chat-widget-title">Prime Cargo Flow</div>
            <div class="chat-widget-status">● Online — We reply immediately</div>
          </div>
        </div>
        <button class="chat-widget-close" id="chatWidgetClose" title="Close">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>

      <!-- PRE-CHAT SCREEN -->
      <div id="prechatScreen" class="chat-screen">
        <div class="prechat-intro">
          <div class="prechat-icon">💬</div>
          <h3>Start a Conversation</h3>
          <p>Please introduce yourself so our team can assist you better.</p>
        </div>
        <form id="prechatForm" class="prechat-form" novalidate>
          <div class="prechat-field">
            <label>Full Name <span class="req">*</span></label>
            <input type="text" id="pcName" placeholder="e.g. John Smith" required autocomplete="name" />
          </div>
          <div class="prechat-field">
            <label>Email Address <span class="req">*</span></label>
            <input type="email" id="pcEmail" placeholder="e.g. john@email.com" required autocomplete="email" />
          </div>
          <div class="prechat-field">
            <label>Phone Number <span class="req">*</span></label>
            <input type="tel" id="pcPhone" placeholder="e.g. +1 234 567 8900" required autocomplete="tel" />
          </div>
          <p id="prechatError" class="prechat-error" style="display:none">Please fill in all fields.</p>
          <button type="submit" class="prechat-submit" id="prechatSubmit">
            <span id="prechatBtnText">Start Chatting →</span>
          </button>
        </form>
      </div>

      <!-- CHAT SCREEN -->
      <div id="chatScreen" class="chat-screen" style="display:none; flex-direction:column; flex:1;">
        <div class="chat-widget-body" id="chatWidgetBody"></div>
        <div class="chat-widget-input-area">
          <input type="text" class="chat-widget-input" id="chatWidgetInput" placeholder="Type your message..." />
          <button class="chat-widget-send" id="chatWidgetSend" title="Send">
            <svg viewBox="0 0 24 24"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
          </button>
        </div>
      </div>

    </div>
  `;

  document.body.appendChild(widgetContainer);

  // ============================================================
  // ELEMENTS
  // ============================================================
  const btn         = document.getElementById('chatWidgetBtn');
  const win         = document.getElementById('chatWidgetWindow');
  const closeBtn    = document.getElementById('chatWidgetClose');
  const iconChat    = btn.querySelector('.chat-icon-chat');
  const iconClose   = btn.querySelector('.chat-icon-close');
  const notifDot    = document.getElementById('chatNotifDot');
  const prechatScr  = document.getElementById('prechatScreen');
  const chatScr     = document.getElementById('chatScreen');
  const prechatForm = document.getElementById('prechatForm');
  const sendBtn     = document.getElementById('chatWidgetSend');
  const input       = document.getElementById('chatWidgetInput');
  const body        = document.getElementById('chatWidgetBody');

  // ============================================================
  // OPEN / CLOSE
  // ============================================================
  function openChat() {
    win.classList.add('open');
    iconChat.style.display  = 'none';
    iconClose.style.display = 'block';
    notifDot.style.display  = 'none';
    if (chatState === 'chatting') {
      setTimeout(() => input.focus(), 300);
    } else {
      setTimeout(() => document.getElementById('pcName').focus(), 300);
    }
  }

  function closeChat() {
    win.classList.remove('open');
    iconChat.style.display  = 'block';
    iconClose.style.display = 'none';
  }

  btn.addEventListener('click', () => win.classList.contains('open') ? closeChat() : openChat());
  closeBtn.addEventListener('click', closeChat);

  // Show notification dot after 3 seconds to attract attention
  setTimeout(() => { if (!win.classList.contains('open')) notifDot.style.display = 'block'; }, 3000);

  // ============================================================
  // PRE-CHAT FORM SUBMIT
  // ============================================================
  prechatForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name  = document.getElementById('pcName').value.trim();
    const email = document.getElementById('pcEmail').value.trim();
    const phone = document.getElementById('pcPhone').value.trim();
    const errEl = document.getElementById('prechatError');

    if (!name || !email || !phone) {
      errEl.style.display = 'block';
      return;
    }
    errEl.style.display = 'none';

    visitor = { name, email, phone };

    // Show loading state
    const submitBtn = document.getElementById('prechatSubmit');
    const btnText   = document.getElementById('prechatBtnText');
    submitBtn.disabled = true;
    btnText.textContent = 'Connecting...';

    // Notify admin via EmailJS
    await notifyAdmin(visitor);

    // Transition to chat
    startChat();
  });

  // ============================================================
  // NOTIFY ADMIN via EmailJS
  // ============================================================
  async function notifyAdmin(v) {
    try {
      if (typeof emailjs === 'undefined') return;

      // Re-init with the public key from email-notifications.js config if available
      const pubKey = (typeof EMAILJS_CONFIG !== 'undefined') ? EMAILJS_CONFIG.publicKey : 'QyL7BqnQGwisU7yH9';
      const svcId  = (typeof EMAILJS_CONFIG !== 'undefined') ? EMAILJS_CONFIG.serviceId : 'service_5ddoly1';
      const tplId  = (typeof EMAILJS_CONFIG !== 'undefined') ? EMAILJS_CONFIG.templateUpdated : 'template_v3zbhgq';

      emailjs.init(pubKey);

      const pageUrl = window.location.href;
      const ts      = new Date().toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

      await emailjs.send(svcId, tplId, {
        to_email:        ADMIN_NOTIFY_EMAIL,
        to_name:         'Admin',
        tracking_id:     '🟢 NEW LIVE CHAT',
        old_status:      'Visitor started a chat session',
        status:          'ACTIVE CHAT',
        origin:          v.phone,
        destination:     v.email,
        eta:             ts,
        role:            'Admin',
        tracking_url:    pageUrl,
        changes_summary: `Name: ${v.name}\nEmail: ${v.email}\nPhone: ${v.phone}\nPage: ${pageUrl}\nTime: ${ts}`,
        changes_html:    `<b>Name:</b> ${v.name}<br><b>Email:</b> ${v.email}<br><b>Phone:</b> ${v.phone}<br><b>Page:</b> ${pageUrl}<br><b>Time:</b> ${ts}`,
        changes_count:   1,
      });

      console.log('✅ Chat lead notification sent to admin.');
    } catch (err) {
      console.warn('Chat lead email failed (non-critical):', err);
    }
  }

  // ============================================================
  // START CHAT
  // ============================================================
  function startChat() {
    chatState = 'chatting';

    // Switch screens
    prechatScr.style.display = 'none';
    chatScr.style.display    = 'flex';

    // Welcome messages
    addBotMsg(`Hi <strong>${visitor.name}</strong>! 👋 Welcome to Prime Cargo Flow.`);
    setTimeout(() => addBotMsg("We've received your contact details and our team has been notified. How can we help you today?"), 900);
    setTimeout(() => addBotMsg("You can ask us about shipment tracking, quotes, delivery updates, or any other enquiry."), 1800);
    setTimeout(() => input.focus(), 400);
  }

  // ============================================================
  // MESSAGING
  // ============================================================
  function addBotMsg(html) {
    const el = document.createElement('div');
    el.className = 'chat-bubble bot';
    el.innerHTML = html;
    body.appendChild(el);
    body.scrollTop = body.scrollHeight;
  }

  function sendMessage() {
    const text = input.value.trim();
    if (!text) return;

    // User bubble
    const userEl = document.createElement('div');
    userEl.className = 'chat-bubble user';
    userEl.textContent = text;
    body.appendChild(userEl);
    input.value = '';
    body.scrollTop = body.scrollHeight;

    // Typing indicator
    const typing = document.createElement('div');
    typing.className = 'chat-bubble bot chat-typing';
    typing.innerHTML = '<span></span><span></span><span></span>';
    body.appendChild(typing);
    body.scrollTop = body.scrollHeight;

    // Auto-reply
    setTimeout(() => {
      typing.remove();
      addBotMsg("Thank you for your message! One of our agents will be with you shortly. For urgent matters, please call our 24/7 support line.");
    }, 2000);
  }

  sendBtn.addEventListener('click', sendMessage);
  input.addEventListener('keypress', (e) => { if (e.key === 'Enter') sendMessage(); });

})();
