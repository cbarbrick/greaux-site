(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('[data-showcase]').forEach(row => {
    const track = row.querySelector('.showcase-track');
    const cards = [...track.children];
    const controls = row.querySelector('.showcase-controls');
    const previous = controls.querySelector('[data-direction="-1"]');
    const next = controls.querySelector('[data-direction="1"]');
    const position = controls.querySelector('.showcase-position');
    function update() {
      const left = track.scrollLeft;
      const max = track.scrollWidth - track.clientWidth;
      previous.disabled = left <= 2;
      next.disabled = left >= max - 2;
      const index = cards.reduce((nearest, card, i) =>
        Math.abs(card.offsetLeft - cards[0].offsetLeft - left) < Math.abs(cards[nearest].offsetLeft - cards[0].offsetLeft - left) ? i : nearest, 0);
      position.textContent = `${String(index + 1).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')}`;
    }
    function move(direction) {
      const step = cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : track.clientWidth;
      track.scrollBy({left: direction * step, behavior: reducedMotion.matches ? 'instant' : 'smooth'});
    }
    controls.hidden = false;
    controls.addEventListener('click', event => {
      const button = event.target.closest('[data-direction]');
      if (button) move(Number(button.dataset.direction));
    });
    track.addEventListener('keydown', event => {
      if (event.target !== track || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
      event.preventDefault();
      move(event.key === 'ArrowRight' ? 1 : -1);
    });
    track.addEventListener('scroll', update, {passive: true});
    new ResizeObserver(update).observe(track);
    update();
  });
})();
