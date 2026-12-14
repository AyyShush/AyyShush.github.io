// Boot screen: types a few BIOS commands, then reveals the desktop.
// Skip with Space, Enter, Escape, a click or a tap. Browsers may block sound
// until the visitor interacts; that is expected and never an error.
(function () {
  'use strict';

  const commands = [
    { command: '> load_disk', feedback: '[DISK LOADED SUCCESSFULLY]' },
    { command: '> load_nostalgia_os', feedback: '[OS READY]' },
    { command: '> load_user frosty', feedback: '[USER PROFILE LOADED]' },
    { command: '> initiate_sequence', feedback: '[SEQUENCE INITIATED]' }
  ];
  const keySounds = Array.from({ length: 10 }, function (_, i) { return 'Audio/KeyStrokes/' + (i + 1) + '.mp3'; });
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const timers = new Set();
  let finished = false;

  function later(fn, ms) {
    const id = setTimeout(function () { timers.delete(id); fn(); }, ms);
    timers.add(id);
  }

  function quietPlay(audio) {
    if (!audio) return;
    try {
      const result = audio.play();
      if (result && typeof result.catch === 'function') result.catch(function () {});
    } catch (error) { /* autoplay blocked */ }
  }

  function finish() {
    if (finished) return;
    finished = true;
    timers.forEach(clearTimeout);
    timers.clear();
    const loader = document.getElementById('loaderScreen');
    if (loader) loader.style.display = 'none';
    const startup = document.getElementById('startupsound');
    const ambient = document.getElementById('ambientSound');
    if (startup) {
      startup.addEventListener('ended', function () { quietPlay(ambient); }, { once: true });
      quietPlay(startup);
    }
    const start = document.getElementById('startButton');
    if (start) start.focus({ preventScroll: true });
  }

  function typeLine(typewriter, index) {
    if (finished) return;
    if (index >= commands.length) {
      later(finish, 400);
      return;
    }
    const line = commands[index];
    const row = document.createElement('div');
    typewriter.appendChild(row);
    let i = 0;
    (function nextChar() {
      if (finished) return;
      if (i < line.command.length) {
        row.textContent += line.command[i++];
        if (i % 2 === 0) quietPlay(new Audio(keySounds[Math.floor(Math.random() * keySounds.length)]));
        later(nextChar, 90);
        return;
      }
      const processing = document.createElement('div');
      processing.textContent = '[PROCESSING]';
      typewriter.appendChild(processing);
      let dots = 0;
      (function nextDot() {
        if (finished) return;
        if (dots < 3) {
          dots += 1;
          processing.textContent += '.';
          later(nextDot, 350);
          return;
        }
        const feedback = document.createElement('div');
        feedback.textContent = line.feedback;
        typewriter.appendChild(feedback);
        later(function () { typeLine(typewriter, index + 1); }, 450);
      })();
    })();
  }

  document.addEventListener('DOMContentLoaded', function () {
    const loader = document.getElementById('loaderScreen');
    const typewriter = loader && loader.querySelector('.typewriter');
    if (!loader || !typewriter) return;
    document.addEventListener('keydown', function (event) {
      if (!finished && (event.code === 'Space' || event.key === 'Enter' || event.key === 'Escape')) {
        event.preventDefault();
        finish();
      }
    });
    loader.addEventListener('click', finish);
    const skip = document.getElementById('skipBoot');
    if (skip) skip.addEventListener('click', finish);
    if (reducedMotion) {
      typewriter.textContent = commands.map(function (c) { return c.feedback; }).join('\n');
      later(finish, 600);
      return;
    }
    typeLine(typewriter, 0);
  });
})();
