(() => {
  const filters = document.querySelector('.content-filters');
  const cards = [...document.querySelectorAll('.content-card')];
  const context = document.querySelector('.content-context');
  const count = document.querySelector('.content-count');
  const descriptions = {
    all: 'Creator content, brand campaigns, and TikTok Shop.',
    creators: 'Dylan & Charlotte. Behind the content.',
    ripit: 'From RIPIT’s brand channel.',
    motion: 'From MOTION’s brand channel.',
    shop: 'Product discovery with @flowercrownbarbie.'
  };
  function filterPosts(category) {
    if (!Object.hasOwn(descriptions, category)) category = 'all';
    let total = 0;
    cards.forEach(card => {
      card.hidden = category !== 'all' && card.dataset.category !== category;
      if (!card.hidden) total++;
    });
    filters.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === category)));
    context.textContent = descriptions[category];
    count.textContent = `${total} ${total === 1 ? 'post' : 'posts'}`;
  }
  filters.hidden = false;
  filterPosts(new URLSearchParams(location.search).get('category') || 'all');
  filters.addEventListener('click', event => {
    const button = event.target.closest('[data-filter]');
    if (!button) return;
    const category = button.dataset.filter;
    filterPosts(category);
    const url = new URL(location.href);
    if (category === 'all') url.searchParams.delete('category');
    else url.searchParams.set('category', category);
    history.replaceState(null, '', url);
  });
  const dialog = document.querySelector('#content-dialog');
  const player = document.querySelector('.content-player');
  const original = document.querySelector('.content-original');
  const message = document.querySelector('.content-player-message');
  let opener;
  document.querySelectorAll('.content-preview[data-embed]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !dialog.showModal) return;
      event.preventDefault();
      opener = link;
      document.querySelector('#content-dialog-title').textContent = link.dataset.title;
      original.href = link.href;
      original.textContent = `Watch on ${link.dataset.platform}`;
      message.hidden = true;
      dialog.classList.toggle('is-landscape', link.dataset.platform === 'YouTube');
      const iframe = document.createElement('iframe');
      iframe.title = link.dataset.title;
      iframe.src = link.dataset.embed;
      iframe.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      player.replaceChildren(iframe);
      document.body.classList.add('modal-open');
      dialog.showModal();
    });
  });
  document.querySelector('.content-dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => {
    player.replaceChildren();
    document.body.classList.remove('modal-open');
    opener?.focus();
  });
})();
