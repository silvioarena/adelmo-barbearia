document.addEventListener('DOMContentLoaded', () => {
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#nav-principal');
  if (menuButton && nav) {
    menuButton.addEventListener('click', () => {
      const open = menuButton.getAttribute('aria-expanded') !== 'true';
      menuButton.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('open', open);
    });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
      menuButton.setAttribute('aria-expanded', 'false');
      nav.classList.remove('open');
    }));
  }

  const year = document.querySelector('#ano');
  if (year) year.textContent = new Date().getFullYear();

  const config = window.STUDIO_CONFIG;
  document.querySelectorAll('[data-conversion="whatsapp"]').forEach(link => {
    if (config) {
      const service = link.dataset.service;
      const article = link.dataset.placement?.startsWith('artigo-')
        ? document.querySelector('h1')?.textContent.trim()
        : '';
      const message = service
        ? `Olá, Samara! Conheci seu studio pelo site e gostaria de saber mais sobre ${service} e consultar os horários disponíveis.`
        : article
          ? `Olá, Samara! Li o artigo “${article}” no site e gostaria de tirar uma dúvida sobre o atendimento.`
          : config.whatsappMessage;
      link.href = `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(message)}`;
    }
  });

  const eventNames = {
    whatsapp: 'click_whatsapp',
    instagram: 'click_instagram',
    maps: 'click_google_maps',
    reviews: 'click_google_reviews',
    service: 'click_service',
    blog: 'click_blog'
  };
  document.querySelectorAll('a').forEach(link => {
    const type = link.dataset.conversion ||
      (link.href.includes('google.com/maps') ? (link.closest('#avaliacoes') ? 'reviews' : 'maps') :
        link.href.includes('instagram.com') ? 'instagram' :
          link.closest('.journal') ? 'blog' :
            link.closest('.service-row') ? 'service' : null);
    if (!eventNames[type]) return;
    link.addEventListener('click', () => {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({
        event: eventNames[type],
        button_text: link.textContent.trim(),
        section: link.closest('section')?.id || link.dataset.placement || 'site',
        service_name: link.dataset.service || undefined,
        page_path: location.pathname,
        link_url: link.href
      });
    });
  });

  document.querySelectorAll('.faq details').forEach(item => item.addEventListener('toggle', () => {
    if (!item.open) return;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: 'faq_expand', button_text: item.querySelector('summary')?.textContent || '', section: 'faq', page_path: location.pathname });
  }));

  const parkingFaq = document.querySelector('#faq-estacionamento');
  if (parkingFaq) {
    const openParkingFaq = () => { parkingFaq.open = true; };
    document.querySelector('a[href="#faq-estacionamento"]')?.addEventListener('click', openParkingFaq);
    if (location.hash === '#faq-estacionamento') openParkingFaq();
  }

  document.querySelectorAll('.service-row').forEach(row => {
    const link = row.querySelector('a[data-service]');
    if (!link) return;
    link.addEventListener('click', () => {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: 'click_service', button_text: link.textContent.trim(), section: 'servicos', service_name: link.dataset.service, page_path: location.pathname, link_url: link.href });
    });
  });
  if ('IntersectionObserver' in window) {
    const seen = new Set();
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const service = entry.target.querySelector('a[data-service]')?.dataset.service;
      if (!service || seen.has(service)) return;
      seen.add(service);
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: 'view_service', section: 'servicos', service_name: service, page_path: location.pathname });
      observer.unobserve(entry.target);
    }), { threshold: 0.5 });
    document.querySelectorAll('.service-row').forEach(row => observer.observe(row));
  }

  const carousel = document.querySelector('#review-carousel');
  const previous = document.querySelector('.review-prev');
  const next = document.querySelector('.review-next');
  if (carousel && previous && next) {
    const updateControls = () => {
      previous.disabled = carousel.scrollLeft <= 2;
      next.disabled = carousel.scrollLeft + carousel.clientWidth >= carousel.scrollWidth - 2;
    };
    const move = direction => {
      const card = carousel.querySelector('.review-card');
      if (!card) return;
      const gap = parseFloat(getComputedStyle(carousel).gap) || 0;
      carousel.scrollBy({ left: direction * (card.getBoundingClientRect().width + gap), behavior: 'smooth' });
    };
    previous.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    carousel.addEventListener('scroll', updateControls, { passive: true });
    window.addEventListener('resize', updateControls);
    updateControls();
  }
});
