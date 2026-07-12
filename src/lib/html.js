window.DepoSaas = window.DepoSaas || {};

(function () {
  const ENTITY_MAP = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };

  window.DepoSaas.escapeHtml = function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value).replace(/[&<>"']/g, function (ch) {
      return ENTITY_MAP[ch];
    });
  };
})();
