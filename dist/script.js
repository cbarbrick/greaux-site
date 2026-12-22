const legacyPages = { '#services': '/services/', '#experience': '/experience/', '#studio': '/about/', '#contact': '/contact/' };
if ((location.pathname === '/' || location.pathname === '/index.html') && legacyPages[location.hash]) {
  location.replace(legacyPages[location.hash]);
}

const menuButton = document.querySelector('.menu-toggle');
const mobileMenu = document.querySelector('#mobile-nav');
function closeMenu() { menuButton.setAttribute('aria-expanded', 'false'); menuButton.setAttribute('aria-label', 'Open menu'); mobileMenu.hidden = true; }
menuButton.addEventListener('click', () => { const open = menuButton.getAttribute('aria-expanded') !== 'true'; menuButton.setAttribute('aria-expanded', String(open)); menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); mobileMenu.hidden = !open; });
mobileMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => { if (event.key === 'Escape' && !mobileMenu.hidden) { closeMenu(); menuButton.focus(); } });
window.matchMedia('(min-width: 901px)').addEventListener('change', event => { if (event.matches) closeMenu(); });
document.querySelector('#year').textContent = new Date().getFullYear();

const form = document.querySelector('#inquiry-form');
if (form) {
  const callRequest = new URLSearchParams(location.search).get('intent') === 'call';
  if (callRequest) {
    document.title = 'Request a Call · Greaux';
    document.querySelector('#contact-title').innerHTML = 'LET’S<br>TALK.';
    document.querySelector('#inquiry-title').textContent = 'Request a call';
    form.querySelector('.form-note').textContent = 'Opens your email app. We’ll confirm your time by email.';
    form.elements.project.placeholder = 'Your goals and what you would like to discuss.';
    const callFields = document.querySelector('#call-fields');
    if (callFields) {
      callFields.hidden = false;
      callFields.querySelectorAll('input').forEach(input => { input.disabled = false; input.required = true; });
    }
    form.querySelector('[type=submit]').textContent = 'Draft call request';
  }
  const result = document.querySelector('#inquiry-result');
  let inquiryText = '';
form.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(form);
  const name = String(data.get('name')).trim();
  const email = String(data.get('email')).trim();
  const company = String(data.get('company')).trim();
  const services = data.getAll('service').join(', ') || 'Let’s find the right fit';
  const project = String(data.get('project')).trim();
  const challenge = String(data.get('challenge') || '').trim();
  const profile = String(data.get('profile') || '').trim();
  const availability = String(data.get('availability') || '').trim();
  const timezone = String(data.get('timezone') || '').trim();
  if (!name || !project) { const field = form.elements[!name ? 'name' : 'project']; field.setCustomValidity('Please add a little more detail.'); field.reportValidity(); field.addEventListener('input', () => field.setCustomValidity(''), { once: true }); return; }
  inquiryText = `Hi Dylan and Charlotte,\n\nI’d love to talk about a project.\n\nName: ${name}\nEmail: ${email}\nBusiness / brand / creator: ${company || 'To be discussed'}\nInterested in: ${services}\n\n${project}\n\nLooking forward to connecting,\n${name}`;
  const extraDetails = [
    profile && `Website / social profile: ${profile}`,
    challenge && `Selected goal: ${challenge}`,
    callRequest && `Preferred days / times: ${availability}`,
    callRequest && `Time zone: ${timezone}`
  ].filter(Boolean).join('\n');
  if (extraDetails) inquiryText = inquiryText.replace('\n\nLooking forward', `\n\n${extraDetails}\n\nLooking forward`);
  if (callRequest) inquiryText = inquiryText.replace('I’d love to talk about a project.', 'I’d love to book an introductory call. Please confirm a time by email.');
  const subject = `${callRequest ? 'Greaux intro call' : 'Let’s Greaux'} · ${company || name}`;
  const mailto = `mailto:dylan@greauxmedia.com?cc=char%40greauxmedia.com&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(inquiryText)}`;
  document.querySelector('#open-draft').href = mailto;
  document.querySelector('#copy-status').textContent = '';
  document.querySelector('#copy-fallback').hidden = true;
  form.hidden = true; result.hidden = false;
  document.querySelector('#open-draft').focus();
  window.location.href = mailto;
});
document.querySelector('#copy-inquiry').addEventListener('click', async () => {
  const status = document.querySelector('#copy-status');
  try { await navigator.clipboard.writeText(inquiryText); status.textContent = 'Copied. Paste your inquiry into an email when you’re ready.'; }
  catch { const fallback = document.querySelector('#copy-fallback'); fallback.value = inquiryText; fallback.hidden = false; fallback.focus(); fallback.select(); status.textContent = 'Select and copy the text above to send your inquiry.'; }
});
document.querySelector('#edit-inquiry').addEventListener('click', () => { form.hidden = false; result.hidden = true; form.elements.name.focus(); });
}
