// EmotionCheck Content Script for WhatsApp Web, Gmail, and Slack
(() => {
  console.log('[EmotionCheck] Aktif koruma devrede.');

  let floatingBadge = null;

  function createFloatingBadge() {
    if (floatingBadge) return;
    floatingBadge = document.createElement('div');
    floatingBadge.id = 'emotioncheck-inline-trigger';
    floatingBadge.innerHTML = `
      <span style="font-size:14px;">🛡️</span>
      <span style="font-size:11px;font-weight:600;font-family:sans-serif;">EmotionCheck</span>
    `;
    Object.assign(floatingBadge.style, {
      position: 'fixed',
      bottom: '24px',
      right: '24px',
      zIndex: '999999',
      backgroundColor: '#4f46e5',
      color: '#ffffff',
      padding: '8px 14px',
      borderRadius: '24px',
      boxShadow: '0 4px 15px rgba(0,0,0,0.3)',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
      transition: 'all 0.2s ease',
      border: '1px solid rgba(255,255,255,0.2)',
    });

    floatingBadge.addEventListener('mouseenter', () => {
      floatingBadge.style.transform = 'scale(1.05)';
      floatingBadge.style.backgroundColor = '#4338ca';
    });
    floatingBadge.addEventListener('mouseleave', () => {
      floatingBadge.style.transform = 'scale(1)';
      floatingBadge.style.backgroundColor = '#4f46e5';
    });

    floatingBadge.addEventListener('click', () => {
      // Find active editable element (WhatsApp or Gmail draft)
      const activeEl = document.activeElement;
      let text = '';
      if (activeEl && (activeEl.tagName === 'TEXTAREA' || activeEl.tagName === 'INPUT')) {
        text = activeEl.value;
      } else if (activeEl && activeEl.isContentEditable) {
        text = activeEl.innerText;
      }

      const query = text ? encodeURIComponent(text) : '';
      window.open(`http://localhost:5173?draft=${query}`, '_blank', 'width=800,height=600');
    });

    document.body.appendChild(floatingBadge);
  }

  // Inject when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', createFloatingBadge);
  } else {
    createFloatingBadge();
  }
})();
