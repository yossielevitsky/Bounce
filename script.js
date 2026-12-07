// Bounce Website - Clean Mobile Navigation
document.addEventListener('DOMContentLoaded', () => {
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileLinks = document.querySelectorAll('.mobile-link, .btn-mobile-block, .mobile-nav-btn');

  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.contains('open');
      if (isOpen) {
        mobileDrawer.classList.remove('open');
        mobileMenuBtn.classList.remove('active');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      } else {
        mobileDrawer.classList.add('open');
        mobileMenuBtn.classList.add('active');
        mobileMenuBtn.setAttribute('aria-expanded', 'true');
      }
    });

    mobileLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileDrawer.classList.remove('open');
        mobileMenuBtn.classList.remove('active');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
      });
    });

    document.addEventListener('click', (e) => {
      if (!mobileDrawer.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
        if (mobileDrawer.classList.contains('open')) {
          mobileDrawer.classList.remove('open');
          mobileMenuBtn.classList.remove('active');
          mobileMenuBtn.setAttribute('aria-expanded', 'false');
        }
      }
    });
  }

  // Active state for navigation links on scroll
  const sections = document.querySelectorAll('section[id], header[id], footer[id]');
  const desktopLinks = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    let scrollPos = window.pageYOffset || document.documentElement.scrollTop;

    sections.forEach(sec => {
      const top = sec.offsetTop - 110;
      const height = sec.offsetHeight;
      const id = sec.getAttribute('id');

      if (scrollPos >= top && scrollPos < top + height) {
        desktopLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });

    if (scrollPos < 100) {
      desktopLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === '#header') {
          link.classList.add('active');
        }
      });
    }
  });

  // Floating scroll-to-top button
  const scrollTopBtn = document.getElementById('scrollTopBtn');
  if (scrollTopBtn) {
    const toggleScrollTopBtn = () => {
      const scrollPos = window.pageYOffset || document.documentElement.scrollTop;
      if (scrollPos > 300) {
        scrollTopBtn.classList.add('visible');
      } else {
        scrollTopBtn.classList.remove('visible');
      }
    };

    toggleScrollTopBtn();
    window.addEventListener('scroll', toggleScrollTopBtn, { passive: true });

    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Collapsible service sections (services.html)
  const serviceCards = document.querySelectorAll('.service-card');
  if (serviceCards.length > 0) {
    const setCardState = (card, isOpen) => {
      if (isOpen) {
        serviceCards.forEach(other => {
          if (other !== card && other.classList.contains('is-open')) {
            setCardState(other, false);
          }
        });
      }
      const toggle = card.querySelector('.service-card-toggle');
      const panel = card.querySelector('.service-card-collapse');
      card.classList.toggle('is-open', isOpen);
      if (toggle) {
        toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      }
      if (panel) {
        panel.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
        panel.inert = !isOpen;
      }
    };

    serviceCards.forEach(card => {
      setCardState(card, false);
      const toggle = card.querySelector('.service-card-toggle');
      if (!toggle) return;

      toggle.addEventListener('click', () => {
        const willOpen = !card.classList.contains('is-open');
        setCardState(card, willOpen);
      });
    });

    // Unfold target section when clicking a quick-nav pill without modifying the URL hash
    document.querySelectorAll('.service-nav-pill[href^="#"]').forEach(pill => {
      pill.addEventListener('click', (e) => {
        const hash = pill.getAttribute('href');
        if (!hash || hash.length < 2) return;
        const target = document.getElementById(hash.slice(1));
        if (target && target.classList.contains('service-card')) {
          e.preventDefault();

          const header = document.getElementById('header');
          const offset = (header ? header.offsetHeight : 86) + 24;
          const prevOpen = Array.from(serviceCards).find(
            card => card !== target && card.classList.contains('is-open')
          );

          let finalTop;
          if (prevOpen) {
            prevOpen.classList.add('no-transition');
            prevOpen.classList.remove('is-open');
            finalTop = target.getBoundingClientRect().top + window.pageYOffset - offset;
            prevOpen.classList.add('is-open');
            void prevOpen.offsetHeight;
            prevOpen.classList.remove('no-transition');
          } else {
            finalTop = target.getBoundingClientRect().top + window.pageYOffset - offset;
          }

          setCardState(target, true);
          window.scrollTo({ top: Math.max(0, finalTop), behavior: 'smooth' });
        }
      });
    });
  }

  // Impact statistics count-up animation (impact.html)
  const impactCounters = document.querySelectorAll('.impact-stat-number[data-target]');
  if (impactCounters.length > 0) {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const animateCounter = (el) => {
      const target = parseInt(el.dataset.target, 10);
      if (Number.isNaN(target)) return;

      if (prefersReducedMotion) {
        el.textContent = target;
        return;
      }

      const duration = Math.min(1600, Math.max(850, target * 22));
      const startTime = performance.now();

      const step = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(eased * target);

        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = target;
        }
      };

      requestAnimationFrame(step);
    };

    if (prefersReducedMotion) {
      impactCounters.forEach(el => {
        el.textContent = el.dataset.target;
      });
    } else if ('IntersectionObserver' in window) {
      impactCounters.forEach(el => {
        el.textContent = '0';
      });

      const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.25 });

      impactCounters.forEach(el => observer.observe(el));
    } else {
      impactCounters.forEach(el => {
        el.textContent = '0';
        animateCounter(el);
      });
    }
  }
});
