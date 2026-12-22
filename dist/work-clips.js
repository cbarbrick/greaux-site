(() => {
  const dialog = document.querySelector('#work-clip-dialog');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const player = dialog.querySelector('.work-clip-player');
  const title = dialog.querySelector('#work-clip-title');
  const fallback = dialog.querySelector('.work-clip-fallback');
  let opener;
  let video;

  document.querySelectorAll('[data-work-clip]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (dialog.open) return;
      opener = link;
      title.textContent = link.dataset.title;
      fallback.hidden = true;
      fallback.querySelector('a').href = link.href;
      video = document.createElement('video');
      video.controls = true;
      video.playsInline = true;
      video.preload = 'none';
      video.poster = link.querySelector('img').src;
      video.setAttribute('aria-label', link.dataset.title);
      video.src = link.href;
      video.addEventListener('error', () => { fallback.hidden = false; });
      player.replaceChildren(video);
      document.body.classList.add('modal-open');
      dialog.showModal();
      video.play().catch(() => {});
    });
  });

  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (video) {
      video.pause();
      video.removeAttribute('src');
      video.load();
      video = null;
    }
    player.replaceChildren();
    document.body.classList.remove('modal-open');
    opener?.focus({ preventScroll: true });
  });
})();
