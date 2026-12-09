(() => {
  const motion = document.querySelector('.motion-setting');
  motion?.addEventListener('click', () => {
    const paused = document.documentElement.dataset.motion !== 'paused';
    document.documentElement.dataset.motion = paused ? 'paused' : 'playing';
    motion.textContent = paused ? 'Resume motion' : 'Pause motion';
    motion.setAttribute('aria-pressed', String(paused));
  });
  function setupBrandOrbit(orbit) {
    const bubbles = [...orbit.querySelectorAll('.brand-bubble')];
    const panels = new Map([...document.querySelectorAll('.brand-detail')].map(panel => [panel.dataset.case, panel]));
    const preview = orbit.querySelector('.brand-preview');
    const name = preview.querySelector('.preview-brand');
    const title = preview.querySelector('.preview-title');
    const summary = preview.querySelector('.preview-summary');
    const canHover = window.matchMedia('(any-hover: hover) and (any-pointer: fine)');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let active = null;
    let hovered = null;
    let focused = null;
    let timer;
    let layoutFrame;

    function selectBrand(id) {
      bubbles.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.brand === id)));
      panels.forEach((panel, key) => {
        panel.hidden = key !== id;
        if (panel.hidden) panel.querySelectorAll('iframe').forEach(frame => frame.remove());
      });
    }

    function hidePreview() {
      clearTimeout(timer);
      if (active) {
        active.removeAttribute('data-previewing');
        active.removeAttribute('aria-describedby');
      }
      active = null;
      preview.hidden = true;
    }

    function dismissPreview() {
      hovered = null;
      focused = null;
      hidePreview();
    }

    function positionPreview() {
      if (!active) return;
      const anchor = active.getBoundingClientRect();
      if (anchor.bottom <= 0 || anchor.top >= window.innerHeight) {
        dismissPreview();
        return;
      }
      const bounds = orbit.getBoundingClientRect();
      const mid = anchor.left + anchor.width / 2;
      const width = preview.offsetWidth;
      const height = preview.offsetHeight;
      const inset = 12;
      const gap = 9;
      const left = Math.max(inset, Math.min(mid - width / 2, document.documentElement.clientWidth - width - inset));
      const above = anchor.top >= height + gap + inset || anchor.top > window.innerHeight - anchor.bottom;
      const top = above ? anchor.top - height - gap : anchor.bottom + gap;
      preview.style.left = (left - bounds.left) + 'px';
      preview.style.top = (top - bounds.top) + 'px';
      preview.style.setProperty('--arrow', Math.max(16, Math.min(width - 16, mid - left)) + 'px');
      preview.dataset.side = above ? 'above' : 'below';
    }

    function schedulePosition() {
      if (!active || layoutFrame) return;
      layoutFrame = requestAnimationFrame(() => {
        layoutFrame = null;
        positionPreview();
      });
    }

    function showPreview(button) {
      clearTimeout(timer);
      if (active === button) return;
      hidePreview();
      const panel = panels.get(button.dataset.brand);
      active = button;
      name.textContent = panel.querySelector('.case-label').textContent;
      title.textContent = panel.dataset.previewTitle || panel.querySelector('h3').textContent;
      summary.textContent = panel.dataset.previewSummary;
      preview.style.setProperty('--preview-accent', getComputedStyle(button).getPropertyValue('--accent'));
      button.setAttribute('data-previewing', '');
      button.setAttribute('aria-describedby', preview.id);
      preview.hidden = false;
      positionPreview();
    }

    function settlePreview() {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (!preview.hidden && preview.matches(':hover')) return;
        const next = hovered || focused;
        if (next) showPreview(next);
        else hidePreview();
      }, 200);
    }

    bubbles.forEach(button => {
      button.addEventListener('pointerenter', event => {
        if (!canHover.matches || event.pointerType === 'touch') return;
        hovered = button;
        clearTimeout(timer);
        timer = setTimeout(() => {
          if (hovered === button && button.matches(':hover')) showPreview(button);
        }, active ? 60 : 140);
      });
      button.addEventListener('pointerleave', () => {
        if (hovered !== button) return;
        hovered = null;
        settlePreview();
      });
      button.addEventListener('focus', () => {
        if (!button.matches(':focus-visible')) return;
        focused = button;
        showPreview(button);
      });
      button.addEventListener('blur', () => {
        if (focused !== button) return;
        focused = null;
        settlePreview();
      });
      button.addEventListener('click', event => {
        dismissPreview();
        selectBrand(button.dataset.brand);
        const touch = event.pointerType === 'touch' || (!canHover.matches && event.detail > 0);
        if (touch && !button.hasAttribute('data-lsu-clip')) {
          const panel = panels.get(button.dataset.brand);
          if (panel.getBoundingClientRect().top > window.innerHeight - 120) {
            const animate = !reduceMotion.matches && document.documentElement.dataset.motion !== 'paused';
            panel.scrollIntoView({ block: 'start', behavior: animate ? 'smooth' : 'instant' });
          }
        }
      });
    });

    preview.addEventListener('pointerenter', () => clearTimeout(timer));
    preview.addEventListener('pointerleave', settlePreview);
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') dismissPreview();
    });
    document.addEventListener('pointerdown', event => {
      if (!orbit.contains(event.target)) dismissPreview();
    });
    window.addEventListener('scroll', schedulePosition, { passive: true });
    window.addEventListener('resize', schedulePosition);
    const fromUrl = new URLSearchParams(location.search).get('case');
    selectBrand(panels.has(fromUrl) ? fromUrl : 'ripit');
  }

  const orbit = document.querySelector('.brand-orbit');
  if (orbit) setupBrandOrbit(orbit);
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
