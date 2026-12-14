// Right-click menu and desktop themes. The chosen theme is remembered on this device.
(function () {
  'use strict';

  const THEMES = {
    theme1: 'theme-martini',
    theme2: 'theme-palermo',
    theme3: 'theme-poolside',
    theme4: 'theme-poolsuite',
    theme5: 'theme-pacific',
    theme6: 'theme-tripoli',
    theme7: 'theme-default'
  };
  const STORAGE_KEY = 'nostalgia-os-theme';

  function readSaved() {
    try { return window.localStorage.getItem(STORAGE_KEY); } catch (error) { return null; }
  }

  function save(key) {
    try { window.localStorage.setItem(STORAGE_KEY, key); } catch (error) { /* private mode */ }
  }

  function apply(key) {
    if (!THEMES[key]) return;
    document.body.classList.remove.apply(document.body.classList, Object.values(THEMES));
    document.body.classList.add(THEMES[key]);
  }

  document.addEventListener('DOMContentLoaded', function () {
    const menu = document.getElementById('context-menu');
    let selected = readSaved();
    if (THEMES[selected]) apply(selected); else selected = 'theme7';

    function hideMenu() { if (menu) menu.style.display = 'none'; }

    document.addEventListener('contextmenu', function (event) {
      if (!menu || event.target.closest('input, textarea, iframe, a')) return;
      event.preventDefault();
      menu.style.display = 'block';
      const width = menu.offsetWidth;
      const height = menu.offsetHeight;
      menu.style.left = Math.min(event.clientX, window.innerWidth - width - 4) + 'px';
      menu.style.top = Math.min(event.clientY, window.innerHeight - height - 40) + 'px';
      const first = menu.querySelector('[role="menuitem"]');
      if (first) first.focus({ preventScroll: true });
    });
    document.addEventListener('click', hideMenu);
    document.addEventListener('keydown', function (event) { if (event.key === 'Escape') hideMenu(); });

    function onActivate(id, action) {
      const item = document.getElementById(id);
      if (!item) return;
      item.addEventListener('click', action);
      item.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          hideMenu();
          action();
        }
      });
    }

    onActivate('about', function () { window.NostalgiaOS.openWindow('aboutWindow'); });
    onActivate('themes', function () { window.NostalgiaOS.openWindow('themesWindow'); });
    onActivate('format', function () { window.alert('Formatting C:\\ drive... Just kidding!'); });

    const options = document.querySelectorAll('.theme-option');
    function render() {
      options.forEach(function (option) {
        const on = option.getAttribute('data-theme') === selected;
        option.setAttribute('aria-pressed', String(on));
        option.style.fontWeight = on ? 'bold' : 'normal';
      });
    }
    options.forEach(function (option) {
      option.addEventListener('click', function () {
        selected = option.getAttribute('data-theme');
        render();
      });
    });
    const applyButton = document.getElementById('applyTheme');
    if (applyButton) applyButton.addEventListener('click', function () {
      apply(selected);
      save(selected);
    });
    render();
  });
})();
