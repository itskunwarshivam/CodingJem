// Notification & Toast Alert Manager
// Provides floating alerts and updates the global notification logs.

const NotificationCenter = {
  container: null,

  init() {
    // Create notifications container in DOM if not exists
    if (!document.getElementById("toast-container")) {
      const el = document.createElement("div");
      el.id = "toast-container";
      el.className = "toast-container";
      document.body.appendChild(el);
      this.container = el;
    } else {
      this.container = document.getElementById("toast-container");
    }
  },

  trigger(title, message, type = "info") {
    this.init();
    
    // Create toast card
    const toast = document.createElement("div");
    toast.className = `toast-card toast-${type}`;
    
    let icon = "ðŸ””";
    if (type === "success") icon = "âœ…";
    if (type === "warning") icon = "âš ï¸";
    if (type === "error") icon = "âŒ";
    if (type === "price") icon = "ðŸŒ¾";
    if (type === "offer") icon = "ðŸ¤";
    if (type === "logistics") icon = "ðŸšš";
    if (type === "payment") icon = "ðŸ’°";

    toast.innerHTML = `
      <div class="toast-icon">${icon}</div>
      <div class="toast-body">
        <div class="toast-title">${title}</div>
        <div class="toast-msg">${message}</div>
      </div>
      <button class="toast-close" onclick="this.parentElement.remove()">âœ•</button>
    `;

    this.container.appendChild(toast);

    // Save to localStorage notification log
    const logs = getStorageItem("agri_notifications") || [];
    logs.unshift({
      id: "NOT-" + Math.floor(Math.random() * 100000),
      title,
      message,
      type,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false
    });
    setStorageItem("agri_notifications", logs.slice(0, 50)); // Keep last 50

    // Trigger update in app.js notification count if function exists
    if (window.updateNotificationBadge) {
      window.updateNotificationBadge();
    }

    // Auto-remove after 4.5 seconds
    setTimeout(() => {
      if (toast.parentElement) {
        toast.style.animation = "toastOut 0.4s ease-in forwards";
        setTimeout(() => toast.remove(), 400);
      }
    }, 4500);
  }
};

