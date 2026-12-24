{
const WHATSAPP = '5512981060421';
const CHAVE = '21pages-briefing' + (Envio.cliente ? `_${Envio.cliente}` : '');
const MAX_ARQUIVO = 25 * 1024 * 1024;
const MAX_POR_CAMPO = 20;

const UFS = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');
const CONSELHOS = 'CRM COREN CREF CRO CRP CREFITO CRN CRF CRFa CRBM CRBio CRMV CRESS OAB CRC CREA CAU CRECI CRA Outro'.split(' ');
const sim = (id) => (v) => v[id] === 'Sim';

/* t: texto, area, um, varios, lista, arquivos. req: obrigatório. se: quando aparece */
const ETAPAS = [
  { id: 'voce', nome: 'Você', titulo: 'Primeiro, <em>você.</em>', intro: 'Dados para o site e para falarmos com você.', campos: [
    { id: 'nome', r: 'Nome completo', req: 1, ac: 'name' },
    { id: 'nome_site', r: 'Como seu nome aparece no site', ph: 'Ex.: Dra. Ana Souza' },
    { id: 'whatsapp', r: 'Seu WhatsApp', d: 'Para falarmos sobre o projeto.', req: 1, tipo: 'tel', ac: 'tel-national', ph: '11 90000 0000' },
    { id: 'email', r: 'Seu email', req: 1, tipo: 'email', ac: 'email' },
    { id: 'tem_dominio', t: 'um', r: 'Você já tem um domínio?', d: 'É o endereço do site, como seunome.com.br.', ops: ['Sim', 'Ainda não'] },
    { id: 'dominio', r: 'Qual é o domínio?', se: sim('tem_dominio'), ph: 'seunome.com.br' },
    { id: 'dominio_ideias', r: 'Que endereços você gostaria?', d: 'Sugira até 3. Vamos ver qual está livre.', se: (v) => v.tem_dominio === 'Ainda não', ph: 'anasouza.com.br' },
    { id: 'documento', r: 'CPF ou CNPJ', d: 'Só para registrar o domínio. Não aparece no site.', se: (v) => v.tem_dominio === 'Ainda não', modo: 'numeric', privado: 1 },
  ] },
  { id: 'profissao', nome: 'Profissão', titulo: 'Sua <em>profissão.</em>', intro: 'Área, nicho e registro profissional.', campos: [
    { id: 'area', t: 'um', r: 'Qual é a sua área?', req: 1, ops: ['Saúde', 'Jurídico', 'Contábil', 'Beleza e estética', 'Educação', 'Arquitetura e engenharia', 'Serviços em geral', 'Outra'] },
    { id: 'profissao', r: 'Sua profissão', req: 1, ph: 'Ex.: nutricionista', ac: 'organization-title' },
    { id: 'nicho', t: 'area', r: 'Qual é o seu nicho?', d: 'O tema ou público em que você se especializa.', req: 1, ph: 'Ex.: nutrição esportiva para mulheres que correm' },
    { id: 'tem_registro', t: 'um', r: 'Você tem registro em conselho?', d: 'CRM, COREN, CREF, OAB e outros.', req: 1, ops: ['Sim', 'Não'] },
    { id: 'registros', t: 'lista', r: 'Seus registros', req: 1, se: sim('tem_registro'), item: 'Registro', mais: 'Adicionar outro registro', campos: [
      { id: 'conselho', t: 'select', r: 'Conselho', req: 1, ops: CONSELHOS },
      { id: 'outro', r: 'Qual conselho?', req: 1, se: (i) => i.conselho === 'Outro' },
      { id: 'numero', r: 'Número', req: 1, ph: 'Ex.: 123456' },
      { id: 'uf', t: 'select', r: 'Estado ou região', ops: UFS },
      { id: 'rqe', r: 'RQE e especialidade', d: 'Se tiver mais de um, separe por vírgula.', se: (i) => i.conselho === 'CRM', ph: 'Ex.: 12345 Dermatologia' },
    ] },
    { id: 'formacao', t: 'area', r: 'Formação e cursos', d: 'Faculdade, especializações, prêmios e entidades.', ph: 'Curso, instituição e ano' },
  ] },
  { id: 'negocio', nome: 'Negócio', titulo: 'Seu <em>negócio.</em>', intro: 'Conte do seu jeito. Nós cuidamos do texto final.', campos: [
    { id: 'negocio', r: 'Nome do negócio', d: 'Clínica, escritório, estúdio ou marca.', ac: 'organization' },
    { id: 'historia', t: 'area', r: 'Sua história', d: 'Como começou, há quanto tempo atua e o que move você.', req: 1 },
    { id: 'publico', t: 'area', r: 'Quem é o seu cliente ideal?', d: 'Idade, momento de vida e o que procura.' },
    { id: 'dor', t: 'area', r: 'Que problema você resolve?', d: 'O que o cliente sente antes de chegar até você.' },
    { id: 'diferenciais', t: 'area', r: 'Por que escolhem você?', d: 'Método, estrutura, atendimento, experiência.' },
  ] },
  { id: 'servicos', nome: 'Serviços', titulo: 'Seus <em>serviços.</em>', intro: 'Comece pelos mais importantes.', campos: [
    { id: 'servicos', t: 'lista', r: 'O que você oferece', req: 1, item: 'Serviço', mais: 'Adicionar serviço', campos: [
      { id: 'nome', r: 'Nome do serviço', req: 1 },
      { id: 'descricao', t: 'area', r: 'Como funciona e para quem é' },
    ] },
    { id: 'principal', r: 'Qual você mais quer vender?', d: 'Ele ganha destaque no site.' },
    { id: 'precos', t: 'um', r: 'Mostrar preços no site?', ops: ['Sim', 'Não'] },
    { id: 'precos_quais', t: 'area', r: 'Quais preços?', se: sim('precos'), ph: 'Serviço e valor' },
    { id: 'duvidas', t: 'area', r: 'Perguntas que você sempre ouve', d: 'Se puder, já com a resposta. Viram a seção de dúvidas.' },
  ] },
  { id: 'contato', nome: 'Contato', titulo: 'Como <em>encontrar você.</em>', intro: 'Estas informações ficam visíveis no site.', campos: [
    { id: 'acao', t: 'um', r: 'O que o visitante deve fazer?', d: 'Será o botão principal.', req: 1, ops: ['Chamar no WhatsApp', 'Agendar online', 'Ligar', 'Preencher formulário'] },
    { id: 'agenda', r: 'Link da agenda', se: (v) => v.acao === 'Agendar online', tipo: 'url' },
    { id: 'whatsapp_site', r: 'WhatsApp que vai no site', d: 'Deixe vazio se for o mesmo.', tipo: 'tel' },
    { id: 'telefone', r: 'Telefone fixo', tipo: 'tel' },
    { id: 'atendimento', t: 'varios', r: 'Como você atende?', ops: ['Presencial', 'Online', 'Em domicílio'] },
    { id: 'endereco', t: 'area', r: 'Endereço completo', d: 'Com sala, bairro, cidade e CEP. Se tiver mais de um, coloque todos.', se: (v) => (v.atendimento || []).includes('Presencial'), ac: 'street-address' },
    { id: 'regiao', r: 'Cidades ou regiões que atende', se: (v) => (v.atendimento || []).includes('Em domicílio') },
    { id: 'horario', r: 'Dias e horários', ph: 'Ex.: segunda a sexta, 8h às 18h' },
    { id: 'pagamento', r: 'Convênios e formas de pagamento' },
    { id: 'instagram', r: 'Instagram', ph: '@seuperfil' },
    { id: 'redes', t: 'area', r: 'Outros links', d: 'Google Maps, LinkedIn, YouTube, site atual.' },
  ] },
  { id: 'estilo', nome: 'Estilo', titulo: 'O que seu site <em>transmite.</em>', intro: 'A percepção que fica em quem visita.', campos: [
    { id: 'percepcao', t: 'varios', max: 4, r: 'Que percepção você quer passar?', d: 'Escolha até 4.', req: 1, ops: ['Confiança', 'Acolhimento', 'Sofisticação', 'Autoridade', 'Modernidade', 'Leveza', 'Proximidade', 'Exclusividade', 'Agilidade', 'Tradição', 'Criatividade', 'Tecnologia'] },
    { id: 'sensacao', t: 'area', r: 'O que a pessoa deve pensar ao entrar?', ph: 'Ex.: encontrei alguém que me entende' },
    { id: 'tom', t: 'um', r: 'Como o site deve falar?', ops: ['Formal', 'Próximo e simples', 'Técnico', 'Descontraído'] },
    { id: 'referencias', t: 'area', r: 'Sites que você admira', d: 'Cole os links e diga o que gosta em cada um.' },
    { id: 'evitar', t: 'area', r: 'O que não pode ter no site?', d: 'Palavras, cores, estilos ou temas.' },
  ] },
  { id: 'fotos', nome: 'Fotos', titulo: 'Suas <em>fotos.</em>', intro: 'Prefira fotos originais, nítidas e bem iluminadas.', campos: [
    { id: 'fotos_pro', t: 'arquivos', r: 'Fotos suas ou da equipe', d: 'De rosto, meio corpo e atendendo.', imagem: 1 },
    { id: 'fotos_local', t: 'arquivos', r: 'Fotos do estabelecimento', d: 'Fachada, recepção, salas e detalhes.', imagem: 1 },
    { id: 'fotos_link', t: 'area', r: 'Ou cole os links das fotos', d: 'Drive, Dropbox ou iCloud. Libere o acesso para qualquer pessoa com o link.', ph: 'https://drive.google.com/' },
    { id: 'autoriza', t: 'um', r: 'As pessoas nas fotos autorizaram o uso?', ops: ['Sim', 'Só eu apareço', 'Preciso confirmar'] },
  ] },
  { id: 'marca', nome: 'Identidade visual', titulo: 'Sua <em>marca.</em>', intro: 'Logo, cores e fontes que você já usa.', campos: [
    { id: 'tem_marca', t: 'um', r: 'Você já tem identidade visual?', req: 1, ops: ['Sim, completa', 'Só o logo', 'Ainda não'] },
    { id: 'marca_arquivos', t: 'arquivos', r: 'Envie logo e manual da marca', d: 'De preferência em PDF, SVG ou PNG sem fundo.', se: (v) => v.tem_marca !== 'Ainda não' },
    { id: 'marca_link', t: 'area', r: 'Ou cole o link da pasta', d: 'Libere o acesso para qualquer pessoa com o link.', se: (v) => v.tem_marca !== 'Ainda não', ph: 'https://drive.google.com/' },
    { id: 'cores', r: 'Cores que você usa ou gosta', ph: 'Ex.: verde escuro e bege' },
    { id: 'mais', t: 'area', r: 'Quer contar mais alguma coisa?', d: 'Tudo o que ajude o site a ter a sua cara.' },
  ] },
];
const REVISAO = ETAPAS.length;

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...filhos) => {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...filhos.filter((f) => f != null));
  return n;
};

