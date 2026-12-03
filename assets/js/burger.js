(() => {
  'use strict';

  function initBurgerMenu() {
    const header = document.querySelector('.header');
    const burgerBtn = document.getElementById('burgerBtn');
    const navMenu = document.getElementById('mobileNav');

    if (!header || !burgerBtn || !navMenu) return;

    const icon = burgerBtn.querySelector('i');
    const desktopQuery = window.matchMedia('(min-width: 769px)');

    function setMenuState(isOpen) {
      navMenu.classList.toggle('is-open', isOpen);
      burgerBtn.classList.toggle('is-active', isOpen);
      burgerBtn.setAttribute('aria-expanded', String(isOpen));
      burgerBtn.setAttribute(
        'aria-label',
        isOpen ? 'Закрити меню навігації' : 'Відкрити меню навігації'
      );

      if (icon) {
        icon.classList.toggle('fa-bars', !isOpen);
        icon.classList.toggle('fa-xmark', isOpen);
      }
    }

    function closeMenu() {
      if (navMenu.classList.contains('is-open')) {
        setMenuState(false);
      }
    }

    burgerBtn.addEventListener('click', () => {
      const isCurrentlyOpen = navMenu.classList.contains('is-open');
      setMenuState(!isCurrentlyOpen);
    });

    navMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('click', (event) => {
      if (navMenu.classList.contains('is-open') && !header.contains(event.target)) {
        closeMenu();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navMenu.classList.contains('is-open')) {
        closeMenu();
        burgerBtn.focus();
      }
    });

    const handleViewportChange = (event) => {
      if (event.matches) {
        closeMenu();
      }
    };

    if (typeof desktopQuery.addEventListener === 'function') {
      desktopQuery.addEventListener('change', handleViewportChange);
    } else {
      window.addEventListener('resize', () => {
        if (window.innerWidth > 768) {
          closeMenu();
        }
      });
    }
  }

  document.addEventListener('DOMContentLoaded', initBurgerMenu);
})();