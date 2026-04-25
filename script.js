const revealElements = document.querySelectorAll('.reveal');
const heroSection = document.querySelector('.hero.reveal');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const heroIntroTargets = document.querySelectorAll(
  '.hero .eyebrow, .hero h1, .hero .hero-copy, .hero .hero-actions, .hero .stat-row, .hero .hero-photo-wrap'
);

const goToPortfolio = () => {
  const portfolioSection = document.getElementById('portfolio');
  if (portfolioSection) {
    portfolioSection.scrollIntoView({ block: 'start' });
    return;
  }

  window.scrollTo({ top: 0, left: 0 });
};

heroIntroTargets.forEach((element, index) => {
  element.classList.add('intro-item');
  element.style.setProperty('--intro-delay', `${120 + index * 110}ms`);
});

if (heroSection) {
  heroSection.classList.add('is-visible');
}

const finishPageEntry = () => {
  document.body.classList.remove('is-loading');
  document.body.classList.add('page-entered');
  goToPortfolio();

  const splash = document.querySelector('.intro-splash');
  if (!splash) {
    return;
  }

  splash.classList.add('hidden');
  setTimeout(() => {
    splash.remove();
  }, 520);
};

if (prefersReducedMotion) {
  document.body.classList.add('page-entered');
  goToPortfolio();
} else {
  document.body.classList.add('is-loading');

  const splash = document.createElement('div');
  splash.className = 'intro-splash';
  splash.innerHTML = `
    <div class="intro-splash__content">
      <p class="eyebrow">INITIALIZING PORTFOLIO</p>
      <h2 class="intro-splash__title">Rohan</h2>
      <div class="intro-splash__ring" aria-hidden="true"></div>
    </div>
  `;
  document.body.appendChild(splash);

  setTimeout(finishPageEntry, 980);

  window.addEventListener('pointermove', (event) => {
    const xPercent = (event.clientX / window.innerWidth) * 100;
    const yPercent = (event.clientY / window.innerHeight) * 100;
    document.body.style.setProperty('--mx', `${xPercent}%`);
    document.body.style.setProperty('--my', `${yPercent}%`);
  });
}

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    });
  },
  {
    threshold: 0.18,
  }
);

revealElements.forEach((element, index) => {
  if (element === heroSection) {
    return;
  }

  element.style.transitionDelay = `${index * 70}ms`;
  revealObserver.observe(element);
});

const tiltCards = document.querySelectorAll('.tilt-card');

const tiltStrength = 11;

tiltCards.forEach((card) => {
  card.addEventListener('mousemove', (event) => {
    const rect = card.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const rotateY = ((x / rect.width) - 0.5) * tiltStrength;
    const rotateX = ((0.5 - y / rect.height)) * tiltStrength;

    card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = 'perspective(800px) rotateX(0) rotateY(0)';
  });
});

const contactForm = document.querySelector('.contact-form');

contactForm?.addEventListener('submit', async (event) => {
  event.preventDefault();

  const submitButton = contactForm.querySelector('button[type="submit"]');

  if (!submitButton) {
    return;
  }

  const originalLabel = submitButton.textContent;
  submitButton.textContent = 'Sending...';
  submitButton.setAttribute('disabled', 'true');

  try {
    const formData = new FormData(contactForm);
    const response = await fetch(contactForm.action, {
      method: contactForm.method,
      body: formData,
      headers: {
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Formspree request failed');
    }

    submitButton.textContent = 'Message Sent';
    contactForm.reset();
  } catch (error) {
    submitButton.textContent = originalLabel || 'Send Message';
    submitButton.removeAttribute('disabled');
    window.alert('Message failed to send. Please try again.');
  }
});
