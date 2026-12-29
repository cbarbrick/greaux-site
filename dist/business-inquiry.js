(() => {
  const chooser = document.querySelector('#business-chooser, #creator-chooser');
  if (chooser && typeof chooser.showModal === 'function') {
    const openers = [...document.querySelectorAll('[data-open-business-chooser], [data-open-creator-chooser]')];
    let returnFocus = openers[0];
    const openChooser = () => {
      if (chooser.open) return;
      chooser.showModal();
      document.body.classList.add('modal-open');
      // Let the Brands heading take focus without highlighting the first answer.
      if (chooser.querySelector('[autofocus]')) chooser.scrollTop = 0;
      else chooser.querySelector('.business-choice').focus();
    };
    openers.forEach(opener => opener.addEventListener('click', event => {
      event.preventDefault();
      returnFocus = opener;
      openChooser();
    }));
    chooser.addEventListener('close', () => {
      document.body.classList.remove('modal-open');
      returnFocus?.focus({ preventScroll: true });
    });
    chooser.addEventListener('keydown', event => {
      if (event.key !== 'Tab') return;
      const controls = [...chooser.querySelectorAll('button:not([disabled]), a[href]')];
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
    chooser.addEventListener('click', event => {
      const bounds = chooser.getBoundingClientRect();
      if (event.target === chooser && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) chooser.close();
    });
    window.addEventListener('pageshow', event => { if (event.persisted) openChooser(); });
    openChooser();
  }

  const challenges = {
    'creator-ideas': { text: 'I’m looking for better content ideas and hooks.', service: 'Social strategy' },
    'creator-distribution': { text: 'I have content, but need more people to see it.', service: 'Mass media distribution' },
    'creator-brand-deals': { text: 'I want brand deals and UGC opportunities.', service: 'Creator partnerships' },
    'creator-growth': { text: 'I’m posting consistently, but my growth has stalled.', service: 'Growth consulting' },
    'creator-getting-started': { text: 'I’m just getting started.', service: 'Social strategy' },
    'creator-other': { text: 'I’d like help finding the right support for my content.', service: null },
    distribution: { text: 'We have tons of content but struggle to get it seen.', service: 'Mass media distribution' },
    campaign: { text: 'We have a major launch coming up and need exposure.', service: 'Campaign planning' },
    'paid-social': { text: 'We’re spending money on ads without seeing results.', service: 'Paid social' },
    consulting: { text: 'We’re growing, but we know we could be doing better.', service: 'Growth consulting' },
    'getting-started': { text: 'We’re starting from scratch and need direction.', service: 'Growth consulting' },
    other: { text: 'Something else.', service: null }
  };
  const inquiry = document.querySelector('#inquiry-form');
  if (!inquiry) return;
  const params = new URLSearchParams(location.search);
  const challenge = params.get('challenge');
  const services = {
    'social-management': 'Social media management',
    'creator-content': 'Creator partnerships',
    'tiktok-shop': 'TikTok Shop',
    'digital-systems': 'Websites & AI'
  };
  const selected = Object.hasOwn(challenges, challenge) ? challenges[challenge] : null;
  const service = selected?.service || services[params.get('service')];
  if (selected) {
    const context = challenge.startsWith('creator-') ? 'Creator goal' : 'Business challenge';
    const summary = document.querySelector('#selected-challenge');
    if (summary) { summary.textContent = `${context}: ${selected.text}`; summary.hidden = false; }
    if (inquiry.elements.challenge) inquiry.elements.challenge.value = selected.text;
    const label = document.querySelector('#project-label');
    if (label) label.textContent = 'Tell us more';
  }
  inquiry.querySelectorAll('input[name="service"]').forEach(input => {
    if (input.value === service) input.checked = true;
  });
})();
