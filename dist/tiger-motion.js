(() => {
  const video = document.querySelector('#hero-tiger-video');
  if (!video) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const connection = navigator.connection;
  let visible = !('IntersectionObserver' in window);
  let failed = false;

  const motionAllowed = () => !reducedMotion.matches && !connection?.saveData && !failed && document.documentElement.dataset.motion !== 'paused';

  const syncPlayback = () => {
    if (!motionAllowed()) {
      video.pause();
      video.classList.remove('is-ready');
      return;
    }
    if (!visible || document.hidden) {
      video.pause();
      return;
    }
    if (!video.hasAttribute('src')) video.src = video.dataset.src;
    // Muted inline playback may still be declined by a browser or battery saver.
    // Keep the still image when autoplay is unavailable.
    video.play().catch(() => video.classList.remove('is-ready'));
  };

  video.muted = true;
  video.addEventListener('playing', () => {
    if (!motionAllowed() || !visible || document.hidden) {
      video.pause();
      return;
    }
    video.classList.add('is-ready');
  });
  video.addEventListener('error', () => {
    failed = true;
    syncPlayback();
  });
  reducedMotion.addEventListener('change', syncPlayback);
  window.addEventListener('greaux:motionchange', syncPlayback);
  connection?.addEventListener?.('change', syncPlayback);
  document.addEventListener('visibilitychange', syncPlayback);

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncPlayback();
    }, { threshold: 0 });
    observer.observe(video.closest('.hero-tiger'));
  }
  syncPlayback();
})();
