/* Salvamento automático dos formulários: aparelho, fila de envio e Google Drive */
window.Envio = (() => {
  /* Endereço do App da Web (apps-script/Codigo.gs), termina em /exec. Vazio desliga o envio ao Drive. */
  const ENDPOINT = 'https://script.google.com/macros/s/AKfycbxA0bvvd_yVsV2tQNqCWPPwpdAbCCwos7uZ9JtC7ifBOk-2egO3DdIyrUi1PE4JGQlRLA/exec';

  const url = new URL(location.href);
  const cliente = (url.searchParams.get('cliente') || '').trim();
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const novoId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');

  /* Arquivos ficam no IndexedDB, que tem espaço para fotos */
  let banco;
  const abrirBanco = () => (banco ||= new Promise((ok, ruim) => {
    const p = indexedDB.open('21pages', 1);
    p.onupgradeneeded = () => p.result.createObjectStore('arquivos');
    p.onsuccess = () => ok(p.result);
    p.onerror = () => ruim(p.error);
  }));
  const usar = async (modo, f) => {
    const b = await abrirBanco();
    return new Promise((ok, ruim) => {
      const t = b.transaction('arquivos', modo);
      const r = f(t.objectStore('arquivos'));
      t.oncomplete = () => ok(r.result);
      t.onerror = t.onabort = () => ruim(t.error);
    });
  };
  const guardar = (k, v) => usar('readwrite', (s) => s.put(v, k)).then(() => true, () => false);
  const pegar = (k) => usar('readonly', (s) => s.get(k)).catch(() => undefined);
  const apagar = (k) => usar('readwrite', (s) => s.delete(k)).catch(() => {});

  async function chamar(dados, vezes = 1) {
    for (let t = 1; ; t++) {
      const corte = new AbortController();
      const relogio = setTimeout(() => corte.abort(), 120000);
      try {
        /* text/plain evita a checagem prévia que o Apps Script não responde */
        const r = await fetch(ENDPOINT, { method: 'POST', signal: corte.signal, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(dados) });
        const j = await r.json();
        if (j.ok) return j;
        throw Object.assign(new Error(j.erro || 'erro'), { final: !j.tente });
      } catch (e) {
        if (e.final || t >= vezes) throw e;
        await espera(1500 * t);
      } finally { clearTimeout(relogio); }
    }
  }

  /* montar(final) devolve {nome, contato, etapa, respostas, estado, arquivos} ou null se ainda não há o que salvar */
  function criar({ form, chave, montar, avisar = () => {} }) {
    const CH = `${chave}_envio`;
    let id = '';
    try { id = localStorage.getItem(CH) || ''; } catch { /* sem armazenamento */ }
    const usarId = (v) => { id = v; try { localStorage.setItem(CH, v); } catch { /* sem armazenamento */ } };
    if (!/^[0-9a-f]{32}$/.test(id)) usarId(novoId());
    let rodando = false, denovo = false, pendente = false, fechado = false, existe = false, falhas = 0, relogio;

    const pacote = (p, final) => ({ acao: 'salvar', form, id, cliente, final, v: Date.now(), nome: p.nome, contato: p.contato, etapa: p.etapa, respostas: p.respostas, estado: final ? undefined : p.estado, arquivos: final ? p.arquivos.map((a) => a.id) : undefined });
    async function mandarArquivos(lista, vezes, andar = () => {}) {
      let n = 0;
      for (const a of lista) {
        andar(++n, lista.length);
        if (a.enviado()) continue;
        const c = await a.conteudo();
        if (!c) continue;
        await chamar({ acao: 'arquivo', form, id, campo: a.campo, arquivo: a.id, nome: c.nome, tipo: c.tipo, dados: c.dados }, vezes);
        a.marcar();
      }
    }
    async function rodar() {
      clearTimeout(relogio);
      if (!ENDPOINT || fechado) return;
      if (rodando) { denovo = true; return; }
      rodando = true;
      try {
        do {
          denovo = false;
          const p = montar(false);
          if (!p) return;
          avisar('salvando');
          await chamar(pacote(p, false));
          existe = true;
          await mandarArquivos(p.arquivos, 1);
        } while (denovo && !fechado);
        pendente = false; falhas = 0; avisar('salvo');
      } catch (e) {
        pendente = true; avisar('espera');
        if (!fechado) relogio = setTimeout(rodar, Math.min(60000, 5000 * 2 ** falhas++));
      } finally { rodando = false; }
    }
    addEventListener('online', () => { if (pendente) rodar(); });
    document.addEventListener('visibilitychange', () => {
      if (!ENDPOINT || fechado || !pendente) return;
      if (document.visibilityState === 'visible') { rodar(); return; }
      const p = montar(false);
      if (p) navigator.sendBeacon?.(ENDPOINT, JSON.stringify(pacote(p, false)));
    });

    return {
      mexeu() { pendente = true; },
      salvar: rodar,
      link() { const u = new URL(location.origin + location.pathname); if (cliente) u.searchParams.set('cliente', cliente); u.searchParams.set('r', id); return u.href; },
      /* Link de continuação: devolve o estado salvo no Drive, ou null */
      async retomar() {
        const r = url.searchParams.get('r');
        if (!r) return null;
        const limpa = () => { const u = new URL(location.href); u.searchParams.delete('r'); history.replaceState(null, '', u); };
        if (r === id || !ENDPOINT || !/^[0-9a-f]{32}$/.test(r)) { limpa(); return null; }
        const j = await chamar({ acao: 'retomar', form, id: r }, 3);
        limpa();
        if (j.concluido) return { concluido: true };
        usarId(r);
        return { estado: j.estado, recebidos: j.recebidos || [] };
      },
      async finalizar(andar) {
        fechado = true; clearTimeout(relogio);
        while (rodando) await espera(200);
        try {
          const p = montar(true);
          /* A pasta precisa existir antes dos arquivos */
          if (!existe && p.arquivos.some((a) => !a.enviado())) await chamar(pacote(p, false), 3);
          await mandarArquivos(p.arquivos, 3, andar);
          await chamar(pacote(p, true), 3);
          pendente = false;
          try { localStorage.removeItem(CH); } catch { /* sem armazenamento */ }
        } catch (e) { fechado = false; pendente = true; throw e; }
      },
      recomecar() { usarId(novoId()); pendente = false; },
    };
  }
  return { ligado: !!ENDPOINT, cliente, novoId, guardar, pegar, apagar, criar };
})();
