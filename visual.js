/* Império MD Beauty Lounge — interações do site */
(() => {
  const WHATSAPP = '5551991817667';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const waLink = (msg) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;

  /* ---------- Ano no rodapé ---------- */
  const ano = document.getElementById('ano');
  if (ano) ano.textContent = new Date().getFullYear();

  /* ---------- Links de WhatsApp com mensagem pronta ---------- */
  document.querySelectorAll('a[data-wa]').forEach((a) => {
    a.href = waLink(a.dataset.wa);
  });

  /* ---------- Cabeçalho ao rolar ---------- */
  const topbar = document.querySelector('.topbar');
  const onScroll = () => topbar.classList.toggle('is-scrolled', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Menu mobile ---------- */
  const toggle = document.querySelector('.menu-toggle');
  const menu = document.getElementById('menu');

  const setMenu = (open) => {
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  };

  toggle.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  window.addEventListener('resize', () => {
    if (window.innerWidth > 960) setMenu(false);
  });

  /* ---------- Link ativo no menu ---------- */
  const navLinks = [...menu.querySelectorAll(':scope > a[href^="#"]')];
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = `#${entry.target.id}`;
        navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach((s) => navObserver.observe(s));
  }

  /* ---------- Animação de entrada ---------- */
  const revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    // pequeno atraso em cascata para itens vizinhos
    document.querySelectorAll('.bento, .ba-grid, .plans').forEach((group) => {
      [...group.children].forEach((child, i) => child.style.setProperty('--delay', `${i * 0.08}s`));
    });
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Comparador antes & depois ---------- */
  document.querySelectorAll('[data-ba]').forEach((ba) => {
    const stage = ba.querySelector('.ba-stage');
    const range = ba.querySelector('.ba-range');
    let dragging = false;

    const setPos = (pct) => {
      const v = Math.max(0, Math.min(100, pct));
      stage.style.setProperty('--pos', `${v}%`);
      range.value = v;
    };

    const fromEvent = (e) => {
      const rect = stage.getBoundingClientRect();
      setPos(((e.clientX - rect.left) / rect.width) * 100);
    };

    stage.addEventListener('pointerdown', (e) => {
      dragging = true;
      stage.setPointerCapture(e.pointerId);
      fromEvent(e);
    });
    stage.addEventListener('pointermove', (e) => { if (dragging) fromEvent(e); });
    const stop = () => { dragging = false; };
    stage.addEventListener('pointerup', stop);
    stage.addEventListener('pointercancel', stop);

    // teclado (Tab + setas) via input range escondido
    range.addEventListener('input', () => setPos(Number(range.value)));

    setPos(50);
  });

  /* ---------- Lightbox ---------- */
  const lightbox = document.getElementById('lightbox');
  const lbImg = lightbox.querySelector('img');
  const lbCap = lightbox.querySelector('figcaption');
  const lbClose = lightbox.querySelector('.lightbox-close');
  let lastFocus = null;

  const openLightbox = (src, caption, alt) => {
    lastFocus = document.activeElement;
    lbImg.src = src;
    lbImg.alt = alt || caption || '';
    lbCap.textContent = caption || '';
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    lbClose.focus();
  };

  const closeLightbox = () => {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  };

  document.querySelectorAll('[data-lightbox]').forEach((el) => {
    el.addEventListener('click', () => {
      const img = el.querySelector('img');
      openLightbox(el.dataset.lightbox, el.dataset.caption, img && img.alt);
    });
  });

  /* ---------- Promoção da semana: a foto vem de promocao.json (trocada pelo painel) ---------- */
  const promoBtn = document.querySelector('.promo-image');
  const promoImg = promoBtn && promoBtn.querySelector('img');
  if (promoImg && window.fetch) {
    fetch(`promocao.json?t=${Date.now()}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((p) => {
        if (!p || typeof p.imagem !== 'string' || !/^img\/[\w\-/]+\.(jpe?g|png|webp)$/i.test(p.imagem)) return;
        if (p.imagem === promoImg.getAttribute('src')) return;
        if (p.largura > 0 && p.altura > 0) {
          promoImg.width = p.largura;
          promoImg.height = p.altura;
        }
        promoImg.src = p.imagem;
        promoBtn.dataset.lightbox = p.imagem;
      })
      .catch(() => {});
  }

  lbClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLightbox(); });
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (lightbox.classList.contains('open')) closeLightbox();
    else if (document.body.classList.contains('menu-open')) setMenu(false);
  });

  /* ---------- Vídeos: tocam sozinhos quando aparecem na tela ---------- */
  const videos = document.querySelectorAll('video[data-autoplay]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const videoObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const v = entry.target;
        if (entry.isIntersecting) {
          if (v.preload === 'none') v.preload = 'auto';
          v.play().catch(() => {});
        } else if (!v.paused) {
          v.pause();
        }
      });
    }, { threshold: 0.45 });
    videos.forEach((v) => videoObserver.observe(v));
  }

  /* ---------- Brilho em ouro rosé (glitter da foto) ---------- */
  document.querySelectorAll('canvas.sparkles').forEach((canvas) => {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let w = 0;
    let h = 0;
    let parts = [];
    let raf = 0;
    let running = false;

    const make = () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.3 + 0.3,
      vx: (Math.random() - 0.5) * 0.12,
      vy: -(Math.random() * 0.22 + 0.04),
      t: Math.random() * Math.PI * 2,
      s: Math.random() * 0.025 + 0.006,
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(140, (w * h) / 9000));
      parts = Array.from({ length: count }, make);
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        const a = 0.2 + 0.6 * (Math.sin(p.t) * 0.5 + 0.5);
        ctx.beginPath();
        ctx.fillStyle = `rgba(196, 128, 104, ${a.toFixed(3)})`;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        if (p.r > 1.3) {
          ctx.fillStyle = `rgba(196, 128, 104, ${(a * 0.18).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const step = () => {
      for (const p of parts) {
        p.x += p.vx;
        p.y += p.vy;
        p.t += p.s;
        if (p.y < -6) { p.y = h + 6; p.x = Math.random() * w; }
        if (p.x < -6) p.x = w + 6;
        if (p.x > w + 6) p.x = -6;
      }
      draw();
      raf = requestAnimationFrame(step);
    };

    const start = () => { if (!running && !reduceMotion) { running = true; raf = requestAnimationFrame(step); } };
    const stopAnim = () => { running = false; cancelAnimationFrame(raf); };

    resize();
    draw();

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => { resize(); draw(); }, 150);
    });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stopAnim()))
        .observe(canvas.parentElement);
    } else {
      start();
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopAnim();
    });
  });

  /* ---------- Máscara de telefone: (51) 99999-0000 ou (51) 3222-0000 ---------- */
  const formatPhone = (digits) => {
    const d = digits.slice(0, 11);
    if (!d) return '';
    if (d.length <= 2) return `(${d}`;
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  };

  const applyPhoneMask = (input) => {
    input.addEventListener('input', () => {
      const caret = input.selectionStart ?? input.value.length;
      const digitsBeforeCaret = input.value.slice(0, caret).replace(/\D/g, '').length;
      const formatted = formatPhone(input.value.replace(/\D/g, ''));
      input.value = formatted;

      // mantém o cursor no lugar certo ao editar no meio do número
      let pos = 0;
      let seen = 0;
      while (pos < formatted.length && seen < digitsBeforeCaret) {
        if (/\d/.test(formatted[pos])) seen += 1;
        pos += 1;
      }
      if (document.activeElement === input) input.setSelectionRange(pos, pos);
    });
  };

  const isValidPhone = (value) => {
    const d = value.replace(/\D/g, '');
    if (d.length === 11) return d[2] === '9'; // celular: DDD + 9 dígitos
    return d.length === 10; // fixo: DDD + 8 dígitos
  };

  document.querySelectorAll('input[type="tel"]').forEach(applyPhoneMask);

  /* ---------- Formulário → WhatsApp ---------- */
  const form = document.getElementById('contact-form');
  if (form) {
    const phone = form.elements.telefone;
    const phoneField = phone.closest('.field');
    const phoneError = document.getElementById('telefone-erro');
    const status = form.querySelector('.form-status');

    const setError = (field, msg) => {
      field.classList.toggle('has-error', Boolean(msg));
      const errEl = field.querySelector('.field-error');
      if (errEl) errEl.textContent = msg || '';
    };

    phone.addEventListener('input', () => {
      if (phoneField.classList.contains('has-error') && isValidPhone(phone.value)) setError(phoneField, '');
    });

    form.querySelectorAll('input, select').forEach((el) => {
      if (el === phone) return;
      const clear = () => el.closest('.field').classList.remove('has-error');
      el.addEventListener('input', clear);
      el.addEventListener('change', clear);
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      status.textContent = '';

      const nome = form.elements.nome.value.trim();
      const servico = form.elements.servico.value;
      const mensagem = form.elements.mensagem.value.trim();
      let firstInvalid = null;

      if (!nome) {
        form.elements.nome.closest('.field').classList.add('has-error');
        firstInvalid = firstInvalid || form.elements.nome;
      }

      if (!isValidPhone(phone.value)) {
        setError(phoneField, 'Informe o WhatsApp com DDD, ex.: (51) 99999-0000.');
        firstInvalid = firstInvalid || phone;
      } else {
        setError(phoneField, '');
      }

      if (!servico) {
        form.elements.servico.closest('.field').classList.add('has-error');
        firstInvalid = firstInvalid || form.elements.servico;
      }

      if (firstInvalid) {
        status.textContent = 'Confira os campos destacados, por favor.';
        firstInvalid.focus();
        return;
      }

      const texto = [
        'Olá! Vim pelo site do Império MD Beauty Lounge.',
        '',
        `Nome: ${nome}`,
        `WhatsApp: ${phone.value}`,
        `Serviço desejado: ${servico}`,
        mensagem ? `Observações: ${mensagem}` : null,
      ].filter((l) => l !== null).join('\n');

      // sem 'noopener' nas features: com ele o window.open sempre retorna null
      const win = window.open(waLink(texto), '_blank');
      if (win) win.opener = null;
      else window.location.href = waLink(texto);

      form.reset();
      status.textContent = 'Abrimos o WhatsApp com a sua mensagem. É só enviar!';
    });
  }
})();
