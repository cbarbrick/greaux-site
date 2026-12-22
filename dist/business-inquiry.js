(() => {
  const chooser = document.querySelector('#business-chooser');
  if (chooser && typeof chooser.showModal === 'function') {
    const openers = [...document.querySelectorAll('[data-open-business-chooser]')];
    let returnFocus = openers[0];
    const openChooser = () => {
      if (chooser.open) return;
      chooser.showModal();
      document.body.classList.add('modal-open');
      chooser.querySelector('.business-choice').focus();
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
    distribution: { text: 'I have a lot of content but don’t know how to distribute it.', service: 'Mass media distribution' },
    campaign: { text: 'I’m preparing for a big moment.', service: 'Campaign planning' },
    'paid-social': { text: 'I have good ad sets, but they aren’t running properly.', service: 'Paid social' },
    consulting: { text: 'Everything is going well. I’m just not hitting the numbers I want.', service: 'Growth consulting' },
    'getting-started': { text: 'I’m just getting started.', service: 'Growth consulting' },
    other: { text: 'I’d like help finding the right services for my business.', service: null }
  };
  const inquiry = document.querySelector('#inquiry-form');
  const challenge = new URLSearchParams(location.search).get('challenge');
  if (!inquiry || !Object.hasOwn(challenges, challenge)) return;

  const selected = challenges[challenge];
  if (!inquiry.elements.project.value) inquiry.elements.project.value = `Business challenge: ${selected.text}\n\n`;
  inquiry.querySelectorAll('input[name="service"]').forEach(input => {
    if (input.value === selected.service) input.checked = true;
  });
})();
