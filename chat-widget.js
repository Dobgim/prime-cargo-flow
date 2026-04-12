(function() {
  // Prevent duplicate injections
  if (document.getElementById('custom-chat-widget')) return;

  // 1. Create HTML structure
  const widgetContainer = document.createElement('div');
  widgetContainer.id = 'custom-chat-widget';

  widgetContainer.innerHTML = `
    <!-- Floating Button -->
    <div class="chat-widget-button" id="chatWidgetBtn">
      <svg viewBox="0 0 24 24">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
      </svg>
    </div>

    <!-- Chat Window -->
    <div class="chat-widget-window" id="chatWidgetWindow">
      <!-- Header -->
      <div class="chat-widget-header">
        <div class="chat-widget-header-info">
          <div class="chat-widget-avatar">P</div>
          <div>
            <div class="chat-widget-title">Prime Cargo Flow</div>
            <div class="chat-widget-status">We reply immediately</div>
          </div>
        </div>
        <button class="chat-widget-close" id="chatWidgetClose">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
      
      <!-- Body -->
      <div class="chat-widget-body" id="chatWidgetBody">
        <div class="chat-bubble bot">
          Hello! Welcome to Prime Cargo Flow support. 👋
        </div>
        <div class="chat-bubble bot">
          Please let us know how we can help you today. Do you need a quote, or help tracking a package?
        </div>
      </div>

      <!-- Input -->
      <div class="chat-widget-input-area">
        <input type="text" class="chat-widget-input" id="chatWidgetInput" placeholder="Type your message..." />
        <button class="chat-widget-send" id="chatWidgetSend">
          <svg viewBox="0 0 24 24">
            <line x1="22" y1="2" x2="11" y2="13"></line>
            <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
          </svg>
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(widgetContainer);

  // 2. Logic to handle opening/closing
  const btn = document.getElementById('chatWidgetBtn');
  const win = document.getElementById('chatWidgetWindow');
  const closeBtn = document.getElementById('chatWidgetClose');

  btn.addEventListener('click', () => {
    win.classList.toggle('open');
  });

  closeBtn.addEventListener('click', () => {
    win.classList.remove('open');
  });

  // 3. Simple Chat functionality
  const sendBtn = document.getElementById('chatWidgetSend');
  const input = document.getElementById('chatWidgetInput');
  const body = document.getElementById('chatWidgetBody');

  function sendMessage() {
    const text = input.value.trim();
    if (!text) return;

    // Add user message
    const userMsg = document.createElement('div');
    userMsg.className = 'chat-bubble user';
    userMsg.textContent = text;
    body.appendChild(userMsg);
    
    input.value = '';
    body.scrollTop = body.scrollHeight;

    // Simulate bot response
    setTimeout(() => {
      const botMsg = document.createElement('div');
      botMsg.className = 'chat-bubble bot';
      botMsg.innerHTML = "Thank you for reaching out. An agent will connect with you shortly. For immediate assistance, please call our 24/7 support line.";
      body.appendChild(botMsg);
      body.scrollTop = body.scrollHeight;
    }, 1500);
  }

  sendBtn.addEventListener('click', sendMessage);
  input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
  });
})();
