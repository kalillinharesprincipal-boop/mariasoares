{
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // WhatsApp: cada botão abre a conversa com a mensagem do seu data-msg
  $$('a[data-msg]').forEach((a) => {
    a.href += '?text=' + encodeURIComponent(a.dataset.msg);
    a.target = '_blank';
    a.rel = 'noopener';
  });

  // Topo e menu do celular
  const topo = $('#topo'), menu = $('#menu'), abre = $('.abre');
  const sombra = () => topo.classList.toggle('rolou', scrollY > 10);
  addEventListener('scroll', sombra, { passive: true });
  sombra();
  const alterna = (v) => {
    menu.classList.toggle('aberto', v);
    abre.setAttribute('aria-expanded', v);
    abre.setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu');
  };
  abre.addEventListener('click', () => alterna(!menu.classList.contains('aberto')));
  menu.addEventListener('click', (e) => e.target.closest('a') && alterna(false));
  addEventListener('keydown', (e) => e.key === 'Escape' && alterna(false));

  // Entrada suave das seções
  if ('IntersectionObserver' in window) {
    const olho = new IntersectionObserver((itens) => itens.forEach((i) => {
      if (i.isIntersecting) { i.target.classList.add('viu'); olho.unobserve(i.target); }
    }), { threshold: 0.12 });
    $$('.rev').forEach((el) => olho.observe(el));
  } else {
    $$('.rev').forEach((el) => el.classList.add('viu'));
  }

  // Fotos e depoimentos: setas, pontos, toque e arraste com o mouse
  $$('.carrossel').forEach((caixa) => {
    const acha = (s) => caixa.querySelector(s);
    const trilho = acha('.trilho'), pontos = acha('.pontos'), total = trilho.children.length;
    let atual = 0;
    const vai = (n) => {
      atual = (n + total) % total;
      trilho.scrollTo({ left: atual * trilho.clientWidth, behavior: calmo ? 'auto' : 'smooth' });
      marca();
    };
    const marca = () => [...pontos.children].forEach((b, i) => b.setAttribute('aria-current', i === atual));
    for (let i = 0; i < total; i++) {
      const b = document.createElement('button');
      b.setAttribute('aria-label', `Ver ${caixa.dataset.item} ${i + 1} de ${total}`);
      b.addEventListener('click', () => vai(i));
      pontos.append(b);
    }
    marca();
    acha('.ant').addEventListener('click', () => vai(atual - 1));
    acha('.prox').addEventListener('click', () => vai(atual + 1));
    trilho.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); vai(atual + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); vai(atual - 1); }
    });
    let espera;
    trilho.addEventListener('scroll', () => {
      clearTimeout(espera);
      espera = setTimeout(() => {
        if (puxando) return;
        atual = Math.round(trilho.scrollLeft / trilho.clientWidth);
        marca();
        trilho.classList.remove('puxa');
      }, 120);
    }, { passive: true });

    let puxando = false, x0 = 0, s0 = 0;
    trilho.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button) return;
      puxando = true; x0 = e.clientX; s0 = trilho.scrollLeft;
      trilho.setPointerCapture(e.pointerId);
      trilho.classList.add('puxa');
    });
    trilho.addEventListener('pointermove', (e) => { if (puxando) trilho.scrollLeft = s0 - (e.clientX - x0); });
    const solta = (e) => {
      if (!puxando) return;
      puxando = false;
      const d = e.clientX - x0;
      if (!d) { trilho.classList.remove('puxa'); return; }
      vai(Math.max(0, Math.min(total - 1, atual + (d < -50 ? 1 : d > 50 ? -1 : 0))));
    };
    trilho.addEventListener('pointerup', solta);
    trilho.addEventListener('pointercancel', solta);
    addEventListener('resize', () => { trilho.scrollLeft = atual * trilho.clientWidth; });
    trilho.addEventListener('dragstart', (e) => e.preventDefault());
  });
}
