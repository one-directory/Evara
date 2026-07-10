/* =============================================================
   EVARA BEACH RESORT — script.js
   Sections: Sticky Header, Mobile Nav Toggle,
             Nav Dropdowns (Rooms / Nearby Experience),
             About Section Scroll Reveal (IntersectionObserver)
============================================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- STICKY HEADER ON SCROLL ---------- */
  const header = document.getElementById('header');
  const SCROLL_THRESHOLD = 80;

  function toggleHeader() {
    if (window.scrollY > SCROLL_THRESHOLD) {
      header.classList.add('header--scrolled');
    } else {
      header.classList.remove('header--scrolled');
    }
  }

  // Run once immediately on load so the correct state is applied
  // right away (fixes "header looks wrong until I scroll").
  toggleHeader();
  window.addEventListener('scroll', toggleHeader, { passive: true });

  /* ---------- MOBILE NAV TOGGLE ---------- */
  const navToggle = document.getElementById('navToggle');
  const nav = document.getElementById('nav');

  function openNav() {
    nav.classList.add('nav--open');
    navToggle.classList.add('nav-toggle--active');
    navToggle.setAttribute('aria-expanded', 'true');
  }

  function closeNav() {
    nav.classList.remove('nav--open');
    navToggle.classList.remove('nav-toggle--active');
    navToggle.setAttribute('aria-expanded', 'false');
    closeAllDropdowns();
  }

  navToggle.addEventListener('click', (e) => {
    e.stopPropagation(); // prevent this click from also triggering the outside-click closer
    const isOpen = nav.classList.contains('nav--open');
    isOpen ? closeNav() : openNav();
  });

  /* ---------- NAV DROPDOWNS (Rooms / Nearby Experience) ---------- */
  const dropdownItems = document.querySelectorAll('.nav__item--dropdown');

  function closeAllDropdowns(except) {
    dropdownItems.forEach((item) => {
      if (item !== except) item.classList.remove('nav__item--open');
    });
  }

  dropdownItems.forEach((item) => {
    const parentLink = item.querySelector('.nav__link--dropdown');

    // Tapping/clicking the parent link toggles the dropdown instead
    // of navigating (its href is just a "#" placeholder for now).
    parentLink.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const isOpen = item.classList.contains('nav__item--open');
      closeAllDropdowns(item);
      item.classList.toggle('nav__item--open', !isOpen);
    });
  });

  // Close any open dropdown when clicking outside the nav entirely
  document.addEventListener('click', (e) => {
    if (!nav.contains(e.target)) {
      closeAllDropdowns();
    }
  });

  // Close the menu after a REGULAR (non-dropdown) nav link is tapped
  nav.querySelectorAll('.nav__link:not(.nav__link--dropdown)').forEach((link) => {
    link.addEventListener('click', closeNav);
  });

  // Close the whole menu after a dropdown item link is tapped
  nav.querySelectorAll('.nav__dropdown-link').forEach((link) => {
    link.addEventListener('click', closeNav);
  });

  // Close the menu when tapping/clicking anywhere outside the open nav panel
  document.addEventListener('click', (e) => {
    const isMenuOpen = nav.classList.contains('nav--open');
    const clickedInsideNav = nav.contains(e.target);
    if (isMenuOpen && !clickedInsideNav) {
      closeNav();
    }
  });

  /* ---------- SCROLL REVEAL (shared across all [data-animate] elements) ---------- */
  const animatedTargets = document.querySelectorAll('[data-animate]');

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );

  animatedTargets.forEach((target) => revealObserver.observe(target));

  /* ---------- AMENITIES SECTION — cursor spotlight effect ---------- */
  const amenityCards = document.querySelectorAll('.amenity-card');

  amenityCards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mx', `${x}px`);
      card.style.setProperty('--my', `${y}px`);
    });
  });

  /* ---------- NEARBY PLACES SECTION — tap-to-flip on touch devices ---------- */
  const flipCards = document.querySelectorAll('.flip-card');
  const isTouchDevice = window.matchMedia('(hover: none)').matches;

  if (isTouchDevice) {
    flipCards.forEach((card) => {
      card.addEventListener('click', (e) => {
        // Let the Explore button/link work normally without re-flipping
        if (e.target.closest('.btn--explore')) return;

        const alreadyFlipped = card.classList.contains('is-flipped');
        flipCards.forEach((c) => c.classList.remove('is-flipped'));
        if (!alreadyFlipped) card.classList.add('is-flipped');
      });
    });
  }

  /* ---------- TESTIMONIALS SECTION — coverflow auto-carousel ---------- */
  const carousel = document.getElementById('testimonialsCarousel');

  if (carousel) {
    const track = document.getElementById('testimonialsTrack');
    const cards = Array.from(track.querySelectorAll('.testimonial-card'));
    const dotsWrap = document.getElementById('testimonialsDots');
    const total = cards.length;
    let activeIndex = 0;
    let autoplayTimer = null;
    const AUTOPLAY_DELAY = 3500;

    // Build dots
    cards.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.className = 'testimonials__dot';
      dot.setAttribute('aria-label', `Go to testimonial ${i + 1}`);
      dot.addEventListener('click', () => {
        activeIndex = i;
        render();
        restartAutoplay();
      });
      dotsWrap.appendChild(dot);
    });
    const dots = Array.from(dotsWrap.children);

    // Positions each card relative to the active one, taking the
    // shortest circular path so it always animates the short way round.
    function render() {
      cards.forEach((card, i) => {
        let offset = i - activeIndex;
        if (offset > total / 2) offset -= total;
        if (offset < -total / 2) offset += total;

        card.style.setProperty('--offset', offset);
        card.style.setProperty('--abs-offset', Math.abs(offset));
        card.classList.toggle('is-active', offset === 0);

        // Hide cards that are too far away to keep things tidy
        card.style.visibility = Math.abs(offset) > 3 ? 'hidden' : 'visible';
      });

      dots.forEach((dot, i) => dot.classList.toggle('is-active', i === activeIndex));
    }

    function next() {
      activeIndex = (activeIndex + 1) % total;
      render();
    }

    function startAutoplay() {
      autoplayTimer = setInterval(next, AUTOPLAY_DELAY);
    }

    function stopAutoplay() {
      clearInterval(autoplayTimer);
    }

    function restartAutoplay() {
      stopAutoplay();
      startAutoplay();
    }

    // Pause on hover so guests can read a card in peace
    carousel.addEventListener('mouseenter', stopAutoplay);
    carousel.addEventListener('mouseleave', startAutoplay);

    render();
    startAutoplay();
  }

  /* ---------- FOOTER — auto-updating copyright year ---------- */
  const yearEl = document.getElementById('footerYear');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

});