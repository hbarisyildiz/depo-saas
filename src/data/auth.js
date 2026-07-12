window.DepoSaas = window.DepoSaas || {};

(function () {
  const STORAGE_KEY = 'depoSaas.session';

  function readSession() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function writeSession(session) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  }

  function clearSession() {
    window.localStorage.removeItem(STORAGE_KEY);
  }

  async function login(tenantSlug, email, password) {
    const config = window.DepoSaas.apiConfig || {};
    const response = await fetch(config.loginUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tenantSlug: tenantSlug, email: email, password: password }),
    });

    if (!response.ok) {
      const error = new Error('Giris basarisiz.');
      error.status = response.status;
      throw error;
    }

    const session = await response.json();
    writeSession(session);
    return session;
  }

  window.DepoSaas.auth = {
    login: login,
    logout: clearSession,
    getSession: readSession,
    getToken: function () {
      const session = readSession();
      return session && session.accessToken ? session.accessToken : null;
    },
    getTenant: function () {
      const session = readSession();
      return session && session.tenant ? session.tenant : null;
    },
  };

  // Oturum varsa hard-coded demo context yerine gercek tenant adi kullanilsin.
  const tenant = window.DepoSaas.auth.getTenant();
  if (tenant && window.DepoSaas.customerContext) {
    window.DepoSaas.customerContext.name = tenant.name;
    window.DepoSaas.customerContext.packageLabel =
      (tenant.plan || 'basic').toUpperCase() + ' paket';
  }
})();
