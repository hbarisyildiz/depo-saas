window.DepoSaas = window.DepoSaas || {};

(function () {
  function initLoginPage() {
    const mount = document.getElementById('login-page');
    const render = window.DepoSaas.renderLoginPage;
    const auth = window.DepoSaas.auth;
    if (!mount || !render || !auth) return;

    mount.innerHTML = render();

    const form = document.getElementById('login-form');
    const errorBox = document.getElementById('login-error');
    const submitButton = document.getElementById('login-submit');

    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      errorBox.textContent = '';
      submitButton.disabled = true;
      submitButton.textContent = 'Giris yapiliyor...';

      const tenantSlug = document.getElementById('login-tenant').value.trim();
      const email = document.getElementById('login-email').value.trim();
      const password = document.getElementById('login-password').value;

      try {
        await auth.login(tenantSlug, email, password);
        window.location.href = './stocks.html';
      } catch (error) {
        errorBox.textContent =
          error && error.status === 401
            ? 'Isletme kodu, e-posta veya sifre hatali.'
            : 'Sunucuya ulasilamadi. API calisiyor mu?';
        submitButton.disabled = false;
        submitButton.textContent = 'Giris yap';
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLoginPage, { once: true });
  } else {
    initLoginPage();
  }
})();
