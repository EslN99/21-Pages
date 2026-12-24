/**
 * Receptor dos formulários da 21pages.
 * Respostas vão para a planilha, uma linha por cliente e uma aba por formulário.
 * Arquivos vão para a pasta do cliente. Cada etapa é salva durante o preenchimento.
 */
const RAIZ_ID = '1Q5c6O4Gnzitwok2iLU-hag6HF9AzvCDu';
const EMAIL = '21pages.web@gmail.com';
const SITE = 'https://21-pages.vercel.app/';
const FUSO = 'America/Sao_Paulo';
const MAX_NOVOS_POR_DIA = 60;
const MAX_ARQUIVOS = 80;
const MAX_BYTES = 26 * 1024 * 1024;
const FORMS = {
  identidade: { aba: 'Identidade visual', pagina: 'identidade', pastas: { referencia: 'Referências', logo: 'Logo atual' } },
  site: { aba: 'Site e landing page', pagina: 'briefing', pastas: { fotos_pro: 'Fotos do profissional', fotos_local: 'Fotos do estabelecimento', marca_arquivos: 'Logo e manual da marca' } },
};
const FIXAS = ['Atualizado', 'Status', 'Etapa', 'Cliente', 'Contato', 'Pasta', 'Link para continuar', 'Início', 'ID'];
const EXTENSOES = /\.(pdf|svg|png|jpe?g|webp|heic|heif|ai|eps|zip|ttf|otf)$/i;

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (!Object.prototype.hasOwnProperty.call(FORMS, d.form)) throw new Error('form');
    if (!/^[0-9a-f]{32}$/.test(d.id || '')) throw new Error('id');
    if (d.acao === 'salvar') return json(comTrava(function () { return salvar(d); }));
    if (d.acao === 'arquivo') return json(arquivo(d));
    if (d.acao === 'retomar') return json(retomar(d));
    throw new Error('acao');
  } catch (err) {
    console.error(err);
    const erro = String(err.message || err);
    return json({ ok: false, erro: erro, tente: !/^(form|id|acao|respostas|limite|formato|campo|tamanho|muitos)$/.test(erro) });
  }
}

function doGet() {
  return ContentService.createTextOutput('Formulários 21pages ativos');
}

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function comTrava(f) {
  const trava = LockService.getScriptLock();
  trava.waitLock(30000);
  try { return f(); } finally { trava.releaseLock(); }
}

