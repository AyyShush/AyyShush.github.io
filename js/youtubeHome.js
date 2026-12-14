document.addEventListener('DOMContentLoaded', async function () {
  const Y = window.Youtoob;
  const grid = document.getElementById('videos-grid');
  try {
    const videos = await Y.loadVideos();
    videos.forEach(function (video) {
      const item = Y.el('div', 'video-thumbnail');
      const link = Y.el('a');
      link.href = Y.videoLink(video);
      const img = Y.el('img');
      img.src = video.thumbnail_url;
      img.alt = '';
      img.loading = 'lazy';
      link.appendChild(img);
      link.appendChild(Y.el('p', null, video.title));
      item.appendChild(link);
      item.appendChild(Y.el('p', 'views', Y.randomViews() + ' views | Added: ' + Y.randomDate()));
      grid.appendChild(item);
    });
    if (!videos.length) Y.showError(grid, 'No videos to show.');
  } catch (error) {
    Y.showError(grid, 'The videos could not be loaded. Try Refresh.');
  }
});
