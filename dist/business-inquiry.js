(() => {
  const challenges = {
    distribution: { text: 'I have a lot of content but don’t know how to distribute it.', service: 'Mass media distribution' },
    campaign: { text: 'I’m preparing for a big moment.', service: 'Social strategy' },
    'paid-social': { text: 'I have good ad sets, but they aren’t running properly.', service: 'Paid social' },
    consulting: { text: 'Everything is going well. I’m just not hitting the numbers I want.', service: 'Social strategy' },
    other: { text: 'Other', service: null }
  };
  const draftKey = 'greaux-business-inquiry';
  const intake = document.querySelector('#business-intake-form');

  if (intake) {
    const details = document.querySelector('#business-details');
    const optional = document.querySelector('#business-details-optional');
    const updateRequired = () => {
      details.required = intake.elements.challenge.value === 'other';
      optional.hidden = details.required;
      details.setCustomValidity('');
    };
    intake.addEventListener('change', updateRequired);
    window.addEventListener('pageshow', updateRequired);
    details.addEventListener('input', () => details.setCustomValidity(''));
    updateRequired();

    intake.addEventListener('submit', event => {
      event.preventDefault();
      const challenge = intake.elements.challenge.value;
      if (!Object.hasOwn(challenges, challenge)) return;
      const notes = details.value.trim();
      if (challenge === 'other' && !notes) {
        details.setCustomValidity('Please tell us what you need help with.');
        details.reportValidity();
        return;
      }
      const next = new URL('/contact/', location.origin);
      next.searchParams.set('challenge', challenge);
      try {
        sessionStorage.setItem(draftKey, JSON.stringify({ challenge, details: notes }));
      } catch {
        // A fragment keeps the notes out of server requests if storage is blocked.
        next.hash = new URLSearchParams({ details: notes }).toString();
      }
      location.assign(next.href);
    });
  }

  const inquiry = document.querySelector('#inquiry-form');
  const challenge = new URLSearchParams(location.search).get('challenge');
  if (!inquiry || !Object.hasOwn(challenges, challenge)) return;

  let notes = '';
  try {
    const saved = JSON.parse(sessionStorage.getItem(draftKey));
    if (saved?.challenge === challenge && typeof saved.details === 'string') notes = saved.details.slice(0, 2000);
  } catch { /* The contact form still works when storage is unavailable. */ }
  const fragment = new URLSearchParams(location.hash.slice(1));
  if (fragment.has('details')) {
    notes = fragment.get('details').slice(0, 2000);
    history.replaceState(null, '', location.pathname + location.search);
    try { sessionStorage.setItem(draftKey, JSON.stringify({ challenge, details: notes })); } catch {}
  }
  const selected = challenges[challenge];
  if (!inquiry.elements.project.value) {
    inquiry.elements.project.value = `Business challenge: ${selected.text}${notes ? `\n\nDetails: ${notes}` : ''}`;
  }
  inquiry.querySelectorAll('input[name="service"]').forEach(input => {
    if (input.value === selected.service) input.checked = true;
  });
})();
