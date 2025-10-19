// Simple toast utility to show ephemeral messages at the bottom center of the page.
export function showToast(message: string, kind: 'success' | 'error' = 'success', timeout = 3000) {
  const id = 'app-toast-root';
  let root = document.getElementById(id);
  if (!root) {
    root = document.createElement('div');
    root.id = id;
    Object.assign(root.style, {
      position: 'fixed',
      left: '50%',
      bottom: '24px',
      transform: 'translateX(-50%)',
      zIndex: '2147483647',
      display: 'grid',
      gap: '8px',
      pointerEvents: 'none',
    } as CSSStyleDeclaration);
    document.body.appendChild(root);
  }

  const toast = document.createElement('div');
  const bg = kind === 'error' ? 'rgba(239, 68, 68, 0.95)' : 'rgba(34, 197, 94, 0.95)';
  const border = kind === 'error' ? 'rgba(248, 113, 113, 0.9)' : 'rgba(74, 222, 128, 0.9)';
  Object.assign(toast.style, {
    background: bg,
    border: `1px solid ${border}`,
    color: '#fff',
    padding: '10px 14px',
    borderRadius: '10px',
    boxShadow: '0 10px 30px rgba(0,0,0,0.25)',
    transform: 'translateY(8px)',
    opacity: '0',
    transition: 'opacity 150ms ease, transform 150ms ease',
    pointerEvents: 'auto',
    fontWeight: '600',
    letterSpacing: '0.01em',
  } as CSSStyleDeclaration);
  toast.textContent = message;
  root.appendChild(toast);

  requestAnimationFrame(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateY(0)';
  });

  const remove = () => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(8px)';
    setTimeout(() => toast.remove(), 180);
  };

  setTimeout(remove, timeout);

  return { dismiss: remove };
}
