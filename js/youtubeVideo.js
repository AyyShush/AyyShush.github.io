document.addEventListener('DOMContentLoaded', async function () {
  const Y = window.Youtoob;
  const title = new URLSearchParams(window.location.search).get('title');
  const info = document.getElementById('video-info');
  const list = document.getElementById('recommended-list');
  const comments = document.getElementById('comments');
  info.textContent = 'Uploaded by Frostymart | Views: ' + Y.randomViews() + ' | Added on: ' + Y.randomDate();

  try {
    const videos = await Y.loadVideos();
    const selected = videos.find(function (v) { return v.title === title; }) || videos[0];
    if (selected) {
      const frame = document.getElementById('video-iframe');
      frame.src = selected.embed_link;
      frame.title = selected.title;
      document.getElementById('video-title').textContent = selected.title;
      document.title = selected.title + ' - Youtoob';
    }
    videos.filter(function (v) { return v !== selected; }).forEach(function (video) {
      const link = Y.el('a', 'recommended-link');
      link.href = Y.videoLink(video);
      const thumb = Y.el('div', 'recommended-thumbnail');
      const img = Y.el('img');
      img.src = video.thumbnail_url;
      img.alt = '';
      img.loading = 'lazy';
      thumb.appendChild(img);
      thumb.appendChild(Y.el('span', 'video-duration', '1:51'));
      const text = Y.el('div', 'recommended-info');
      text.appendChild(Y.el('p', 'recommended-title', video.title));
      const meta = Y.el('div', 'recommended-metadata');
      meta.appendChild(Y.el('div', 'recommended-date', 'Posted on ' + Y.randomDate()));
      meta.appendChild(Y.el('div', 'recommended-views', Y.randomViews() + ' views'));
      text.appendChild(meta);
      link.appendChild(thumb);
      link.appendChild(text);
      const item = Y.el('div', 'recommended-video-item');
      item.appendChild(link);
      list.appendChild(item);
    });
  } catch (error) {
    Y.showError(list, 'Videos could not be loaded.');
  }

  try {
    const data = await Y.loadJson('js/comments.json');
    const all = Array.isArray(data) ? data : data && data.comments;
    if (!Array.isArray(all)) throw new Error('shape');
    all.slice().sort(function () { return 0.5 - Math.random(); }).slice(0, 5).forEach(function (c) {
      if (!c || typeof c.username !== 'string' || typeof c.comment !== 'string') return;
      const p = Y.el('p');
      p.appendChild(Y.el('strong', null, c.username));
      p.appendChild(document.createTextNode(': ' + c.comment));
      const div = Y.el('div', 'comment');
      div.appendChild(p);
      comments.appendChild(div);
    });
  } catch (error) {
    Y.showError(comments, 'Comments could not be loaded.');
  }
});
