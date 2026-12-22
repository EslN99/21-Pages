const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Escolha do serviço: troca a mensagem do WhatsApp */
const pedir = document.querySelector('[data-escolha]');
if (pedir) {
  const atualizar = () => {
    const servico = document.querySelector('[name=opcao]:checked').value;
    const link = new URL(pedir.href);
    link.search = `text=${encodeURIComponent(`Olá! Quero um orçamento: ${servico}.`)}`;
    pedir.href = link;
  };
  document.querySelectorAll('[name=opcao]').forEach((i) => i.addEventListener('change', atualizar));
  atualizar();
}

/* Animação do Google Ads */
const secao = document.getElementById('busca-google');
if (secao && !calmo && 'IntersectionObserver' in window) {
  const busca = document.getElementById('busca');
  const frase = busca.textContent;
  const numeros = [...secao.querySelectorAll('[data-numero]')];
  const olho = new IntersectionObserver((vistos) => {
    if (!vistos.some((v) => v.isIntersecting)) return;
    olho.disconnect();
    secao.classList.add('vivo');
    const inicio = performance.now();
    const passo = (agora) => {
      const t = Math.min(Math.max((agora - inicio) / 2400, 0), 1);
      const suave = 1 - (1 - t) ** 3;
      busca.textContent = frase.slice(0, Math.round(frase.length * Math.min(t / 0.6, 1)));
      numeros.forEach((n) => {
        n.textContent = (n.dataset.numero * suave).toFixed(n.dataset.casas).replace('.', ',');
      });
      if (t < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }, { rootMargin: '0px 0px -20% 0px' });
  olho.observe(secao);
}

/* Blocos entram na rolagem. Cada linha: seletor do grupo */
if (!calmo && 'IntersectionObserver' in window) {
  const entra = new IntersectionObserver((vistos) => {
    vistos.filter((v) => v.isIntersecting).forEach(({ target }) => {
      entra.unobserve(target);
      const itens = target.matches('[data-grupo]') ? [...target.children] : [target];
      itens.forEach((i) => i.classList.remove('espera'));
      setTimeout(() => itens.forEach((i) => i.classList.remove('entra')), 1400);
      if (target.scrollWidth > target.clientWidth + 40) target.classList.add('puxa');
    });
  }, { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('[data-entra], [data-grupo]').forEach((alvo) => {
    const itens = alvo.matches('[data-grupo]') ? [...alvo.children] : [alvo];
    if (alvo.getBoundingClientRect().top > innerHeight) {
      itens.forEach((i, n) => {
        i.style.setProperty('--n', n % 6);
        i.classList.add('espera');
      });
      requestAnimationFrame(() => itens.forEach((i) => i.classList.add('entra')));
    }
    entra.observe(alvo);
  });
}

/* Carrossel do link da bio */
const trilho = document.getElementById('trilho');
document.querySelectorAll('[data-mover]').forEach((b) => b.addEventListener('click', () => {
  const passo = trilho.firstElementChild.getBoundingClientRect().width + 12;
  trilho.scrollBy({ left: b.dataset.mover * passo, behavior: calmo ? 'auto' : 'smooth' });
}));

/* Botão fixo no celular */
const barra = document.getElementById('barra');
if (barra && 'IntersectionObserver' in window) {
  const naTela = new Set();
  const vigia = new IntersectionObserver((vistos) => {
    vistos.forEach((v) => (v.isIntersecting ? naTela.add(v.target) : naTela.delete(v.target)));
    barra.classList.toggle('visivel', naTela.size === 0);
  });
  document.querySelectorAll('[data-sem-barra], .rodape').forEach((s) => vigia.observe(s));
}
