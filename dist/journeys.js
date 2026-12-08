(() => {
  const motion = document.querySelector('.motion-setting');
  motion?.addEventListener('click', () => {
    const paused = document.documentElement.dataset.motion !== 'paused';
    document.documentElement.dataset.motion = paused ? 'paused' : 'playing';
    motion.textContent = paused ? 'Resume motion' : 'Pause motion';
    motion.setAttribute('aria-pressed', String(paused));
  });
  const bubbles = [...document.querySelectorAll('.brand-bubble')];
  const details = [...document.querySelectorAll('.brand-detail')];
  const hover = window.matchMedia('(hover:hover) and (pointer:fine)');
  let selected = '';
  let pinned = false;
  let hoverTimer;
  function chooseBrand(id) {
    if (selected === id) return;
    selected = id;
    bubbles.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.brand === id)));
    details.forEach(panel => {
      panel.hidden = panel.dataset.case !== id;
      if (panel.hidden) panel.querySelectorAll('iframe').forEach(frame => frame.remove());
    });
  }
  bubbles.forEach(button => {
    button.addEventListener('pointerenter', () => {
      clearTimeout(hoverTimer);
      if (hover.matches && !pinned) hoverTimer = setTimeout(() => chooseBrand(button.dataset.brand), 150);
    });
    button.addEventListener('pointerleave', () => clearTimeout(hoverTimer));
    button.addEventListener('focus', () => { clearTimeout(hoverTimer); pinned = true; chooseBrand(button.dataset.brand); });
    button.addEventListener('click', () => { clearTimeout(hoverTimer); pinned = true; chooseBrand(button.dataset.brand); });
  });
  document.querySelector('.brand-proof')?.addEventListener('pointerleave', () => { clearTimeout(hoverTimer); pinned = false; });
  if (bubbles.length) chooseBrand(new URLSearchParams(location.search).get('case') && bubbles.some(b=>b.dataset.brand===new URLSearchParams(location.search).get('case')) ? new URLSearchParams(location.search).get('case') : 'ripit');
  document.querySelectorAll('.case-play').forEach(button => button.addEventListener('click', () => {
    const holder = button.closest('.case-film');
    if (holder.querySelector('iframe')) return;
    const frame = document.createElement('iframe');
    frame.src = button.dataset.embed;
    frame.title = 'Dylan and Charlotte — Disney+ paid social promotion';
    frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    holder.append(frame);
  }));
  window.addEventListener('message', event => {
    if (event.origin !== 'https://www.tiktok.com' || !event.data?.['x-tiktok-player'] || event.data.type !== 'onPlayerError') return;
    const frame = [...document.querySelectorAll('.case-film iframe')].find(f=>f.contentWindow===event.source);
    if (!frame) return;
    frame.remove();
    document.querySelector('.case-play').hidden = true;
    const link = document.querySelector('#disney-original');
    link.textContent = 'Watch the campaign on TikTok';
    document.querySelector('#disney-playback-note').hidden = false;
  });
})();
