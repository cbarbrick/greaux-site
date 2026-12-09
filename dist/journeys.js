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
    const panelGroup = orbit.parentElement.querySelector('.brand-case-panels');
    const panels = new Map([...panelGroup.querySelectorAll('.brand-detail')].map(panel => [panel.dataset.case, panel]));
    const preview = orbit.querySelector('.brand-preview');
    const name = preview.querySelector('.preview-brand');
    const title = preview.querySelector('.preview-title');
    const summary = preview.querySelector('.preview-summary');
    const canHover = window.matchMedia('(any-hover: hover) and (any-pointer: fine)');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let active = null;
    let previewBounds = null;
    let readingPreview = false;
    let hovered = null;
    let focused = null;
    let pinned = null;
    let displayed = null;
    let timer;
    let layoutFrame;

    function showDetails(id) {
      if (displayed === id) return;
      displayed = id;
      panelGroup.hidden = id === null;
      panels.forEach((panel, key) => {
        panel.hidden = key !== id;
        if (panel.hidden) panel.querySelectorAll('iframe').forEach(frame => frame.remove());
      });
    }

    function pinBrand(id) {
      pinned = id;
      bubbles.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.brand === id)));
      showDetails(id);
    }

    function hidePreview() {
      clearTimeout(timer);
      if (active) {
        active.removeAttribute('data-previewing');
        active.removeAttribute('aria-describedby');
      }
      active = null;
      previewBounds = null;
      readingPreview = false;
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
        if (!panelGroup.matches(':hover, :focus-within')) showDetails(pinned);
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
      previewBounds = { left, top, right: left + width, bottom: top + height };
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
      showDetails(button.dataset.brand);
      if (active === button) return;
      hidePreview();
      const panel = panels.get(button.dataset.brand);
      active = button;
      name.textContent = panel.querySelector('.case-label').textContent;
      title.textContent = panel.dataset.previewTitle || panel.querySelector('h3').textContent;
      summary.textContent = panel.dataset.previewSummary;
      button.setAttribute('data-previewing', '');
      button.setAttribute('aria-describedby', preview.id);
      preview.hidden = false;
      positionPreview();
    }

    function settlePreview() {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (readingPreview && !hovered) return;
        if (!panelGroup.hidden && panelGroup.matches(':hover, :focus-within')) {
          hidePreview();
          return;
        }
        const next = hovered || focused;
        if (next) showPreview(next);
        else {
          hidePreview();
          showDetails(pinned);
        }
      }, 360);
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
        const id = button.dataset.brand;
        const opensClip = button.hasAttribute('data-lsu-clip');
        pinBrand(pinned === id && !opensClip ? null : id);
        const touch = event.pointerType === 'touch' || (!canHover.matches && event.detail > 0);
        if (touch && pinned && !opensClip) {
          const panel = panels.get(button.dataset.brand);
          if (panel.getBoundingClientRect().top > window.innerHeight - 120) {
            const animate = !reduceMotion.matches && document.documentElement.dataset.motion !== 'paused';
            panel.scrollIntoView({ block: 'start', behavior: animate ? 'smooth' : 'instant' });
          }
        }
      });
    });

    // The card is transparent to clicks. Keep it readable over open space,
    // while the actual logo under the pointer gets its own hover and click.
    document.addEventListener('pointermove', event => {
      if (!previewBounds || event.pointerType === 'touch') return;
      const { left, right, top, bottom } = previewBounds;
      const inside = !event.target.closest('.brand-bubble') &&
        event.clientX >= left && event.clientX <= right &&
        event.clientY >= top && event.clientY <= bottom;
      if (inside === readingPreview) return;
      readingPreview = inside;
      if (!hovered) settlePreview();
    }, { passive: true });
    document.addEventListener('pointerout', event => {
      if (readingPreview && !event.relatedTarget) {
        readingPreview = false;
        settlePreview();
      }
    });
    // Keep the case available while its links or embedded media are in use.
    panelGroup.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'touch') hidePreview();
    });
    panelGroup.addEventListener('pointerleave', settlePreview);
    panelGroup.addEventListener('focusin', hidePreview);
    panelGroup.addEventListener('focusout', settlePreview);

    function clearSelection() {
      dismissPreview();
      pinBrand(null);
    }

    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return;
      if (panelGroup.contains(document.activeElement)) {
        bubbles.find(button => button.dataset.brand === displayed)?.focus({ preventScroll: true });
      }
      clearSelection();
    });
    document.addEventListener('pointerdown', event => {
      if (orbit.contains(event.target) || panelGroup.contains(event.target) || event.target.closest('dialog[open]')) return;
      clearSelection();
    });
    window.addEventListener('scroll', schedulePosition, { passive: true });
    window.addEventListener('resize', schedulePosition);
    const fromUrl = new URLSearchParams(location.search).get('case');
    pinBrand(panels.has(fromUrl) ? fromUrl : null);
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
