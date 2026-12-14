// Nostalgia OS desktop: windows, icons, Start menu, clock and sound.
// Plain DOM, no third-party scripts. Works with mouse, touch and keyboard.
(function () {
  'use strict';

  const SMALL_SCREEN = window.matchMedia('(max-width: 700px)');
  const WINDOW_SELECTOR = '.draggable, .ie-draggable';
  let topZ = 20;
  let lastOpener = null;

  // ------------------------------------------------------------------ windows

  function focusFirst(win) {
    const target = win.querySelector('[data-autofocus]') || win.querySelector('.close-btn');
    if (target) target.focus({ preventScroll: true });
  }

  function bringToFront(win) {
    topZ += 1;
    win.style.zIndex = String(topZ);
  }

  function openWindow(id, opener) {
    const win = document.getElementById(id);
    if (!win) return;
    lastOpener = opener || document.activeElement;
    win.style.display = 'block';
    win.removeAttribute('aria-hidden');
    bringToFront(win);
    keepInView(win);
    focusFirst(win);
    win.dispatchEvent(new CustomEvent('window:open'));
  }

  function closeWindow(win) {
    win.style.display = 'none';
    win.setAttribute('aria-hidden', 'true');
    win.dispatchEvent(new CustomEvent('window:close'));
    if (lastOpener && document.contains(lastOpener)) lastOpener.focus({ preventScroll: true });
  }

  function topmostOpenWindow() {
    let best = null;
    document.querySelectorAll(WINDOW_SELECTOR).forEach(function (win) {
      if (win.style.display === 'none' || getComputedStyle(win).display === 'none') return;
      if (!best || Number(win.style.zIndex || 0) > Number(best.style.zIndex || 0)) best = win;
    });
    return best;
  }

  function keepInView(win) {
    if (SMALL_SCREEN.matches) return; // full-screen layout on phones (CSS)
    const rect = win.getBoundingClientRect();
    const maxLeft = Math.max(0, window.innerWidth - Math.min(rect.width, window.innerWidth));
    const maxTop = Math.max(0, window.innerHeight - 36 - Math.min(rect.height, window.innerHeight - 36));
    if (rect.left > maxLeft || rect.left < 0) win.style.left = Math.min(Math.max(rect.left, 0), maxLeft) + 'px';
    if (rect.top > maxTop || rect.top < 0) win.style.top = Math.min(Math.max(rect.top, 0), maxTop) + 'px';
  }

  function makeDraggable(win) {
    const handle = win.querySelector('.title-bar');
    if (!handle) return;
    let start = null;

    handle.addEventListener('pointerdown', function (event) {
      if (SMALL_SCREEN.matches || event.button !== 0 || event.target.closest('button')) return;
      const rect = win.getBoundingClientRect();
      start = { x: event.clientX, y: event.clientY, left: rect.left, top: rect.top, id: event.pointerId };
      handle.setPointerCapture(event.pointerId);
      bringToFront(win);
      event.preventDefault();
    });
    handle.addEventListener('pointermove', function (event) {
      if (!start || event.pointerId !== start.id) return;
      const rect = win.getBoundingClientRect();
      const left = Math.min(Math.max(start.left + event.clientX - start.x, 0), Math.max(0, window.innerWidth - rect.width));
      const top = Math.min(Math.max(start.top + event.clientY - start.y, 0), Math.max(0, window.innerHeight - 36 - 30));
      win.style.left = left + 'px';
      win.style.top = top + 'px';
    });
    function stop(event) {
      if (start && event.pointerId === start.id) start = null;
    }
    handle.addEventListener('pointerup', stop);
    handle.addEventListener('pointercancel', stop);
    win.addEventListener('pointerdown', function () { bringToFront(win); });
  }

  // ------------------------------------------------------------------ icons and menus

  function activate(item, opener) {
    const url = item.getAttribute('data-url');
    const windowId = item.getAttribute('data-window-id');
    if (url) {
      window.open(url, '_blank', 'noopener');
    } else if (windowId) {
      openWindow(windowId, opener || item);
    }
  }

  function selectIcon(icon) {
    document.querySelectorAll('.icon.selected').forEach(function (other) {
      if (other !== icon) other.classList.remove('selected');
    });
    icon.classList.add('selected');
  }

  function setUpIcons() {
    document.querySelectorAll('.desktop > .icon').forEach(function (icon) {
      if (!icon.hasAttribute('tabindex')) icon.setAttribute('tabindex', '0');
      icon.setAttribute('role', 'button');
      // Mouse: select on click, open on double-click (as on a desktop).
      // Touch and pen: one tap opens, because double-tap zooms on phones.
      icon.addEventListener('click', function (event) {
        selectIcon(icon);
        if (event.pointerType === 'touch' || event.pointerType === 'pen' || SMALL_SCREEN.matches) activate(icon);
      });
      icon.addEventListener('dblclick', function () { activate(icon); });
      icon.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          activate(icon);
        }
      });
    });
  }

  function setUpStartMenu() {
    const button = document.getElementById('startButton');
    const menu = document.getElementById('startMenu');
    if (!button || !menu) return;
    const items = function () { return Array.from(menu.querySelectorAll('[role="menuitem"]')); };

    function setOpen(open, focusFirstItem) {
      menu.style.display = open ? 'flex' : 'none';
      button.classList.toggle('selected', open);
      button.setAttribute('aria-expanded', String(open));
      if (open && focusFirstItem && items()[0]) items()[0].focus();
    }

    button.addEventListener('click', function (event) {
      event.stopPropagation();
      setOpen(menu.style.display !== 'flex', event.detail === 0);
    });
    button.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
        event.preventDefault();
        setOpen(true, true);
      }
    });
    menu.addEventListener('keydown', function (event) {
      const list = items();
      const index = list.indexOf(document.activeElement);
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const next = (index + (event.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length;
        list[next].focus();
      } else if (event.key === 'Escape') {
        setOpen(false);
        button.focus();
      } else if ((event.key === 'Enter' || event.key === ' ') && index >= 0) {
        event.preventDefault();
        setOpen(false);
        activate(list[index], button);
      }
    });
    items().forEach(function (item) {
      item.setAttribute('tabindex', '-1');
      item.addEventListener('click', function () {
        setOpen(false);
        activate(item, button);
      });
    });
    document.addEventListener('click', function (event) {
      if (!button.contains(event.target) && !menu.contains(event.target)) setOpen(false);
    });
  }

  // ------------------------------------------------------------------ sound and clock

  function setUpMute() {
    const button = document.getElementById('muteButton');
    const icon = document.getElementById('muteIcon');
    const ambient = document.getElementById('ambientSound');
    if (!button || !icon || !ambient) return;
    const ON = 'Images/Retro/loudspeaker_rays-1.png';
    const OFF = 'Images/Retro/loudspeaker_muted-1.png';
    function render() {
      const muted = ambient.muted;
      icon.src = muted ? OFF : ON;
      button.setAttribute('aria-pressed', String(muted));
      button.setAttribute('aria-label', muted ? 'Turn sound on' : 'Mute sound');
    }
    button.addEventListener('click', function () {
      ambient.muted = !ambient.muted;
      if (!ambient.muted && ambient.paused) ambient.play().catch(function () {});
      render();
    });
    render();
  }

  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September',
    'October', 'November', 'December'];

  function updateClock() {
    const now = new Date();
    const hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const clock = document.getElementById('clock');
    const calendar = document.getElementById('calendar');
    if (clock) clock.textContent = (hours % 12 === 0 ? 12 : hours % 12) + ':' + minutes + ' ' + (hours >= 12 ? 'PM' : 'AM');
    if (calendar) calendar.textContent = DAYS[now.getDay()] + ', ' + MONTHS[now.getMonth()] + ' ' + now.getDate();
  }

  // ------------------------------------------------------------------ Internet Explorer window

  function setUpBrowser() {
    const frame = document.getElementById('ie-iframe');
    if (!frame) return;
    const actions = {
      'ie-back': function () { frame.contentWindow.history.back(); },
      'ie-forward': function () { frame.contentWindow.history.forward(); },
      'ie-refresh': function () { frame.contentWindow.location.reload(); },
      'ie-home': function () { frame.src = 'youtoobhome.html'; }
    };
    Object.keys(actions).forEach(function (id) {
      const button = document.getElementById(id);
      if (button) button.addEventListener('click', function () {
        try { actions[id](); } catch (error) { frame.src = 'youtoobhome.html'; }
      });
    });
  }

  // ------------------------------------------------------------------ start up

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll(WINDOW_SELECTOR).forEach(function (win) {
      makeDraggable(win);
      if (win.style.display === 'none') win.setAttribute('aria-hidden', 'true');
    });
    document.querySelectorAll('.close-btn').forEach(function (button) {
      button.addEventListener('click', function () {
        const win = button.closest(WINDOW_SELECTOR);
        if (win) closeWindow(win);
      });
    });
    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape') return;
      const win = topmostOpenWindow();
      if (win && win.contains(document.activeElement)) closeWindow(win);
    });
    window.addEventListener('resize', function () {
      document.querySelectorAll(WINDOW_SELECTOR).forEach(function (win) {
        if (win.style.display !== 'none') keepInView(win);
      });
    });
    setUpIcons();
    setUpStartMenu();
    setUpMute();
    setUpBrowser();
    updateClock();
    setInterval(updateClock, 15000);
  });

  window.NostalgiaOS = { openWindow: openWindow };
})();
