/* ============================================
   MARTAN SALONKI – main.js
   ============================================ */

'use strict';

/* ============================================
   NAVIGAATIO – SCROLL & HAMBURGER
   ============================================ */

const header = document.querySelector('.site-header');
const hamburger = document.querySelector('.hamburger');
const navLinks = document.querySelector('.nav-links');
const navLinkItems = document.querySelectorAll('.nav-links a');

// Header scroll-efekti
function handleHeaderScroll() {
  if (window.scrollY > 60) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }
}

window.addEventListener('scroll', handleHeaderScroll, { passive: true });
handleHeaderScroll();

// Hamburger-valikko
function openMenu() {
  navLinks.classList.add('open');
  hamburger.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
}

function closeMenu() {
  navLinks.classList.remove('open');
  hamburger.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

function toggleMenu() {
  const isOpen = navLinks.classList.contains('open');
  if (isOpen) {
    closeMenu();
  } else {
    openMenu();
  }
}

hamburger.addEventListener('click', toggleMenu);

// Sulje valikko linkkiä klikatessa
navLinkItems.forEach(function (link) {
  link.addEventListener('click', function () {
    closeMenu();
  });
});

// Sulje valikko klikatessa sivun ulkopuolelle
document.addEventListener('click', function (e) {
  if (
    navLinks.classList.contains('open') &&
    !navLinks.contains(e.target) &&
    !hamburger.contains(e.target)
  ) {
    closeMenu();
  }
});

// Sulje valikko Escape-näppäimellä
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape' && navLinks.classList.contains('open')) {
    closeMenu();
    hamburger.focus();
  }
});

/* ============================================
   SMOOTH SCROLL – ankkurilinkit
   ============================================ */

document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
  anchor.addEventListener('click', function (e) {
    const targetId = this.getAttribute('href');
    if (targetId === '#') return;

    const target = document.querySelector(targetId);
    if (!target) return;

    e.preventDefault();

    const headerHeight = header.offsetHeight;
    const targetTop = target.getBoundingClientRect().top + window.scrollY - headerHeight - 16;

    window.scrollTo({
      top: targetTop,
      behavior: 'smooth'
    });

    // Siirrä fokus kohde-elementtiin saavutettavuuden vuoksi
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });
});

/* ============================================
   SCROLL REVEAL – elementit animoituvat näkyviin
   ============================================ */

function initScrollReveal() {
  // Lisää reveal-luokka automaattisesti tietyille elementeille
  const revealTargets = document.querySelectorAll(
    '.meista-container, .yhteystieto-blokki, .lomake-blokki, .konversio-inner, .quick-info .info-item, .section-header'
  );

  revealTargets.forEach(function (el) {
    el.classList.add('reveal');
  });

  // Palvelukorteille viive yksi kerrallaan
  const palveluKortit = document.querySelectorAll('.palvelu-kortti');
  palveluKortit.forEach(function (kortti, index) {
    kortti.style.transitionDelay = (index * 0.08) + 's';
  });

  // IntersectionObserver
  const observerOptions = {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  };

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  // Tarkkaile reveal-elementtejä
  document.querySelectorAll('.reveal').forEach(function (el) {
    observer.observe(el);
  });

  // Tarkkaile palvelukortteja erikseen
  palveluKortit.forEach(function (kortti) {
    observer.observe(kortti);
  });
}

// Käynnistä reveal vasta kun DOM on valmis
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initScrollReveal);
} else {
  initScrollReveal();
}

/* ============================================
   YHTEYDENOTTOLOMAKE – lähetys & validointi
   ============================================ */

const contactForm = document.getElementById('contact-form');
const submitBtn = document.getElementById('submit-btn');
const formStatus = document.getElementById('form-status');