function limpo(s, max) {
  return String(s || '').replace(/[\\/:*?"<>|\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}

function agora() {
  return Utilities.formatDate(new Date(), FUSO, 'dd/MM/yyyy HH:mm');
}

/* Registro do envio: pasta, versão e se já terminou */
function lerEnvio(d) {
  const t = PropertiesService.getScriptProperties().getProperty('e_' + d.form + '_' + d.id);
  return t ? JSON.parse(t) : null;
}
function gravarEnvio(d, s) {
  PropertiesService.getScriptProperties().setProperty('e_' + d.form + '_' + d.id, JSON.stringify(s));
}

function salvar(d) {
  if (!Array.isArray(d.respostas) || JSON.stringify(d.respostas).length > 200000 || String(d.estado || '').length > 200000) throw new Error('respostas');
  let s = lerEnvio(d);
  if (s && !d.final && (s.fim || s.v > d.v)) return { ok: true };
  const nome = limpo(d.nome, 80) || 'Cliente';
  if (!s) {
    contar();
    s = { p: pastaDoEnvio(d, nome).getId(), i: agora() };
  }
  s.v = Number(d.v) || 0;
  const pasta = DriveApp.getFolderById(s.p);
  trocar(pasta, 'respostas.json', JSON.stringify(d.respostas, null, 2));
  if (d.final) {
    documento(pasta, nome, d.respostas);
    descartar(pasta, d.arquivos || []);
    tirar(pasta, 'rascunho.json');
  } else {
    trocar(pasta, 'rascunho.json', String(d.estado || ''));
  }
  linha(d, s, nome, pasta.getUrl());
  const avisar = d.final && !s.fim;
  if (d.final) s.fim = 1;
  gravarEnvio(d, s);
  // As respostas já estão salvas: falha no email não vira erro para o cliente
  if (avisar) {
    try {
      MailApp.sendEmail(EMAIL, FORMS[d.form].aba + ': ' + nome, nome + ' concluiu o formulário.\n\nPasta: ' + pasta.getUrl() + '\nPlanilha: ' + planilha().getUrl());
    } catch (err) { console.error(err); }
  }
  return { ok: true };
}

function contar() {
  const props = PropertiesService.getScriptProperties();
  const hoje = Utilities.formatDate(new Date(), FUSO, 'yyyyMMdd');
  const p = (props.getProperty('contador') || '').split('|');
  const n = p[0] === hoje ? Number(p[1]) : 0;
  if (n >= MAX_NOVOS_POR_DIA) throw new Error('limite');
  props.setProperty('contador', hoje + '|' + (n + 1));
}

/* O mesmo ?cliente= nos dois links leva à mesma pasta */
function pastaDoEnvio(d, nome) {
  const props = PropertiesService.getScriptProperties();
  const chave = limpo(d.cliente, 60).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '_');
  let cliente = null;
  if (chave) {
    const id = props.getProperty('c_' + chave);
    if (id) { try { const f = DriveApp.getFolderById(id); if (!f.isTrashed()) cliente = f; } catch (err) { console.error(err); } }
  }
  if (!cliente) {
    cliente = sub(DriveApp.getFolderById(RAIZ_ID), 'Clientes').createFolder(nome);
    if (chave) props.setProperty('c_' + chave, cliente.getId());
  }
  const base = FORMS[d.form].aba;
  let titulo = base;
  for (let n = 2; cliente.getFoldersByName(titulo).hasNext(); n++) titulo = base + ' ' + n;
  return cliente.createFolder(titulo);
}

function arquivo(d) {
  const s = lerEnvio(d);
  if (!s) throw new Error('id');
  const pastas = FORMS[d.form].pastas;
  if (!Object.prototype.hasOwnProperty.call(pastas, d.campo)) throw new Error('campo');
  const nome = limpo(d.nome, 120);
  if (!EXTENSOES.test(nome)) throw new Error('formato');
  const bytes = Utilities.base64Decode(d.dados);
  if (bytes.length > MAX_BYTES) throw new Error('tamanho');
  const ref = String(d.arquivo || '').slice(0, 80);
  return comTrava(function () {
    const jaTem = recebidos(DriveApp.getFolderById(s.p));
    if (jaTem.some(function (f) { return f.getDescription() === ref; })) return { ok: true };
    if (jaTem.length >= MAX_ARQUIVOS) throw new Error('muitos');
    sub(DriveApp.getFolderById(s.p), pastas[d.campo])
      .createFile(Utilities.newBlob(bytes, d.tipo || 'application/octet-stream', nome)).setDescription(ref);
    return { ok: true };
  });
}

function recebidos(pasta) {
  const lista = [];
  const subs = pasta.getFolders();
  while (subs.hasNext()) { const f = subs.next().getFiles(); while (f.hasNext()) lista.push(f.next()); }
  return lista;
}

/* Arquivos que o cliente removeu antes de concluir vão para a lixeira do Drive */
function descartar(pasta, validos) {
  recebidos(pasta).forEach(function (f) {
    const ref = f.getDescription();
    if (/^a_/.test(ref || '') && validos.indexOf(ref) < 0) f.setTrashed(true);
  });
}

function retomar(d) {
  const s = lerEnvio(d);
  if (!s) throw new Error('id');
  if (s.fim) return { ok: true, concluido: true };
  const pasta = DriveApp.getFolderById(s.p);
  const f = pasta.getFilesByName('rascunho.json');
  const refs = recebidos(pasta).map(function (a) { return a.getDescription(); });
  return { ok: true, recebidos: refs, estado: f.hasNext() ? f.next().getBlob().getDataAsString() : '' };
}

function trocar(pasta, nome, texto) {
  const f = pasta.getFilesByName(nome);
  if (f.hasNext()) f.next().setContent(texto); else pasta.createFile(nome, texto, 'application/json');
}
function tirar(pasta, nome) {
  const f = pasta.getFilesByName(nome);
  while (f.hasNext()) f.next().setTrashed(true);
}
function sub(pasta, nome) {
  const it = pasta.getFoldersByName(nome);
  return it.hasNext() ? it.next() : pasta.createFolder(nome);
}

function documento(pasta, nome, respostas) {
  const titulo = 'Respostas ' + nome;
  tirar(pasta, titulo);
  const doc = DocumentApp.create(titulo);
  const corpo = doc.getBody();
  const H = DocumentApp.ParagraphHeading;
  corpo.appendParagraph(nome).setHeading(H.HEADING1);
  respostas.forEach(function (e) {
    corpo.appendParagraph(String(e.etapa)).setHeading(H.HEADING2);
    e.itens.forEach(function (i) {
      corpo.appendParagraph(String(i.pergunta)).setHeading(H.HEADING4);
      corpo.appendParagraph(String(i.resposta)).setHeading(H.NORMAL);
    });
  });
  doc.saveAndClose();
  DriveApp.getFileById(doc.getId()).moveTo(pasta);
}

/* ---------- Planilha ---------- */
function planilha() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('planilha');
  if (id) return SpreadsheetApp.openById(id);
  const p = SpreadsheetApp.create('Respostas dos formulários');
  DriveApp.getFileById(p.getId()).moveTo(DriveApp.getFolderById(RAIZ_ID));
  p.setSpreadsheetTimeZone(FUSO);
  Object.keys(FORMS).forEach(function (k, n) {
    const a = n ? p.insertSheet(FORMS[k].aba) : p.getSheets()[0].setName(FORMS[k].aba);
    a.getRange(1, 1, 1, FIXAS.length).setValues([FIXAS]);
    a.getRange(1, 1, 1, a.getMaxColumns()).setFontWeight('bold').setBackground('#0F1E57').setFontColor('#FFFFFF');
    a.setFrozenRows(1);
    a.setFrozenColumns(4);
    a.setColumnWidths(1, FIXAS.length, 150);
    a.hideColumns(FIXAS.length);
  });
  props.setProperty('planilha', p.getId());
  return p;
}

/* Texto que começa com sinal de fórmula entra como texto */
function celula(v) {
  const t = String(v == null ? '' : v).slice(0, 45000);
  return /^[=+\-@]/.test(t) ? "'" + t : t;
}

function linha(d, s, nome, pastaUrl) {
  const aba = planilha().getSheetByName(FORMS[d.form].aba);
  const cab = aba.getRange(1, 1, 1, aba.getLastColumn()).getValues()[0].map(String);
  const antes = cab.length;
  const valores = {
    'Atualizado': agora(),
    'Status': d.final ? 'Completo' : 'Em andamento',
    'Etapa': d.final ? '' : limpo(d.etapa, 60),
    'Cliente': nome,
    'Contato': limpo(d.contato, 60),
    'Pasta': pastaUrl,
    'Link para continuar': d.final ? '' : SITE + FORMS[d.form].pagina + '?r=' + d.id + (d.cliente ? '&cliente=' + encodeURIComponent(limpo(d.cliente, 60)) : ''),
    'Início': s.i,
    'ID': d.id,
  };
  d.respostas.forEach(function (e) {
    e.itens.forEach(function (i) {
      const k = limpo(e.etapa, 60) + ' | ' + String(i.pergunta).slice(0, 120);
      valores[k] = i.privado ? 'Ver na pasta' : i.resposta;
      if (cab.indexOf(k) < 0) cab.push(k);
    });
  });
  if (cab.length > antes) {
    if (cab.length > aba.getMaxColumns()) aba.insertColumnsAfter(aba.getMaxColumns(), cab.length - aba.getMaxColumns());
    aba.getRange(1, antes + 1, 1, cab.length - antes).setValues([cab.slice(antes).map(celula)])
      .setFontWeight('bold').setBackground('#0F1E57').setFontColor('#FFFFFF').setWrap(true);
  }
  const ult = aba.getLastRow();
  let n = ult + 1;
  if (ult > 1) {
    const ids = aba.getRange(2, FIXAS.length, ult - 1, 1).getValues();
    for (let k = 0; k < ids.length; k++) if (ids[k][0] === d.id) { n = k + 2; break; }
  }
  if (n > aba.getMaxRows()) aba.insertRowsAfter(aba.getMaxRows(), 50);
  aba.getRange(n, 1, 1, cab.length).setNumberFormat('@').setValues([cab.map(function (k) { return celula(valores[k]); })]).setVerticalAlignment('top');
}

/** Rode uma vez no editor: autoriza o acesso, cria a pasta Clientes e a planilha */
function configurar() {
  MailApp.getRemainingDailyQuota();
  const doc = DocumentApp.create('teste');
  DriveApp.getFileById(doc.getId()).setTrashed(true);
  sub(DriveApp.getFolderById(RAIZ_ID), 'Clientes');
  console.log('Planilha pronta: ' + planilha().getUrl());
}