let V = {};
const A = {}; /* arquivos por campo: [{id, file, url, enviado}]. O conteúdo fica no IndexedDB. */
let atual = -1;
let ocupado = false;
let concluido = false;

try { V = JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch { V = {}; }
const estado = () => {
  const copia = { ...V };
  ETAPAS.forEach((e) => e.campos.forEach((c) => { if (c.privado) delete copia[c.id]; }));
  copia.arquivos = Object.entries(A).flatMap(([campo, l]) => l.map((a) => ({ campo, id: a.id, nome: a.file.name, tipo: a.file.type, tamanho: a.file.size, enviado: !!a.enviado })));
  return copia;
};
const salvar = () => {
  try { localStorage.setItem(CHAVE, JSON.stringify(estado())); } catch { /* sem armazenamento */ }
  envio.mexeu();
};
/* Traz de volta os arquivos guardados no aparelho ou já recebidos no Drive */
async function trazerArquivos() {
  const lista = V.arquivos || [];
  delete V.arquivos;
  Object.keys(A).forEach((k) => delete A[k]);
  for (const m of lista) {
    const file = await Envio.pegar(m.id);
    if (!file && !m.enviado) continue;
    (A[m.campo] ||= []).push({ id: m.id, enviado: m.enviado, file: file || { name: m.nome, type: m.tipo, size: m.tamanho }, url: file && FOTO.test(file.type) ? URL.createObjectURL(file) : '' });
  }
}
const FOTO = /^image\/(png|jpe?g|webp|svg)/;
const envio = Envio.criar({
  form: 'site', chave: CHAVE,
  avisar: (s) => { $('salvamento').textContent = { salvando: 'Salvando', salvo: 'Tudo salvo', espera: 'Sem conexão. Salvo neste aparelho, enviamos quando voltar.' }[s]; },
  montar: (final) => (!V.nome?.trim() ? null : {
    nome: V.negocio || V.nome_site || V.nome, contato: V.whatsapp,
    etapa: atual === REVISAO ? 'Revisão' : `${atual + 1} de ${REVISAO}`,
    respostas: respostas(final), estado: JSON.stringify(estado()),
    arquivos: camposArquivo().flatMap((c) => (A[c.id] || []).map((a) => ({
      id: a.id, campo: c.id, enviado: () => a.enviado, marcar: () => { a.enviado = true; salvar(); },
      conteudo: async () => { const f = await preparar(a.file, c.imagem); return { nome: f.name, tipo: f.type, dados: await base64(f) }; },
    }))),
  }),
});
const visivel = (c, v) => !c.se || c.se(v);

/* ---------- Campos ---------- */
let serie = 0;
function entrada(c, dono, mudou) {
  const id = `c${++serie}`;
  let n;
  if (c.t === 'area') n = el('textarea', { rows: 3 });
  else if (c.t === 'select') n = el('select', {}, el('option', { value: '', textContent: 'Escolha' }), ...c.ops.map((o) => el('option', { value: o, textContent: o })));
  else n = el('input', { type: c.tipo || 'text' });
  n.id = id; n.className = 'entrada'; n.value = dono[c.id] || '';
  if (c.ph) n.placeholder = c.ph;
  if (c.ac) n.autocomplete = c.ac;
  if (c.modo) n.inputMode = c.modo;
  if (c.tipo === 'url' || c.tipo === 'email') n.autocapitalize = 'none';
  if (c.req) n.required = true;
  n.addEventListener('input', () => { dono[c.id] = n.value; mudou(); });
  return n;
}
const opcional = (c) => (c.req ? null : el('small', { textContent: ' opcional' }));
function rotulo(tag, c) { return el(tag, {}, c.r, opcional(c)); }
function dica(c, alvo) {
  if (!c.d) return null;
  const d = el('p', { className: 'dica', id: `d${++serie}`, textContent: c.d });
  alvo?.setAttribute('aria-describedby', d.id);
  return d;
}
function simples(c, dono, mudou) {
  const n = entrada(c, dono, mudou);
  const r = rotulo('label', c); r.htmlFor = n.id;
  return el('div', {}, r, dica(c, n), n);
}

function campo(c, mudou) {
  let caixa;
  if (c.t === 'um' || c.t === 'varios') {
    const varios = c.t === 'varios';
    const grupo = el('div', { className: 'pilulas' });
    const travar = () => {
      if (!c.max) return;
      const cheio = (V[c.id] || []).length >= c.max;
      grupo.querySelectorAll('input').forEach((i) => { i.disabled = cheio && !i.checked; });
    };
    c.ops.forEach((o) => {
      const i = el('input', { type: varios ? 'checkbox' : 'radio', name: c.id, value: o });
      i.checked = varios ? (V[c.id] || []).includes(o) : V[c.id] === o;
      i.addEventListener('change', () => {
        V[c.id] = varios ? [...grupo.querySelectorAll(':checked')].map((x) => x.value) : o;
        travar(); mudou();
      });
      grupo.append(el('label', { className: 'pilula' }, i, o));
    });
    travar();
    caixa = el('fieldset', {}, rotulo('legend', c), dica(c), grupo);
  } else if (c.t === 'lista') {
    if (!V[c.id]?.length) V[c.id] = [{}];
    const itens = el('div');
    const desenhar = (foco) => {
      itens.replaceChildren(...V[c.id].map((item, n) => {
        const bloco = el('div', { className: 'item' });
        const partes = c.campos.map((s) => {
          const p = simples(s, item, () => { ver(); mudou(); });
          p.dataset.sub = s.id;
          return p;
        });
        const ver = () => c.campos.forEach((s, k) => { partes[k].hidden = !visivel(s, item); });
        ver();
        const cabo = el('header', { className: 'cabo' }, el('b', { textContent: `${c.item} ${n + 1}` }));
        if (V[c.id].length > 1) {
          const x = el('button', { type: 'button', className: 'tirar', textContent: 'Remover' });
          x.setAttribute('aria-label', `Remover ${c.item.toLowerCase()} ${n + 1}`);
          x.addEventListener('click', () => { V[c.id].splice(n, 1); desenhar(); mudou(); });
          cabo.append(x);
        }
        bloco.append(cabo, ...partes);
        return bloco;
      }));
      if (foco) itens.lastChild.querySelector('.entrada').focus();
    };
    desenhar();
    const mais = el('button', { type: 'button', className: 'mais', textContent: c.mais });
    mais.addEventListener('click', () => { V[c.id].push({}); desenhar(true); mudou(); });
    caixa = el('fieldset', {}, rotulo('legend', c), dica(c), itens, mais);
  } else if (c.t === 'arquivos') {
    caixa = arquivos(c, mudou);
  } else {
    caixa = simples(c, V, mudou);
  }
  caixa.classList.add('campo');
  caixa.dataset.campo = c.id;
  return caixa;
}

const TIPOS_MARCA = /\.(pdf|svg|png|jpe?g|webp|ai|eps|zip|ttf|otf)$/i;
const TIPOS_FOTO = /\.(png|jpe?g|webp|heic|heif)$/i;
function arquivos(c, mudou) {
  A[c.id] ||= [];
  const lista = el('ul', { className: 'arquivos' });
  const aviso = el('p', { className: 'msg', hidden: true });
  aviso.setAttribute('role', 'alert');
  const input = el('input', { type: 'file', multiple: true, id: `c${++serie}`, accept: c.imagem ? 'image/jpeg,image/png,image/webp' : '.pdf,.svg,.png,.jpg,.jpeg,.webp,.ai,.eps,.zip,.ttf,.otf' });
  input.setAttribute('aria-label', c.r);
  const desenhar = () => lista.replaceChildren(...A[c.id].map((a, n) => {
    const x = el('button', { type: 'button' });
    x.setAttribute('aria-label', `Remover ${a.file.name}`);
    x.addEventListener('click', () => { if (a.url) URL.revokeObjectURL(a.url); Envio.apagar(a.id); A[c.id].splice(n, 1); desenhar(); mudou(); });
    const nome = () => el('span', { textContent: a.file.name });
    let visual = nome();
    if (a.url) {
      visual = el('img', { src: a.url, alt: a.file.name });
      visual.addEventListener('error', () => visual.replaceWith(nome()));
    }
    return el('li', {}, visual, x);
  }));
  const juntar = (novos) => {
    const fora = [];
    [...novos].forEach((file) => {
      const repetido = A[c.id].some((a) => a.file.name === file.name && a.file.size === file.size);
      if (repetido) return;
      if (A[c.id].length >= MAX_POR_CAMPO) fora.push(`${file.name}: limite de ${MAX_POR_CAMPO} arquivos`);
      else if (file.size > MAX_ARQUIVO) fora.push(`${file.name}: passa de 25 MB, envie por link`);
      else if (!(c.imagem ? TIPOS_FOTO : TIPOS_MARCA).test(file.name)) fora.push(`${file.name}: formato não aceito`);
      else {
        const id = `a_${Envio.novoId()}`;
        A[c.id].push({ id, file, url: FOTO.test(file.type) ? URL.createObjectURL(file) : '' });
        Envio.guardar(id, file);
      }
    });
    aviso.textContent = fora.join('. ');
    aviso.hidden = !fora.length;
    desenhar(); mudou();
  };
  input.addEventListener('change', () => { juntar(input.files); input.value = ''; });
  const solta = el('div', { className: 'solta' });
  solta.innerHTML = '<svg aria-hidden="true" width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="#2457FF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21V5M9 12l7-7 7 7M5 21v4a2 2 0 0 0 2 2h18a2 2 0 0 0 2-2v-4"/></svg>';
  solta.append(el('span', {}, c.imagem ? 'Escolher fotos' : 'Escolher arquivos', el('small', { textContent: `Até ${MAX_POR_CAMPO} arquivos de 25 MB` })), input);
  ['dragenter', 'dragover'].forEach((t) => solta.addEventListener(t, (e) => { e.preventDefault(); solta.classList.add('sobre'); }));
  ['dragleave', 'drop'].forEach((t) => solta.addEventListener(t, () => solta.classList.remove('sobre')));
  solta.addEventListener('drop', (e) => { e.preventDefault(); juntar(e.dataTransfer.files); });
  desenhar();
  return el('div', {}, el('div', { className: 'rotulo' }, c.r, opcional(c)), dica(c, input), solta, aviso, lista);
}

/* ---------- Validação ---------- */
function problema(c, dono) {
  const v = dono[c.id];
  const texto = typeof v === 'string' ? v.trim() : v;
  if (c.req && (!texto || !texto.length)) return c.ops ? 'Escolha uma opção.' : 'Preencha este campo.';
  if (!texto) return '';
  if (c.tipo === 'email' && !/^\S+@\S+\.\S+$/.test(texto)) return 'Confira o email.';
  if (c.tipo === 'tel') { const n = texto.replace(/\D/g, '').length; if (n < 10 || n > 13) return 'Confira o número, com DDD.'; }
  if (c.id === 'documento' && ![11, 14].includes(texto.replace(/[^0-9a-z]/gi, '').length)) return 'Confira o CPF ou CNPJ.';
  return '';
}
function erros(etapa) {
  const lista = [];
  etapa.campos.filter((c) => visivel(c, V)).forEach((c) => {
    if (c.t === 'lista') {
      (V[c.id]?.length ? V[c.id] : [{}]).forEach((item, n) => c.campos.filter((s) => visivel(s, item)).forEach((s) => {
        const m = problema(s, item);
        if (m) lista.push({ campo: c.id, n, sub: s.id, m });
      }));
    } else if (c.t !== 'arquivos') {
      const m = problema(c, V);
      if (m) lista.push({ campo: c.id, m });
    }
  });
  return lista;
}
function limparErro(caixa) {
  caixa.classList.remove('erro');
  caixa.querySelector(':scope > .msg')?.remove();
  caixa.querySelectorAll('[aria-invalid]').forEach((i) => i.removeAttribute('aria-invalid'));
}
function mostrarErros(lista) {
  $('campos').querySelectorAll('.erro').forEach(limparErro);
  lista.forEach((e, k) => {
    let caixa = $('campos').querySelector(`[data-campo="${e.campo}"]`);
    if (e.sub) caixa = caixa.querySelectorAll('.item')[e.n].querySelector(`[data-sub="${e.sub}"]`);
    caixa.classList.add('erro');
    caixa.append(el('p', { className: 'msg', textContent: e.m }));
    const alvo = caixa.querySelector('input,textarea,select');
    alvo.setAttribute('aria-invalid', 'true');
    if (!k) { alvo.focus({ preventScroll: true }); caixa.scrollIntoView({ block: 'center' }); }
  });
}

/* ---------- Respostas ---------- */
const registro = (i) => `${i.conselho === 'Outro' ? i.outro || '' : i.conselho || ''}${i.uf ? ` ${i.uf}` : ''} ${i.numero || ''}${i.conselho === 'CRM' && i.rqe ? `, RQE ${i.rqe}` : ''}`.trim();
function valor(c) {
  if (c.t === 'arquivos') { const n = (A[c.id] || []).length; return n ? `${n} ${n === 1 ? 'arquivo' : 'arquivos'}` : ''; }
  if (c.id === 'registros') return (V[c.id] || []).map(registro).filter(Boolean).join('\n');
  if (c.t === 'lista') return (V[c.id] || []).filter((i) => i.nome).map((i) => (i.descricao ? `${i.nome}: ${i.descricao}` : i.nome)).join('\n');
  const v = V[c.id];
  return Array.isArray(v) ? v.join(', ') : (v || '').trim();
}
/* Sem o envio final, dados privados ficam de fora */
const respostas = (final = true) => ETAPAS.map((e) => ({
  id: e.id, etapa: e.nome,
  itens: e.campos.filter((c) => visivel(c, V) && (final || !c.privado)).map((c) => ({ id: c.id, pergunta: c.r, resposta: valor(c), privado: c.privado })).filter((i) => i.resposta),
})).filter((e) => e.itens.length);
const emTexto = () => respostas().map((e) => `*${e.etapa}*\n${e.itens.map((i) => `${i.pergunta}: ${i.resposta}`).join('\n')}`).join('\n\n');

/* ---------- Prévia ---------- */
function previa() {
  const osso = (l) => { const o = el('span', { className: 'osso' }); o.style.width = l; return o; };
  const nome = V.nome_site || V.nome || V.negocio;
  const cap = el('div');
  cap.append(nome ? el('b', { textContent: nome }) : osso('80%'));
  cap.append(V.profissao ? el('p', { textContent: V.profissao }) : el('p', {}, osso('55%')));
  const reg = V.tem_registro === 'Sim' ? (V.registros || []).map(registro).filter(Boolean) : [];
  if (reg.length) cap.append(el('p', { textContent: reg.join(' | ') }));
  const f = [...(A.fotos_pro || []), ...(A.fotos_local || [])].find((a) => a.url);
  const foto = f ? el('img', { className: 'foto', src: f.url, alt: '' }) : el('div', { className: 'foto' });
  const serv = (V.servicos || []).map((s) => s.nome).filter(Boolean).slice(0, 4);
  const corpo = el('div', { className: 'corpo' }, el('ul', {}, ...(serv.length ? serv.map((s) => el('li', { textContent: s })) : ['70%', '52%', '62%'].map((l) => el('li', {}, osso(l))))));
  if (V.percepcao?.length) corpo.append(el('p', { textContent: V.percepcao.join(', ') }));
  const nav = el('div', { className: 'barra-nav' }, el('i'), el('i'), el('i'));
  $('previa').replaceChildren(
    el('div', { className: 'janela' }, nav, el('div', { className: 'capa' }, cap, foto), corpo),
    el('p', { className: 'legenda', textContent: 'Prévia das informações. O design do seu site será feito sob medida.' }),
  );
}

/* ---------- Telas ---------- */
const TELAS = ['inicio', 'etapa', 'envio', 'fim'];
const tela = (qual) => TELAS.forEach((t) => { $(`tela-${t}`).hidden = t !== qual; });

function revisao() {
  const caixa = el('div', { className: 'resumo' });
  ETAPAS.forEach((e, n) => {
    const r = respostas().find((x) => x.id === e.id);
    const b = el('button', { type: 'button', className: 'tirar', textContent: 'Editar' });
    b.setAttribute('aria-label', `Editar ${e.nome}`);
    b.addEventListener('click', () => ir(n));
    const dl = el('dl');
    (r?.itens || []).forEach((i) => dl.append(el('dt', { textContent: i.pergunta }), el('dd', { textContent: i.resposta })));
    if (!r) dl.append(el('dd', { textContent: 'Nada preenchido' }));
    /* Dados privados não ficam no rascunho: avisa se sumiram */
    e.campos.filter((c) => c.privado && visivel(c, V) && !valor(c)).forEach((c) => dl.append(el('dt', { textContent: c.r }), el('dd', { textContent: 'Falta preencher. Por segurança, este dado não fica salvo.' })));
    caixa.append(el('section', {}, el('header', {}, el('h2', { textContent: e.nome }), b), dl));
  });
  const aceite = el('input', { type: 'checkbox', id: 'aceite' });
  const termo = el('div', { className: 'campo' }, el('label', { className: 'aceite' }, aceite,
    el('span', { textContent: 'Confirmo que as informações estão corretas e autorizo a 21pages a usar estes dados e arquivos para criar e publicar o meu site.' })));
  termo.dataset.campo = 'aceite';
  aceite.addEventListener('change', () => limparErro(termo));
  $('campos').replaceChildren(caixa, termo);
}

function mostrar(n) {
  atual = n;
  document.body.classList.toggle('revisao', n === REVISAO);
  $('progresso').hidden = n < 0;
  $('passo').textContent = n < 0 ? '' : n === REVISAO ? 'Revisão' : `${n + 1} de ${REVISAO}`;
  [...$('progresso').children].forEach((i, k) => i.classList.toggle('feito', k <= n));
  $('falha').hidden = true; $('falha-zap').hidden = true;
  $('levar').hidden = !Envio.ligado || !V.nome?.trim();
  if (n < 0) {
    tela('inicio');
    const tem = Object.values(V).some((v) => typeof v === 'string' && v);
    $('comecar').textContent = tem ? 'Continuar preenchendo' : 'Começar';
    $('zerar').hidden = !tem;
    scrollTo(0, 0);
    return;
  }
  tela('etapa');
  if (n === REVISAO) {
    $('titulo').innerHTML = 'Está tudo <em>certo?</em>';
    $('intro').textContent = 'Confira antes de enviar.';
    $('avancar').textContent = 'Enviar briefing';
    revisao();
  } else {
    const e = ETAPAS[n];
    $('titulo').innerHTML = e.titulo;
    $('intro').textContent = e.intro;
    $('avancar').textContent = n === REVISAO - 1 ? 'Revisar' : 'Continuar';
    const caixas = e.campos.map((c) => campo(c, () => mudou(c)));
    const ver = () => e.campos.forEach((c, k) => { caixas[k].hidden = !visivel(c, V); });
    const mudou = () => { ver(); salvar(); previa(); };
    ver();
    $('campos').replaceChildren(...caixas);
  }
  previa();
  scrollTo(0, 0);
  $('titulo').focus({ preventScroll: true });
}

/* Cada etapa tem um endereço: o botão voltar do celular funciona */
const rotas = [...ETAPAS.map((e) => e.id), 'revisao'];
const ir = (n) => { const h = n < 0 ? 'inicio' : rotas[n]; if (location.hash.slice(1) === h) mostrar(n); else location.hash = h; };
addEventListener('hashchange', () => { if (!ocupado && !concluido) mostrar(rotas.indexOf(location.hash.slice(1))); });

/* ---------- Envio ---------- */
/* Fotos muito grandes são reduzidas para 3000px, o bastante para o site */
async function preparar(file, foto) {
  if (!foto || file.size < 4e6 || !/^image\/(jpeg|webp|png)$/.test(file.type)) return file;
  try {
    const img = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const k = Math.min(1, 3000 / Math.max(img.width, img.height));
    const t = el('canvas', { width: Math.round(img.width * k), height: Math.round(img.height * k) });
    const ctx = t.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, t.width, t.height);
    ctx.drawImage(img, 0, 0, t.width, t.height);
    img.close();
    const b = await new Promise((r) => t.toBlob(r, 'image/jpeg', 0.9));
    return b && b.size < file.size ? new File([b], file.name.replace(/\.\w+$/, '.jpg'), { type: 'image/jpeg' }) : file;
  } catch { return file; }
}
const base64 = (f) => new Promise((ok, ruim) => {
  const l = new FileReader();
  l.onload = () => ok(l.result.split(',')[1] || '');
  l.onerror = () => ruim(l.error);
  l.readAsDataURL(f);
});
const camposArquivo = () => ETAPAS.flatMap((e) => e.campos).filter((c) => c.t === 'arquivos' && visivel(c, V));

