(() => {
  // 1. Registrar Service Worker (solo en HTTPS o localhost)
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  if (isStandalone || sessionStorage.getItem('siancas_pwa_dismissed') === '1') return;

  let deferredPrompt = null;

  function renderInstallBanner(isIos) {
    if (document.getElementById('siancasInstallBar')) return;

    const bar = document.createElement('div');
    bar.id = 'siancasInstallBar';
    bar.style.cssText = [
      'position:fixed', 'left:16px', 'bottom:16px', 'z-index:95',
      'background:#0F172A', 'color:#FFFFFF', 'border:1px solid rgba(255,255,255,0.14)',
      'border-radius:16px', 'padding:10px 12px 10px 14px',
      'display:flex', 'align-items:center', 'gap:10px',
      'box-shadow:0 16px 38px rgba(15,23,42,0.32)',
      'max-width:calc(100vw - 32px)', 'font-family:inherit'
    ].join(';');

    if (isIos) {
      bar.innerHTML = `
        <img src="./icon-192.png" alt="" style="width:32px;height:32px;border-radius:8px;flex-shrink:0;" onerror="this.style.display='none'">
        <div style="font-size:0.78rem;line-height:1.3;">
          <strong style="display:block;">Instalá Siancas Talento</strong>
          <span style="color:#CBD5E1;">Tocá <strong>Compartir</strong> y luego <strong>Agregar a inicio</strong></span>
        </div>
        <button id="siancasPwaClose" aria-label="Cerrar" style="background:rgba(255,255,255,0.12);border:none;color:#CBD5E1;width:28px;height:28px;border-radius:8px;cursor:pointer;flex-shrink:0;">✕</button>
      `;
    } else {
      bar.innerHTML = `
        <img src="./icon-192.png" alt="" style="width:32px;height:32px;border-radius:8px;flex-shrink:0;" onerror="this.style.display='none'">
        <div style="font-size:0.8rem;line-height:1.25;">
          <strong style="display:block;">Instalar App</strong>
          <span style="color:#94A3B8;font-size:0.72rem;">Acceso directo en tu equipo</span>
        </div>
        <button id="siancasPwaBtn" style="background:linear-gradient(135deg,#2D5BFF,#06B6D4);border:none;color:#fff;padding:7px 13px;border-radius:10px;font-weight:700;font-size:0.78rem;cursor:pointer;white-space:nowrap;">Instalar</button>
        <button id="siancasPwaClose" aria-label="Cerrar" style="background:rgba(255,255,255,0.12);border:none;color:#CBD5E1;width:28px;height:28px;border-radius:8px;cursor:pointer;flex-shrink:0;">✕</button>
      `;
    }

    document.body.appendChild(bar);

    document.getElementById('siancasPwaClose').onclick = () => {
      sessionStorage.setItem('siancas_pwa_dismissed', '1');
      bar.remove();
    };

    const btn = document.getElementById('siancasPwaBtn');
    if (btn) {
      btn.onclick = async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        deferredPrompt = null;
        if (choice && choice.outcome === 'accepted') bar.remove();
      };
    }
  }

  // Android / Chrome / Edge / PC
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    renderInstallBanner(false);
  });

  window.addEventListener('appinstalled', () => {
    const bar = document.getElementById('siancasInstallBar');
    if (bar) bar.remove();
  });

  // iPhone / iPad (Safari)
  const isIosSafari = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
  if (isIosSafari) {
    window.addEventListener('load', () => setTimeout(() => renderInstallBanner(true), 2200));
  }
})();