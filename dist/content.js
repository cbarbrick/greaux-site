(() => {
  const filters = document.querySelector('.content-filters');
  const cards = [...document.querySelectorAll('.content-card')];
  const context = document.querySelector('.content-context');
  const count = document.querySelector('.content-count');
  const brandFilter = document.querySelector('.brand-filter');
  const brandSelect = brandFilter.querySelector('select');
  const groups = [...document.querySelectorAll('[data-work-group]')];
  const brandNames = {
    ripit: 'RIPIT', motion: 'MOTION', amazon: 'Amazon', disney: 'Disney+',
    firetv: 'Amazon Fire TV', marvel: 'Marvel Studios',
    popsecret: 'Pop Secret', genaya: 'Genaya'
  };
  const descriptions = {
    all: 'Brand campaigns, creator content, and TikTok Shop.',
    brands: 'Brand-channel highlights and creator partnerships.',
    creators: 'Dylan & Charlotte. Behind the content.',
    shop: 'Product discovery with @flowercrownbarbie.'
  };
  function filterPosts(category) {
    const brand = Object.hasOwn(brandNames, category) ? category : null;
    if (brand) category = 'brands';
    else if (!Object.hasOwn(descriptions, category)) category = 'all';
    let total = 0;
    cards.forEach(card => {
      const creditedBrands = [card.dataset.brand, ...(card.dataset.partners || '').split(' ')];
      card.hidden = (category !== 'all' && card.dataset.category !== category) ||
        Boolean(brand && !creditedBrands.includes(brand));
      if (!card.hidden) total++;
    });
    groups.forEach(group => { group.hidden = !group.querySelector('.content-card:not([hidden])'); });
    filters.querySelectorAll('button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.filter === (brand === "ripit" || brand === "motion" ? brand : category))));
    brandFilter.hidden = !['all', 'brands'].includes(category);
    brandSelect.value = brand || 'all';
    document.querySelector('#group-brands').textContent = brand ? `${brandNames[brand]} highlights` : 'Brand campaigns';
    context.textContent = brand ? `Selected ${brandNames[brand]} posts.` : descriptions[category];
    count.textContent = `${total} ${total === 1 ? 'post' : 'posts'}`;
  }
  filters.hidden = false;
  filterPosts(new URLSearchParams(location.search).get('category') || 'all');
  function setCategory(category) {
    filterPosts(category);
    const url = new URL(location.href);
    if (category === 'all') url.searchParams.delete('category');
    else url.searchParams.set('category', category);
    history.replaceState(null, '', url);
  }
  filters.addEventListener('click', event => {
    const button = event.target.closest('[data-filter]');
    if (button) setCategory(button.dataset.filter);
  });
  brandSelect.addEventListener('change', () => setCategory(brandSelect.value === 'all' ? 'brands' : brandSelect.value));
  window.addEventListener('popstate', () => filterPosts(new URLSearchParams(location.search).get('category') || 'all'));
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
