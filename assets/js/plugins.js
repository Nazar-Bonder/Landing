document.addEventListener('DOMContentLoaded', () => {
  // 1. Ініціалізація Typed.js у Hero-секції
  const typedTarget = document.querySelector('#typed-device');
  if (typedTarget && typeof Typed !== 'undefined') {
    typedTarget.textContent = '';
    new Typed('#typed-device', {
      strings: [
        'ноутбуків',
        'відеокарт',
        'ігрових ПК',
        'комп’ютерів',
        'моніторів'
      ],
      typeSpeed: 65,
      backSpeed: 40,
      backDelay: 1800,
      startDelay: 200,
      loop: true,
      smartBackspace: false
    });
  }

  // 2. Лінива ініціалізація Swiper.js (прибирає Forced reflow на старті)
  const swiperContainer = document.querySelector('.testimonials-swiper');
  if (swiperContainer && typeof Swiper !== 'undefined') {
    const initTestimonialsSwiper = () => {
      new Swiper('.testimonials-swiper', {
        slidesPerView: 1,
        spaceBetween: 24,
        initialSlide: 0,
        loop: true,
        grabCursor: true,
        autoplay: {
          delay: 4500,
          disableOnInteraction: false,
          pauseOnMouseEnter: true
        },
        pagination: {
          el: '.testimonials-swiper .swiper-pagination',
          clickable: true
        },
        navigation: {
          nextEl: '.testimonials-slider-wrapper .swiper-button-next',
          prevEl: '.testimonials-slider-wrapper .swiper-button-prev'
        },
        breakpoints: {
          640: {
            slidesPerView: 2,
            spaceBetween: 20
          },
          1024: {
            slidesPerView: 3,
            spaceBetween: 24
          }
        }
      });
    };

    if ('IntersectionObserver' in window) {
      const swiperObserver = new IntersectionObserver((entries, observer) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          initTestimonialsSwiper();
          observer.disconnect();
        }
      }, { rootMargin: '250px 0px' });
      swiperObserver.observe(swiperContainer);
    } else {
      initTestimonialsSwiper();
    }
  }

  // 3. Ініціалізація Fancybox для галереї виконаних робіт
  if (typeof Fancybox !== 'undefined') {
    Fancybox.bind('[data-fancybox="repair-gallery"]', {
      Thumbs: {
        autoStart: false
      },
      Toolbar: {
        display: {
          left: ['infobar'],
          middle: [],
          right: ['iterateZoom', 'slideshow', 'fullscreen', 'close']
        }
      }
    });
  }

  // 4. YouTube Click-to-Load фасад (нуль сторонніх запитів і кукі до кліку)
  document.querySelectorAll('.video-facade').forEach((facadeBtn) => {
    facadeBtn.addEventListener('click', () => {
      const videoId = facadeBtn.dataset.videoId;
      if (!videoId) return;

      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0`;
      iframe.title = 'Промо-відео майстерні Chip & Byte';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.allowFullscreen = true;

      facadeBtn.replaceWith(iframe);
    }, { once: true });
  });
});