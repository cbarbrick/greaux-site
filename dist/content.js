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
  const dialog = document.querySelector('#content-dialog');
  const player = document.querySelector('.content-player');
  const original = document.querySelector('.content-original');
  const message = document.querySelector('.content-player-message');
  const metric = document.querySelector('.content-dialog-metric');
  const previews = [...document.querySelectorAll('.content-preview[data-embed]')];
  let opener;
  let currentVideo;
  let loadingTimer;

  function openVideo(link) {
    if (!dialog.showModal) return;
    const card = link.closest('.content-card');
    if (card.hidden) setCategory(card.dataset.category);
    opener = link;
    currentVideo = card.id;
    clearTimeout(loadingTimer);
    const brand = card.querySelector('h3').textContent;
    document.querySelector('#content-dialog-title').textContent = `${brand}: ${link.dataset.title}`;
    const views = card.querySelector('.showcase-result strong').textContent.replace('views', '').trim();
    metric.textContent = `${views} ${link.dataset.platform.replace(' Shop', '')} views · Recorded Dec. 7–8, 2026`;
    original.href = link.href;
    original.textContent = `Watch on ${link.dataset.platform.replace(' Shop', '')}`;
    message.textContent = 'Loading video…';
    message.hidden = false;
    player.setAttribute('aria-busy', 'true');
    dialog.classList.toggle('is-landscape', link.dataset.platform === 'YouTube');
    const iframe = document.createElement('iframe');
    iframe.title = link.dataset.title;
    iframe.src = link.dataset.embed;
    iframe.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    iframe.addEventListener('load', () => {
      if (!player.contains(iframe)) return;
      clearTimeout(loadingTimer);
      player.setAttribute('aria-busy', 'false');
      message.hidden = true;
    });
    function showFallback() {
      if (!player.contains(iframe)) return;
      player.setAttribute('aria-busy', 'false');
      message.textContent = 'If the video doesn’t load, open the original post below.';
      message.hidden = false;
    }
    iframe.addEventListener('error', showFallback);
    loadingTimer = setTimeout(showFallback, 12000);
    player.replaceChildren(iframe);
    document.body.classList.add('modal-open');
    if (!dialog.open) dialog.showModal();
    const url = new URL(location.href);
    url.searchParams.set('video', card.id);
    history.replaceState(null, '', url);
  }

  previews.forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !dialog.showModal) return;
      event.preventDefault();
      openVideo(link);
    });
  });
  document.querySelector('.content-dialog-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    const bounds = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom)) dialog.close();
  });
  dialog.addEventListener('close', () => {
    clearTimeout(loadingTimer);
    player.replaceChildren();
    player.setAttribute('aria-busy', 'false');
    document.body.classList.remove('modal-open');
    const url = new URL(location.href);
    if (url.searchParams.get('video') === currentVideo) {
      url.searchParams.delete('video');
      history.replaceState(null, '', url);
    }
    currentVideo = null;
    opener?.focus();
  });
  function syncLocation() {
    const params = new URLSearchParams(location.search);
    filterPosts(params.get('category') || 'all');
    const selected = previews.find(link => link.closest('.content-card').id === params.get('video'));
    if (selected) openVideo(selected);
    else if (dialog.open) dialog.close();
  }
  window.addEventListener('popstate', syncLocation);
  syncLocation();
})();
