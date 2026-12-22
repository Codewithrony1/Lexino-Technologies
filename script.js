const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav-links');
const header = document.querySelector('.site-header');

menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!open));
  menuButton.setAttribute('aria-label', open ? 'Open navigation' : 'Close navigation');
  nav?.classList.toggle('open', !open);
});

nav?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    menuButton?.setAttribute('aria-expanded', 'false');
    menuButton?.setAttribute('aria-label', 'Open navigation');
    nav.classList.remove('open');
  });
});

const setScrolledHeader = () => header?.classList.toggle('scrolled', window.scrollY > 18);
setScrolledHeader();
window.addEventListener('scroll', setScrolledHeader, { passive: true });

document.querySelectorAll('a[href^="#home-service-"]').forEach((card) => {
  card.addEventListener('click', () => {
    const detail = document.querySelector(card.getAttribute('href'));
    if (!(detail instanceof HTMLDetailsElement)) return;
    document.querySelectorAll('.home-service-details > .service-detail[open]').forEach((item) => {
      if (item !== detail) item.open = false;
    });
    detail.open = true;
  });
});

const navigationLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
if ('IntersectionObserver' in window && navigationLinks.length) {
  const navSections = navigationLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);
  const sectionObserver = new IntersectionObserver((entries) => {
    const visible = entries.filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible) return;
    navigationLinks.forEach((link) => {
      const active = link.getAttribute('href') === `#${visible.target.id}`;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }, { rootMargin: '-25% 0px -60% 0px', threshold: [0, 0.1, 0.3, 0.6] });
  navSections.forEach((section) => sectionObserver.observe(section));
}

const revealTargets = document.querySelectorAll('.about-section, .services-section, .courses-section, .work-section, .approach-section, .team-section, .why-section, .contact-section');
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.08 });
  revealTargets.forEach((section) => {
    section.classList.add('reveal');
    revealObserver.observe(section);
  });
}

const teamSlides = [...document.querySelectorAll('.team-slide')];
const teamDots = [...document.querySelectorAll('.team-dot')];
const teamCounter = document.querySelector('#teamCurrent');
const teamCarousel = document.querySelector('.team-carousel');
let activeTeamSlide = 0;
let autoplayTimer;
let touchStartX = null;

function showTeamSlide(nextIndex, direction = 1) {
  if (!teamSlides.length || nextIndex === activeTeamSlide) return;
  const previous = teamSlides[activeTeamSlide];
  const next = teamSlides[(nextIndex + teamSlides.length) % teamSlides.length];

  previous.classList.remove('is-active');
  previous.classList.add('is-exiting', direction > 0 ? 'exit-right' : 'exit-left');
  next.classList.remove('is-exiting', 'exit-right', 'exit-left');
  next.classList.add('is-entering', direction > 0 ? 'enter-left' : 'enter-right');
  next.setAttribute('aria-hidden', 'false');
  previous.setAttribute('aria-hidden', 'true');

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      next.classList.remove('is-entering', 'enter-left', 'enter-right');
      next.classList.add('is-active');
    });
  });

  window.setTimeout(() => previous.classList.remove('is-exiting', 'exit-right', 'exit-left'), 650);
  activeTeamSlide = (nextIndex + teamSlides.length) % teamSlides.length;
  teamDots.forEach((dot, index) => {
    const selected = index === activeTeamSlide;
    dot.classList.toggle('is-current', selected);
    if (selected) dot.setAttribute('aria-current', 'true');
    else dot.removeAttribute('aria-current');
  });
  if (teamCounter) teamCounter.textContent = String(activeTeamSlide + 1).padStart(2, '0');
}

const goNext = () => showTeamSlide(activeTeamSlide + 1, 1);
const goPrevious = () => showTeamSlide(activeTeamSlide - 1, -1);
document.querySelector('#teamNext')?.addEventListener('click', goNext);
document.querySelector('#teamPrev')?.addEventListener('click', goPrevious);
teamDots.forEach((dot, index) => dot.addEventListener('click', () => showTeamSlide(index, index >= activeTeamSlide ? 1 : -1)));

teamSlides.forEach((slide, index) => slide.setAttribute('aria-hidden', index === 0 ? 'false' : 'true'));
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function startAutoplay() {
  if (reducedMotion || teamSlides.length < 2 || autoplayTimer) return;
  autoplayTimer = window.setInterval(goNext, 2000);
}
function stopAutoplay() {
  window.clearInterval(autoplayTimer);
  autoplayTimer = null;
}
teamCarousel?.addEventListener('mouseenter', stopAutoplay);
teamCarousel?.addEventListener('mouseleave', startAutoplay);
teamCarousel?.addEventListener('focusin', stopAutoplay);
teamCarousel?.addEventListener('focusout', (event) => {
  if (!teamCarousel.contains(event.relatedTarget)) startAutoplay();
});
teamCarousel?.addEventListener('touchstart', (event) => { touchStartX = event.changedTouches[0].clientX; }, { passive: true });
teamCarousel?.addEventListener('touchend', (event) => {
  if (touchStartX === null) return;
  const swipe = event.changedTouches[0].clientX - touchStartX;
  if (Math.abs(swipe) > 42) swipe < 0 ? goNext() : goPrevious();
  touchStartX = null;
}, { passive: true });
startAutoplay();

const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();

const contactForm = document.querySelector('#contactForm');
const serviceSelector = document.querySelector('#serviceRequired');
const requestedService = new URLSearchParams(window.location.search).get('service');
if (serviceSelector && requestedService && [...serviceSelector.options].some((option) => option.value === requestedService)) {
  serviceSelector.value = requestedService;
}
document.querySelectorAll('[data-prefill-service]').forEach((cta) => {
  cta.addEventListener('click', () => {
    if (serviceSelector) serviceSelector.value = cta.dataset.prefillService;
  });
});

contactForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!contactForm.reportValidity()) return;
  const formData = new FormData(contactForm);
  const subject = encodeURIComponent(`Project inquiry — ${formData.get('service')}`);
  const body = encodeURIComponent([
    `Name: ${formData.get('name')}`,
    `Business email: ${formData.get('email')}`,
    `Company / organization: ${formData.get('company') || 'Not provided'}`,
    `Contact number: ${formData.get('phone') || 'Not provided'}`,
    `Service: ${formData.get('service')}`,
    `Team size required: ${formData.get('teamSize') || 'Not specified'}`,
    `Budget: ${formData.get('budget')}`,
    `Timeline: ${formData.get('timeline')}`,
    '',
    'Project details:',
    formData.get('message'),
  ].join('\n'));
  const status = document.querySelector('#formStatus');
  if (status) status.textContent = 'Your email app should open with the inquiry prepared. Send it there to complete your message.';
  window.location.href = `mailto:lexinoofficial@gmail.com?subject=${subject}&body=${body}`;
});
