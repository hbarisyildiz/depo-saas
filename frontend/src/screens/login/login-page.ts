import { ApiError, apiFetch } from '../../lib/api';
import { setSession, type Session } from '../../lib/auth';

function render(): string {
  return `
    <section class="panel" aria-labelledby="login-title" style="max-width: 420px; margin: 48px auto;">
      <div class="panel-head panel-head--tight">
        <div>
          <h2 id="login-title">Giris yap</h2>
          <p>Calisma alanina erisim icin hesap bilgilerini gir</p>
        </div>
      </div>
      <form id="login-form" class="detail-card" style="display: grid; gap: 12px; padding: 16px;">
        <label style="display: grid; gap: 4px;">
          <span>Isletme kodu</span>
          <input type="text" id="login-tenant" placeholder="ornek: nova" autocomplete="organization" required />
        </label>
        <label style="display: grid; gap: 4px;">
          <span>E-posta</span>
          <input type="email" id="login-email" placeholder="ornek: sahip@nova.local" autocomplete="username" required />
        </label>
        <label style="display: grid; gap: 4px;">
          <span>Sifre</span>
          <input type="password" id="login-password" autocomplete="current-password" required minlength="8" />
        </label>
        <div id="login-error" class="panel-meta" role="alert" style="color: #a4433a; min-height: 20px;"></div>
        <button type="submit" class="toolbar-button" id="login-submit">Giris yap</button>
      </form>
    </section>
  `;
}

// Yalnizca dev sunucusunda calisir; uretim build'inde bu blok dead-code olarak elenir.
// Canliya cikista ayrica silinecek (seed hesabi: docs/SESSION-HANDOFF.md).
function prefillDevCredentials(): void {
  if (!import.meta.env.DEV) return;
  (document.getElementById('login-tenant') as HTMLInputElement).value = 'nova';
  (document.getElementById('login-email') as HTMLInputElement).value = 'sahip@nova.local';
  (document.getElementById('login-password') as HTMLInputElement).value = 'nova-demo-2026';
}

function init(): void {
  const mount = document.getElementById('login-page');
  if (!mount) return;
  mount.innerHTML = render();
  prefillDevCredentials();

  const form = document.getElementById('login-form') as HTMLFormElement;
  const errorBox = document.getElementById('login-error') as HTMLDivElement;
  const submitButton = document.getElementById('login-submit') as HTMLButtonElement;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    errorBox.textContent = '';
    submitButton.disabled = true;
    submitButton.textContent = 'Giris yapiliyor...';

    const tenantSlug = (document.getElementById('login-tenant') as HTMLInputElement).value.trim();
    const email = (document.getElementById('login-email') as HTMLInputElement).value.trim();
    const password = (document.getElementById('login-password') as HTMLInputElement).value;

    apiFetch<Session>('/auth/login', { method: 'POST', body: { tenantSlug, email, password } })
      .then((session) => {
        setSession(session);
        window.location.href = './stocks.html';
      })
      .catch((error: unknown) => {
        errorBox.textContent =
          error instanceof ApiError && error.status === 401
            ? 'Isletme kodu, e-posta veya sifre hatali.'
            : 'Sunucuya ulasilamadi. API calisiyor mu?';
        submitButton.disabled = false;
        submitButton.textContent = 'Giris yap';
      });
  });
}

init();
