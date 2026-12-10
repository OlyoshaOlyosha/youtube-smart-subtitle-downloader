// In-page status line: GM_notification can be silently suppressed by the
// browser, which makes every failure look like "nothing happened".
export function showToast(message) {
    const toast = document.createElement('div');
    toast.style.cssText = 'position:fixed;left:16px;bottom:16px;z-index:2147483647;background:#212121;color:#fff;padding:10px 14px;border-radius:8px;font:13px/1.4 Roboto,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.6);max-width:360px;';
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 8000);
}
