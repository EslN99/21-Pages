/* Medição: só liga depois do "Aceitar". O ID do contêiner fica aqui. */
(() => {
  const GTM = 'GTM-PLBXRXG9';
  const CHAVE = 'medir';
  window.dataLayer = window.dataLayer || [];
  let ligado = false;
  const ler = () => { try { return localStorage.getItem(CHAVE); } catch { return null; } };
  const gravar = (v) => { try { localStorage.setItem(CHAVE, v); } catch { /* sem armazenamento */ } };
  const enviar = (event, rotulo) => {
    if (ligado) dataLayer.push({ event, rotulo, pagina: location.pathname });
  };
  const limpo = (el) => (el ? el.textContent.replace(/\s+/g, ' ').trim().slice(0, 80) : '');
  const nomeDaSecao = (s) => s.id || limpo(s.querySelector('h1, h2'));

  function ligar() {
    if (ligado || !GTM) return;
    ligado = true;
    dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtm.js?id=${GTM}`;
    document.head.append(s);
    if (!('IntersectionObserver' in window)) return;
    const olho = new IntersectionObserver((vistos) => {
      vistos.filter((v) => v.isIntersecting).forEach(({ target }) => {
        olho.unobserve(target);
        enviar('ver_secao', nomeDaSecao(target));
      });
    }, { rootMargin: '0px 0px -40% 0px' });
    document.querySelectorAll('main section').forEach((s2) => olho.observe(s2));
  }

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    const secao = a.closest('section, header, footer, nav, #barra');
    if (a.hostname === 'wa.me') {
      const texto = new URL(a.href).searchParams.get('text') || '';
      enviar('clique_whatsapp', a.matches('[data-escolha]') ? texto : (secao && (secao.id || nomeDaSecao(secao))) || a.getAttribute('aria-label') || limpo(a));
    } else if (a.hostname.endsWith('behance.net')) {
      enviar('clique_projeto', limpo(a.querySelector('h3')) || a.getAttribute('aria-label') || limpo(a));
    }
  }, true);
  document.addEventListener('change', (e) => {
    if (e.target.name === 'opcao') enviar('escolha_servico', e.target.value);
  });
  document.querySelectorAll('.faq details').forEach((d) => {
    let primeira = d.open;
    d.addEventListener('toggle', () => {
      if (primeira) { primeira = false; return; }
      if (d.open) enviar('abrir_duvida', limpo(d.querySelector('summary')));
    });
  });

  function aviso() {
    if (!GTM || document.getElementById('aviso')) return;
    const caixa = document.createElement('div');
    caixa.id = 'aviso';
    caixa.className = 'aviso';
    caixa.setAttribute('role', 'region');
    caixa.setAttribute('aria-label', 'Cookies');
    caixa.innerHTML = '<p>Usamos cookies para medir as visitas e melhorar o site.</p><div><button type="button" data-v="nao">Recusar</button><button type="button" data-v="sim">Aceitar</button></div>';
    caixa.addEventListener('click', (e) => {
      const v = e.target.dataset.v;
      if (!v) return;
      gravar(v);
      caixa.remove();
      if (v === 'sim') ligar();
      else if (ligado) location.reload();
    });
    document.body.append(caixa);
  }

  document.querySelectorAll('[data-cookies]').forEach((b) => {
    b.hidden = !GTM;
    b.addEventListener('click', aviso);
  });
  if (ler() === 'sim') ligar();
  else if (ler() !== 'nao') aviso();
})();