function showStatus(message, type) {
  formStatus.textContent = message;
  formStatus.className = type; // 'success' tai 'error'
  formStatus.style.display = 'block';

  // Vieritä viesti näkyviin
  formStatus.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function clearStatus() {
  formStatus.textContent = '';
  formStatus.className = '';
  formStatus.style.display = 'none';
}

function validateForm(formData) {
  const nimi = formData.get('nimi').trim();
  const puhelin = formData.get('puhelin').trim();
  const viesti = formData.get('viesti').trim();

  if (!nimi) {
    return 'Kirjoita nimesi.';
  }

  if (!puhelin) {
    return 'Kirjoita puhelinnumerosi.';
  }

  // Tarkista että puhelinnumerossa on vähintään 6 numeroa
  const puhelinNumeot = puhelin.replace(/\D/g, '');
  if (puhelinNumeot.length < 6) {
    return 'Tarkista puhelinnumero.';
  }

  if (!viesti) {
    return 'Kirjoita lyhyt viesti.';
  }

  if (viesti.length < 5) {
    return 'Viesti on liian lyhyt.';
  }

  return null;
}

function setLoading(isLoading) {
  if (isLoading) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Lähetetään...';
  } else {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Lähetä viesti';
  }
}

if (contactForm) {
  contactForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    clearStatus();

    const formData = new FormData(contactForm);
    const validationError = validateForm(formData);

    if (validationError) {
      showStatus(validationError, 'error');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(contactForm.action, {
        method: 'POST',
        body: formData,
        headers: {
          Accept: 'application/json'
        }
      });

      if (response.ok) {
        showStatus(
          'Viesti lähetetty. Vastataan pian – tarkista myös roskapostikansio.',
          'success'
        );
        contactForm.reset();
      } else {
        const data = await response.json().catch(function () { return {}; });

        if (data.errors) {
          const virheet = data.errors.map(function (err) { return err.message; }).join(', ');
          showStatus('Virhe: ' + virheet, 'error');
        } else {
          showStatus(
            'Lähetys epäonnistui. Soita suoraan: 040 0450902',
            'error'
          );
        }
      }
    } catch (err) {
      showStatus(
        'Verkkoyhteydessä ongelma. Soita suoraan: 040 0450902',
        'error'
      );
    } finally {
      setLoading(false);
    }
  });

  // Poista virheviesti kun käyttäjä alkaa kirjoittaa uudelleen
  contactForm.addEventListener('input', function () {
    if (formStatus.classList.contains('error')) {
      clearStatus();
    }
  });
}

/* ============================================
   INPUT – puhelinnumeron formatointi
   ============================================ */

const puhelinInput = document.getElementById('puhelin');

if (puhelinInput) {
  puhelinInput.addEventListener('blur', function () {
    let arvo = this.value.trim();

    // Lisää suuntanumero-välilyönnit jos numero alkaa 0:lla ja on yli 7 merkkiä
    if (arvo.startsWith('0') && arvo.replace(/\D/g, '').length >= 7) {
      const numerot = arvo.replace(/\D/g, '');
      if (numerot.length === 10) {
        // Muoto: 040 000 0000
        arvo = numerot.slice(0, 3) + ' ' + numerot.slice(3, 6) + ' ' + numerot.slice(6);
        this.value = arvo;
      }
    }
  });
}

/* ============================================
   HERO – parallax-efekti (kevyt)
   ============================================ */

const heroImg = document.querySelector('.hero-img');

if (heroImg && window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  let ticking = false;

  function updateParallax() {
    const scrollY = window.scrollY;
    const heroHeight = document.querySelector('.hero').offsetHeight;

    // Sovella vain kun hero on näkyvissä
    if (scrollY < heroHeight) {
      const offset = scrollY * 0.25;
      heroImg.style.transform = 'translateY(' + offset + 'px)';
    }

    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      window.requestAnimationFrame(updateParallax);
      ticking = true;
    }
  }, { passive: true });
}

/* ============================================
   ACTIVE NAV – korostaa aktiivinen osio
   ============================================ */

const sections = document.querySelectorAll('section[id]');
const navAnkkurit = document.querySelectorAll('.nav-links a[href^="#"]');

function updateActiveNav() {
  const scrollY = window.scrollY;
  const headerH = header.offsetHeight + 32;

  let aktiivinen = '';

  sections.forEach(function (section) {
    const top = section.offsetTop - headerH;
    const bottom = top + section.offsetHeight;

    if (scrollY >= top && scrollY < bottom) {
      aktiivinen = '#' + section.id;
    }
  });

  navAnkkurit.forEach(function (linkki) {
    linkki.removeAttribute('aria-current');
    if (linkki.getAttribute('href') === aktiivinen) {
      linkki.setAttribute('aria-current', 'page');
    }
  });
}

window.addEventListener('scroll', updateActiveNav, { passive: true });
updateActiveNav();