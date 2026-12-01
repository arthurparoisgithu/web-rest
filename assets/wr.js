/* WebReset : comparateur avant/après, vidéo, apparition des sections. Sans dépendance. */
(() => {
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  // En-tête : le filet n'apparaît qu'une fois la page défilée
  const top = document.querySelector('.top');
  if (top) {
    const f = () => top.classList.toggle('defile', scrollY > 8);
    f(); addEventListener('scroll', f, { passive: true });
  }

  // Comparateurs avant/après
  document.querySelectorAll('.galerie').forEach(g => {
    const P = JSON.parse(g.dataset.paires), d = g.querySelector('.duo'), r = d.querySelector('input');
    const [a, b] = d.querySelectorAll('img');
    const leg = g.querySelector('.legende');
    const onglets = [...g.querySelectorAll('.onglets-g button')];
    let touche = false;
    const set = v => { d.style.setProperty('--p', v + '%'); r.value = v; };
    r.addEventListener('input', () => { touche = true; set(r.value); });
    d.addEventListener('pointerdown', () => { touche = true; });
    d.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      touche = true;
      const k = d.getBoundingClientRect();
      set(Math.max(0, Math.min(100, (e.clientX - k.left) / k.width * 100)).toFixed(1));
    });
    const montre = i => {
      const p = P[i];
      onglets.forEach((x, k) => { x.setAttribute('aria-selected', k === i); x.tabIndex = k === i ? 0 : -1; });
      d.classList.add('change');
      setTimeout(() => {
        a.src = p.a; b.src = p.b;
        a.alt = p.aa || p.n + ', avant'; b.alt = p.ab || p.n + ', après';
        if (!g.dataset.ratio) d.style.aspectRatio = p.w + '/' + p.h;
        set(50);
        if (leg) { leg.querySelector('strong').textContent = p.t; leg.querySelector('span').textContent = p.x; leg.querySelector('p').textContent = p.d; }
        const fin = () => d.classList.remove('change');
        (b.decode ? b.decode().catch(() => {}) : Promise.resolve()).then(fin);
      }, calme ? 0 : 200);
    };
    onglets.forEach((btn, i) => {
      btn.tabIndex = i === 0 ? 0 : -1;
      btn.addEventListener('click', () => { touche = true; montre(i); });
      btn.addEventListener('keydown', e => {
        const s = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!s) return;
        const n = (i + s + onglets.length) % onglets.length;
        onglets[n].focus(); touche = true; montre(n);
      });
    });
    const charge = () => P.forEach(p => { new Image().src = p.a; new Image().src = p.b; });
    'requestIdleCallback' in window ? requestIdleCallback(charge) : setTimeout(charge, 1200);

    // À l'ouverture, le curseur balaie une fois pour montrer qu'il se déplace
    if (!calme && g.closest('.hero')) {
      setTimeout(() => {
        let t0;
        const pas = t => {
          if (touche) return;
          t0 ??= t;
          const k = Math.min((t - t0) / 2000, 1);
          set((50 + 30 * Math.sin(k * Math.PI * 2) * (1 - k)).toFixed(1));
          if (k < 1) requestAnimationFrame(pas);
        };
        requestAnimationFrame(pas);
      }, 1500);
    }
  });

  // Visite vidéo : lecture quand elle est à l'écran, un seul bouton, un trait d'avancement
  document.querySelectorAll('.film').forEach(f => {
    const v = f.querySelector('video'), bt = f.querySelector('button'), av = f.querySelector('.avance');
    v.removeAttribute('controls');
    let voulu = !calme, visible = false;
    const maj = () => {
      f.dataset.etat = v.paused ? 'pause' : 'lecture';
      bt.setAttribute('aria-label', v.paused ? 'Lire la visite vidéo' : 'Mettre la visite vidéo en pause');
    };
    const suit = () => {
      if (v.duration) av.style.setProperty('--t', (v.currentTime / v.duration).toFixed(4));
      if (!v.paused) requestAnimationFrame(suit);
    };
    const bascule = () => { if (v.paused) { voulu = true; v.play().catch(() => {}); } else { voulu = false; v.pause(); } };
    bt.addEventListener('click', bascule);
    v.addEventListener('click', bascule);
    v.addEventListener('play', () => { maj(); suit(); });
    v.addEventListener('pause', maj);
    new IntersectionObserver(es => es.forEach(e => {
      visible = e.isIntersecting;
      if (visible && voulu) v.play().catch(() => {}); else if (!visible) v.pause();
    }), { threshold: .55 }).observe(f);
    maj();
  });

  // Sections : le filet se trace et le titre monte, une fois
  const sections = document.querySelectorAll('.s');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('vu'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -14% 0px' });
    sections.forEach(s => io.observe(s));
  } else sections.forEach(s => s.classList.add('vu'));
})();
