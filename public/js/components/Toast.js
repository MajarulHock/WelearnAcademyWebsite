/**
 * Reusable Toast Notification Component
 */
export class Toast {
  static show(title, message, icon = '🎉', duration = 4500) {
    let container = document.getElementById('toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toast-container';
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
      <span style="font-size: 1.4rem;">${icon}</span>
      <div>
        <div style="font-weight: 700; color: #fca311;">${title}</div>
        <div style="font-size: 0.85rem; color: #cbd5e1;">${message}</div>
      </div>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      toast.style.transition = 'all 0.4s ease';
      setTimeout(() => toast.remove(), 400);
    }, duration);
  }
}

// Global window binding for inline compatibility
if (typeof window !== 'undefined') {
  window.showToast = Toast.show;
}

export default Toast;