async function enviar() {
  const total = camposArquivo().reduce((n, c) => n + (A[c.id] || []).length, 0);
  if (!Envio.ligado) { terminar(false, total); return; }
  ocupado = true;
  tela('envio');
  $('progresso').hidden = true;
  $('envio-texto').textContent = 'Enviando suas respostas';
  $('envio-barra').style.width = '8%';
  try {
    await envio.finalizar((n, de) => { $('envio-texto').textContent = `Enviando arquivo ${n} de ${de}`; $('envio-barra').style.width = `${Math.round((n / (de + 1)) * 100)}%`; });
    ocupado = false;
    terminar(true, total);
  } catch (e) {
    ocupado = false;
    mostrar(REVISAO);
    $('aceite').checked = true;
    $('falha').textContent = 'O envio parou. Confira sua internet e toque em Enviar briefing. Continuamos de onde parou.';
    $('falha').hidden = false; $('falha-zap').hidden = false;
    $('falha').scrollIntoView({ block: 'center' });
  }
}

function terminar(recebido, qtd) {
  concluido = true;
  const nome = V.nome_site || V.nome;
  const curta = `Olá! Preenchi o briefing do meu site. Meu nome é ${nome}.`;
  const completa = `${curta}\n\n${emTexto()}`;
  const cabe = encodeURIComponent(completa).length < 6000;
  if (recebido) {
    $('fim-titulo').innerHTML = 'Briefing <em>recebido.</em>';
    $('fim-texto').textContent = 'Agora é com a gente. Avise no WhatsApp para seguirmos.';
  } else {
    $('fim-titulo').innerHTML = 'Falta só <em>enviar.</em>';
    $('fim-texto').textContent = (cabe ? 'Abra o WhatsApp e envie a mensagem pronta.' : 'Copie as respostas e cole na conversa do WhatsApp.')
      + (qtd ? ` Depois, mande ${qtd === 1 ? 'o arquivo' : `os ${qtd} arquivos`} na mesma conversa, como documento.` : '');
  }
  $('zap').textContent = recebido ? 'Avisar no WhatsApp' : 'Abrir o WhatsApp';
  $('zap').href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(!recebido && cabe ? completa : curta)}`;
  $('copiar').hidden = recebido;
  $('progresso').hidden = true;
  $('passo').textContent = '';
  document.body.classList.remove('revisao');
  tela('fim');
  scrollTo(0, 0);
  $('fim-titulo').focus({ preventScroll: true });
  if (recebido) {
    Object.values(A).flat().forEach((a) => Envio.apagar(a.id));
    try { localStorage.removeItem(CHAVE); } catch { /* sem armazenamento */ }
  }
}

$('copiar').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(emTexto()); $('copiar').textContent = 'Respostas copiadas'; }
  catch { $('copiar').textContent = 'Não foi possível copiar'; }
});
$('form').addEventListener('input', (e) => { const c = e.target.closest('.erro'); if (c) limparErro(c); });
$('form').addEventListener('submit', (e) => {
  e.preventDefault();
  if (ocupado) return;
  if (atual < REVISAO) {
    const lista = erros(ETAPAS[atual]);
    if (lista.length) mostrarErros(lista); else { ir(atual + 1); envio.salvar(); }
    return;
  }
  const falta = ETAPAS.findIndex((x) => erros(x).length);
  if (falta >= 0) { mostrar(falta); history.replaceState(null, '', `#${rotas[falta]}`); mostrarErros(erros(ETAPAS[falta])); return; }
  if (!$('aceite').checked) { mostrarErros([{ campo: 'aceite', m: 'Marque para enviar.' }]); return; }
  enviar();
});
$('voltar').addEventListener('click', () => ir(atual - 1));
$('comecar').addEventListener('click', () => { const n = ETAPAS.findIndex((x) => erros(x).length); ir(n < 0 ? REVISAO : n); });
let certeza = false;
$('zerar').addEventListener('click', () => {
  if (!certeza) { certeza = true; $('zerar').textContent = 'Toque de novo para apagar tudo'; return; }
  certeza = false; V = {}; Object.values(A).flat().forEach((a) => Envio.apagar(a.id)); Object.keys(A).forEach((k) => delete A[k]); envio.recomecar();
  $('zerar').textContent = 'Apagar e começar do zero';
  salvar(); mostrar(-1);
});
addEventListener('beforeunload', (e) => { if (ocupado) e.preventDefault(); });
$('falha-zap').addEventListener('click', () => terminar(false, camposArquivo().reduce((n, c) => n + (A[c.id] || []).length, 0)));
$('levar').addEventListener('click', async () => {
  envio.salvar(); /* sem esperar: o navegador só deixa copiar logo após o toque */
  try { await navigator.clipboard.writeText(envio.link()); $('levar').textContent = 'Link copiado'; }
  catch { prompt('Copie o link', envio.link()); }
  setTimeout(() => { $('levar').textContent = 'Copiar link para continuar depois'; }, 3000);
});

$('progresso').append(...ETAPAS.map(() => el('i')));
(async () => {
  let recado = '';
  try {
    const r = await envio.retomar();
    if (r?.concluido) recado = 'Este briefing já foi enviado. Obrigado!';
    else if (r?.estado) {
      V = JSON.parse(r.estado);
      (V.arquivos || []).forEach((a) => { a.enviado = r.recebidos.includes(a.id); });
    }
  } catch { recado = 'Não foi possível abrir suas respostas salvas. Confira a internet e abra o link de novo.'; }
  await trazerArquivos();
  mostrar(rotas.indexOf(location.hash.slice(1)));
  if (recado) $('comecar').insertAdjacentElement('beforebegin', el('p', { className: 'recado', textContent: recado }));
})();
}
