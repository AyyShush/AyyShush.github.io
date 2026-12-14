// Shared helpers for the Youtoob pages. Builds elements with textContent and
// accepts only YouTube embed and thumbnail URLs from the local video list.
(function () {
  'use strict';
  const EMBED = /^https:\/\/www\.youtube(-nocookie)?\.com\/embed\/[A-Za-z0-9_-]{6,20}$/;
  const THUMB = /^https:\/\/i\.ytimg\.com\/vi\/[A-Za-z0-9_-]{6,20}\/[a-z]+\.jpg$/;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function randomDate() {
    const start = new Date(2006, 0, 1).getTime();
    const end = new Date(2013, 11, 31).getTime();
    const d = new Date(start + Math.random() * (end - start));
    return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
  }

  function randomViews() {
    return (Math.floor(Math.random() * 10001) + 5000).toLocaleString('en-GB');
  }

  async function loadJson(url) {
    const response = await fetch(url, { cache: 'no-cache' });
    if (!response.ok) throw new Error('http');
    return response.json();
  }

  async function loadVideos() {
    const data = await loadJson('js/youtube_videos.json');
    if (!Array.isArray(data)) throw new Error('shape');
    return data.filter(function (v) {
      return v && typeof v.title === 'string' && EMBED.test(v.embed_link) && THUMB.test(v.thumbnail_url);
    });
  }

  function videoLink(video) {
    return 'youtoobvideo.html?title=' + encodeURIComponent(video.title);
  }

  function showError(container, text) {
    container.appendChild(el('p', 'load-error', text));
  }

  window.Youtoob = { el: el, randomDate: randomDate, randomViews: randomViews, loadJson: loadJson,
    loadVideos: loadVideos, videoLink: videoLink, showError: showError };
})();
