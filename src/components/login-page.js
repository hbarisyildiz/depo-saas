window.DepoSaas = window.DepoSaas || {};

window.DepoSaas.renderLoginPage = function renderLoginPage() {
  return `
    <section class="panel panel-login" aria-labelledby="login-title" style="max-width: 420px; margin: 48px auto;">
      <div class="panel-head panel-head--tight">
        <div>
          <h2 id="login-title">Giris yap</h2>
          <p>Calisma alanina erisim icin hesap bilgilerini gir</p>
        </div>
      </div>
      <form id="login-form" class="detail-card" style="display: grid; gap: 12px; padding: 16px;">
        <!-- Demo prototip: seed hesabi on-dolu gelir; canli frontend'de (frontend/) bu yalnizca dev modunda olur -->
        <label style="display: grid; gap: 4px;">
          <span>Isletme kodu</span>
          <input type="text" id="login-tenant" value="nova" autocomplete="organization" required />
        </label>
        <label style="display: grid; gap: 4px;">
          <span>E-posta</span>
          <input type="email" id="login-email" value="sahip@nova.local" autocomplete="username" required />
        </label>
        <label style="display: grid; gap: 4px;">
          <span>Sifre</span>
          <input type="password" id="login-password" value="nova-demo-2026" autocomplete="current-password" required minlength="8" />
        </label>
        <div id="login-error" class="panel-meta" role="alert" style="color: #a4433a; min-height: 20px;"></div>
        <button type="submit" class="toolbar-button" id="login-submit">Giris yap</button>
      </form>
    </section>
  `;
};
