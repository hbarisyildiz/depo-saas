(function () {
  function ensureToast() {
    let toast = document.querySelector('[data-demo-toast]');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'demo-toast';
      toast.setAttribute('data-demo-toast', 'true');
      document.body.appendChild(toast);
    }
    return toast;
  }

  function showToast(message) {
    const toast = ensureToast();
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(showToast._timer);
    showToast._timer = window.setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 1800);
  }

  document.addEventListener('click', function (event) {
    const trigger = event.target.closest('[data-demo-action]');
    if (!trigger) {
      return;
    }

    showToast(trigger.getAttribute('data-demo-action'));
  });
})();
