/* CONTATO
   Coloque o WhatsApp comercial só com números. Exemplo: 5512999999999
   Vazio, os botões abrem o direct do Instagram. */
const WHATSAPP = '';
const DIRECT = 'https://ig.me/m/21pages.web';

const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const zap = (texto) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;

/* Botões de contato */
document.querySelectorAll('[data-contato]').forEach((a) => {
  a.href = WHATSAPP ? zap('Olá! Vim pelo site da 21pages e quero conversar.') : DIRECT;
});

/* Escolha do serviço */
const pedir = document.querySelector('[data-escolha]');
if (pedir) {
  const aviso = document.getElementById('aviso');
  const mensagem = () => `Olá! Quero um orçamento: ${document.querySelector('[name=opcao]:checked').value}.`;
  const atualizar = () => {
    if (!WHATSAPP) return;
    pedir.href = zap(mensagem());
    aviso.textContent = 'Abre no WhatsApp, com a mensagem pronta.';
  };
  document.querySelectorAll('[name=opcao]').forEach((i) => i.addEventListener('change', atualizar));
  atualizar();
  pedir.addEventListener('click', () => {
    if (WHATSAPP) return;
    const texto = mensagem();
    const manual = () => { aviso.textContent = `Escreva: ${texto}`; };
    if (!navigator.clipboard) return manual();
    navigator.clipboard.writeText(texto).then(() => {
      aviso.textContent = 'Mensagem copiada. É só colar na conversa.';
    }, manual);
  });
}

/* Animação do Google Ads */
const ads = document.getElementById('google-ads');
if (ads && !calmo && 'IntersectionObserver' in window) {
  const busca = document.getElementById('busca');
  const frase = busca.textContent;
  const numeros = [...ads.querySelectorAll('[data-numero]')];
  const olho = new IntersectionObserver((vistos) => {
    if (!vistos.some((v) => v.isIntersecting)) return;
    olho.disconnect();
    ads.classList.add('vivo');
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
  olho.observe(ads);
}

/* Carrossel do link da bio */
const trilho = document.getElementById('trilho');
document.querySelectorAll('[data-mover]').forEach((b) => b.addEventListener('click', () => {
  const passo = trilho.firstElementChild.getBoundingClientRect().width + 12;
  trilho.scrollBy({ left: b.dataset.mover * passo, behavior: calmo ? 'auto' : 'smooth' });
}));
