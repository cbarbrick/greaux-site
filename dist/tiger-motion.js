(() => {
  const canvas = document.querySelector('.hero-tiger-animation');
  const context = canvas?.getContext('2d', { alpha: false });
  if (!context) return;

  // Keep the decoder off the page so browsers can't overlay player buttons on the artwork.
  const video = document.createElement('video');
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.disablePictureInPicture = true;
  video.disableRemotePlayback = true;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const connection = navigator.connection;
  let visible = !('IntersectionObserver' in window);
  let failed = false;
  let framePending = false;

  const motionAllowed = () => !reducedMotion.matches && !connection?.saveData && !failed && document.documentElement.dataset.motion !== 'paused';

  const drawFrame = () => {
    framePending = false;
    if (video.paused || !visible || document.hidden || !motionAllowed()) return;
    if (video.readyState >= video.HAVE_CURRENT_DATA) {
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      canvas.classList.add('is-ready');
    }
    framePending = true;
    if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(drawFrame);
    else requestAnimationFrame(drawFrame);
  };

  const syncPlayback = () => {
    if (!motionAllowed()) {
      video.pause();
      canvas.classList.remove('is-ready');
      return;
    }
    if (!visible || document.hidden) {
      video.pause();
      return;
    }
    if (!video.hasAttribute('src')) video.src = canvas.dataset.src;
    // Muted inline playback may still be declined by a browser or battery saver.
    // Keep the still image when autoplay is unavailable.
    video.play().catch(() => canvas.classList.remove('is-ready'));
  };

  video.addEventListener('playing', () => {
    if (!framePending) drawFrame();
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
    observer.observe(canvas.closest('.hero-tiger'));
  }
  syncPlayback();
})();
