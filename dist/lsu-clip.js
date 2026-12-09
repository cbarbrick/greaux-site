(() => {
  const dialog = document.querySelector('#lsu-clip');
  const player = dialog.querySelector('.lsu-clip-player');
  const source = dialog.querySelector('.clip-source');
  let trigger;

  function openClip(event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (typeof dialog.showModal !== 'function') {
      if (event.currentTarget.tagName === 'BUTTON') location.assign(source.href);
      return;
    }
    event.preventDefault();
    if (dialog.open) return;
    trigger = event.currentTarget;
    const frame = document.createElement('iframe');
    frame.title = dialog.querySelector('#lsu-clip-title').textContent;
    frame.src = 'https://www.youtube-nocookie.com/embed/tJeMzQYhNhs?start=582&end=588&autoplay=1&playsinline=1&rel=0';
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    dialog.showModal();
    player.replaceChildren(frame);
  }

  document.querySelectorAll('[data-lsu-clip]').forEach(control => control.addEventListener('click', openClip));
  dialog.addEventListener('click', event => {
    if (event.target === dialog) {
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right ||
          event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    }
  });
  dialog.addEventListener('close', () => {
    player.replaceChildren();
    trigger?.focus({ preventScroll: true });
  });
})();
