/* =========================================================
   NIHAD V PORTFOLIO — Interactive UI & Blueprint Inspector
   ========================================================= */

(() => {
  const data = window.PORTFOLIO_DATA;
  if (!data) return;

  // ---------- Sticky Header & Mobile Nav ----------
  const header = document.getElementById('siteHeader');
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');

  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 24);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  menuToggle.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
  });
  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      navLinks.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  });

  // ---------- Toast Helper ----------
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
  }

  // ---------- Copy Buttons ----------
  document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy');
      try {
        await navigator.clipboard.writeText(value);
        showToast(`Copied: ${value}`);
      } catch {
        showToast(value);
      }
    });
  });

  // ---------- Render About ----------
  document.getElementById('aboutBio').textContent = data.profile.bio;

  const softwareGrid = document.getElementById('softwareGrid');
  softwareGrid.innerHTML = data.software.map(s => `
    <div class="software-card">
      <div class="soft-icon-box">
        ${s.icon ? `<img src="${s.icon}" alt="${s.name} icon" loading="lazy" />` : `<span>${s.monogram}</span>`}
      </div>
      <strong>${s.name}</strong>
      <span>${s.role}</span>
    </div>
  `).join('');

  const eduList = document.getElementById('educationList');
  eduList.innerHTML = data.education.map(e => `
    <div class="edu-item">
      <div class="edu-type">${e.type}</div>
      <h4>${e.title}</h4>
      <p>${e.institution} — ${e.credential}</p>
    </div>
  `).join('');

  // ---------- Shared Card Builder for Multi-Image Projects ----------
  function attachGalleryBehavior(container, items, isCad = false) {
    container.querySelectorAll('[data-project-id]').forEach(card => {
      const id = card.getAttribute('data-project-id');
      const project = items.find(p => p.id === id);
      if (!project) return;
      const mainImg = card.querySelector('.main-card-img');
      const thumbs = card.querySelectorAll('.thumb-btn');
      let currentIdx = 0;

      thumbs.forEach(tb => {
        tb.addEventListener('click', e => {
          e.stopPropagation();
          const idx = parseInt(tb.getAttribute('data-idx'), 10);
          currentIdx = idx;
          mainImg.src = project.images[idx].src;
          mainImg.alt = project.images[idx].caption;
          thumbs.forEach(t => t.classList.remove('active'));
          tb.classList.add('active');
        });
      });

      const openThis = () => {
        const slides = project.images.map(im => ({
          src: im.src,
          caption: im.caption,
          code: project.code,
          title: project.title,
          isCad
        }));
        openLightbox(slides, currentIdx);
      };

      const media = card.querySelector('.js-open-lb');
      if (media) media.addEventListener('click', openThis);
      const link = card.querySelector('.view-link');
      if (link) link.addEventListener('click', openThis);
    });
  }

  // ---------- Render Exterior 3D ----------
  const exteriorGrid = document.getElementById('exteriorGrid');
  exteriorGrid.innerHTML = data.exteriorProjects.map(p => `
    <article class="ext-card reveal" data-project-id="${p.id}">
      <div class="ext-media js-open-lb">
        <img class="main-card-img" src="${p.images[0].src}" alt="${p.title}" loading="lazy" />
        <span class="media-badge">${p.code}</span>
        <span class="media-count">${p.images.length} views</span>
      </div>
      <div class="ext-body">
        <div>
          <div class="ext-subtitle">${p.tool} · ${p.subtitle}</div>
          <h3>${p.title}</h3>
          <p>${p.description}</p>
        </div>
        <div class="card-thumbs">
          ${p.images.map((im, i) => `
            <button class="thumb-btn ${i === 0 ? 'active' : ''}" data-idx="${i}" aria-label="Show view ${i + 1}">
              <img src="${im.src}" alt="" loading="lazy" />
            </button>
          `).join('')}
          <button class="view-link" type="button">Inspect ↗</button>
        </div>
      </div>
    </article>
  `).join('');
  attachGalleryBehavior(exteriorGrid, data.exteriorProjects);

  // ---------- Render Interior 3D with Filter ----------
  const interiorGrid = document.getElementById('interiorGrid');
  function renderInteriors(filter = 'all') {
    const filtered = filter === 'all'
      ? data.interiorProjects
      : data.interiorProjects.filter(p => p.category === filter);

    interiorGrid.innerHTML = filtered.map(p => `
      <article class="int-card reveal visible" data-project-id="${p.id}">
        <div class="int-media js-open-lb">
          <img class="main-card-img" src="${p.images[0].src}" alt="${p.title}" loading="lazy" />
          <span class="media-badge">${p.categoryLabel}</span>
          <span class="media-count">${p.images.length} views</span>
        </div>
        <div class="int-body">
          <div class="int-meta">
            <span>${p.code}</span>
            <span>${p.tool}</span>
          </div>
          <h3>${p.title}</h3>
          <p>${p.description}</p>
          <div class="card-thumbs">
            ${p.images.map((im, i) => `
              <button class="thumb-btn ${i === 0 ? 'active' : ''}" data-idx="${i}" aria-label="Show angle ${i + 1}">
                <img src="${im.src}" alt="" loading="lazy" />
              </button>
            `).join('')}
            <button class="view-link" type="button">Zoom ↗</button>
          </div>
        </div>
      </article>
    `).join('');
    attachGalleryBehavior(interiorGrid, filtered);
  }
  renderInteriors('all');

  document.getElementById('interiorFilters').addEventListener('click', e => {
    const btn = e.target.closest('[data-filter]');
    if (!btn) return;
    document.querySelectorAll('#interiorFilters .filter-pill').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderInteriors(btn.getAttribute('data-filter'));
  });

  // ---------- Render SketchUp + AI ----------
  const aiGrid = document.getElementById('aiGrid');
  aiGrid.innerHTML = data.aiProjects.map(p => `
    <article class="ai-card reveal" data-project-id="${p.id}">
      <div class="ai-media js-open-lb">
        <img class="main-card-img" src="${p.images[0].src}" alt="${p.title}" loading="lazy" />
        <span class="media-badge">${p.code}</span>
        <span class="media-count">${p.images.length} views</span>
      </div>
      <div class="ai-body">
        <div class="ext-subtitle">${p.subtitle}</div>
        <h3>${p.title}</h3>
        <p>${p.description}</p>
        <div class="card-thumbs">
          ${p.images.map((im, i) => `
            <button class="thumb-btn ${i === 0 ? 'active' : ''}" data-idx="${i}" aria-label="Show concept ${i + 1}">
              <img src="${im.src}" alt="" loading="lazy" />
            </button>
          `).join('')}
          <button class="view-link" type="button">Inspect ↗</button>
        </div>
      </div>
    </article>
  `).join('');
  attachGalleryBehavior(aiGrid, data.aiProjects);

  // ---------- Render CAD Drafting Archive with Filter ----------
  const cadGrid = document.getElementById('cadGrid');
  function renderCad(filter = 'all') {
    const filtered = filter === 'all'
      ? data.cadSheets
      : data.cadSheets.filter(s => s.category === filter);

    cadGrid.innerHTML = filtered.map((s, idx) => `
      <article class="cad-card reveal visible" data-cad-idx="${idx}">
        <div class="cad-thumb">
          <img src="${s.src}" alt="${s.title} AutoCAD Sheet" loading="lazy" />
          <span class="cad-zoom-hint">Inspect &amp; Zoom ⤢</span>
        </div>
        <div class="cad-info">
          <div class="cad-top">
            <span>${s.sheet}</span>
            <span>${s.categoryLabel}</span>
          </div>
          <h3>${s.title}</h3>
          <div class="cad-meta">${s.meta}</div>
          <p>${s.description}</p>
        </div>
      </article>
    `).join('');

    cadGrid.querySelectorAll('[data-cad-idx]').forEach(card => {
      card.addEventListener('click', () => {
        const idx = parseInt(card.getAttribute('data-cad-idx'), 10);
        const slides = filtered.map(item => ({
          src: item.src,
          caption: `${item.meta} — ${item.description}`,
          code: `${item.sheet} · ${item.categoryLabel}`,
          title: item.title,
          isCad: true
        }));
        openLightbox(slides, idx);
      });
    });
  }
  renderCad('all');

  document.getElementById('cadFilters').addEventListener('click', e => {
    const btn = e.target.closest('[data-cad-filter]');
    if (!btn) return;
    document.querySelectorAll('#cadFilters .filter-pill').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderCad(btn.getAttribute('data-cad-filter'));
  });

  // ---------- Hero Quick Lightbox Triggers ----------
  document.querySelectorAll('[data-hero-zoom]').forEach(el => {
    const open = () => {
      const target = el.getAttribute('data-hero-zoom');
      if (target === 'ai-monsoon') {
        const p = data.aiProjects[1];
        openLightbox(p.images.map(im => ({ ...im, code: p.code, title: p.title, isCad: false })), 0);
      } else if (target === 'living-organic') {
        const p = data.interiorProjects[0];
        openLightbox(p.images.map(im => ({ ...im, code: p.code, title: p.title, isCad: false })), 0);
      }
    };
    el.addEventListener('click', open);
    el.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });

  // ---------- Lightbox with Pan & Zoom (Mouse Wheel + Drag) ----------
  const lb = document.getElementById('lightbox');
  const lbStage = document.getElementById('lbStage');
  const lbImage = document.getElementById('lbImage');
  const lbCode = document.getElementById('lbCode');
  const lbTitle = document.getElementById('lbTitle');
  const lbCaption = document.getElementById('lbCaption');
  const lbCounter = document.getElementById('lbCounter');
  const lbPrev = document.getElementById('lbPrev');
  const lbNext = document.getElementById('lbNext');
  const zoomResetBtn = document.getElementById('zoomReset');

  let slides = [];
  let slideIdx = 0;
  let scale = 1;
  let tx = 0;
  let ty = 0;
  let dragging = false;
  let startX = 0;
  let startY = 0;

  function applyTransform() {
    lbImage.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
    zoomResetBtn.textContent = `${Math.round(scale * 100)}%`;
  }

  function resetZoom() {
    scale = 1;
    tx = 0;
    ty = 0;
    applyTransform();
  }

  function renderSlide() {
    const s = slides[slideIdx];
    if (!s) return;
    lbImage.src = s.src;
    lbImage.alt = s.title;
    lbCode.textContent = s.code || '';
    lbTitle.textContent = s.title || '';
    lbCaption.textContent = s.caption || '';
    lbCounter.textContent = `${slideIdx + 1} / ${slides.length}`;
    lbStage.classList.toggle('is-cad', Boolean(s.isCad));
    const multi = slides.length > 1;
    lbPrev.style.display = multi ? 'grid' : 'none';
    lbNext.style.display = multi ? 'grid' : 'none';
    resetZoom();
  }

  function openLightbox(newSlides, startIndex = 0) {
    slides = newSlides;
    slideIdx = startIndex;
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
    renderSlide();
  }

  function closeLightbox() {
    lb.classList.remove('open');
    document.body.style.overflow = '';
    resetZoom();
  }

  function stepSlide(delta) {
    if (slides.length <= 1) return;
    slideIdx = (slideIdx + delta + slides.length) % slides.length;
    renderSlide();
  }

  document.getElementById('lbClose').addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', e => { e.stopPropagation(); stepSlide(-1); });
  lbNext.addEventListener('click', e => { e.stopPropagation(); stepSlide(1); });

  document.getElementById('zoomIn').addEventListener('click', () => {
    scale = Math.min(4.5, scale + 0.5);
    applyTransform();
  });
  document.getElementById('zoomOut').addEventListener('click', () => {
    scale = Math.max(1, scale - 0.5);
    if (scale === 1) { tx = 0; ty = 0; }
    applyTransform();
  });
  zoomResetBtn.addEventListener('click', resetZoom);

  lbStage.addEventListener('wheel', e => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.28 : -0.28;
    scale = Math.min(4.5, Math.max(1, scale + delta));
    if (scale === 1) { tx = 0; ty = 0; }
    applyTransform();
  }, { passive: false });

  lbStage.addEventListener('pointerdown', e => {
    if (scale <= 1 || e.target.closest('.lb-nav')) return;
    dragging = true;
    startX = e.clientX - tx;
    startY = e.clientY - ty;
    lbStage.classList.add('dragging');
    lbStage.setPointerCapture(e.pointerId);
  });
  lbStage.addEventListener('pointermove', e => {
    if (!dragging) return;
    tx = e.clientX - startX;
    ty = e.clientY - startY;
    applyTransform();
  });
  lbStage.addEventListener('pointerup', () => {
    dragging = false;
    lbStage.classList.remove('dragging');
  });
  lbStage.addEventListener('pointercancel', () => {
    dragging = false;
    lbStage.classList.remove('dragging');
  });

  lbStage.addEventListener('dblclick', () => {
    if (scale > 1) resetZoom();
    else { scale = 2.2; applyTransform(); }
  });

  lb.addEventListener('click', e => {
    if (e.target === lb) closeLightbox();
  });

  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    else if (e.key === 'ArrowRight') stepSlide(1);
    else if (e.key === 'ArrowLeft') stepSlide(-1);
    else if (e.key === '+' || e.key === '=') { scale = Math.min(4.5, scale + 0.5); applyTransform(); }
    else if (e.key === '-') { scale = Math.max(1, scale - 0.5); if (scale === 1) { tx = 0; ty = 0; } applyTransform(); }
    else if (e.key === '0') resetZoom();
  });

  // ---------- Inquiry Form (WhatsApp / Email) ----------
  const inquiryForm = document.getElementById('inquiryForm');
  const getInquiryValues = () => {
    const name = document.getElementById('inqName').value.trim() || 'A prospective client';
    const service = document.getElementById('inqService').value;
    const message = document.getElementById('inqMessage').value.trim();
    return { name, service, message };
  };

  document.getElementById('sendWhatsapp').addEventListener('click', () => {
    const { name, service, message } = getInquiryValues();
    if (!message) {
      showToast('Please write a short project brief first');
      document.getElementById('inqMessage').focus();
      return;
    }
    const text = `Hi Nihad V, I'm ${name}.\nScope: ${service}\nBrief: ${message}`;
    window.open(`https://wa.me/${data.profile.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  });

  inquiryForm.addEventListener('submit', e => {
    e.preventDefault();
    const { name, service, message } = getInquiryValues();
    const subject = `Project Inquiry — ${service} (${name})`;
    const body = `Hi Nihad V,\n\nName: ${name}\nScope: ${service}\n\nBrief:\n${message}\n`;
    window.location.href = `mailto:${data.profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    showToast('Opening email client...');
  });

  // ---------- Scroll Reveal Observer ----------
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
})();

