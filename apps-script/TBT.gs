/**
 * BACKEND DO SORTEIO TBT — Google Planilhas + Apps Script
 * Use uma planilha NOVA, só do TBT (não a do Sorteio Black).
 *
 * Abas (criadas pela função "configurar"):
 *  - "Pré-cadastro": VOCÊ cola a lista de concluintes a partir da linha 2:
 *        Nome | Curso | Tipo (Graduação ou Pós-Graduação) | Conclusão (data ou mês/ano) | Polo
 *        A arte mostra a conclusão como mês/ano (ex.: "Concluído em 05/2026").
 *  - "Inscrições": preenchida pelo site (quem gerou a arte)
 *  - "Não encontrados": tentativas em que o nome/curso não bateu com o pré-cadastro
 *
 * Como publicar (igual ao Sorteio Black):
 *  1. Na planilha: Extensões > Apps Script. Apague o conteúdo e cole este arquivo.
 *  2. Troque a CHAVE_ADMIN (senha do painel). Confira o ENCERRAMENTO.
 *  3. Salve, escolha a função "configurar" e clique em Executar (autorize).
 *  4. Implantar > Nova implantação > App da Web | Executar como: Eu | Quem pode acessar: Qualquer pessoa.
 *  5. Copie a URL (/exec) e cole em tbt/config.js -> urlBackend.
 * Alterou o código? Implantar > Gerenciar implantações > lápis > Versão: Nova versão > Implantar.
 */

var CONFIG = {
  CHAVE_ADMIN: 'TROQUE-ESTA-CHAVE',
  ENCERRAMENTO: '2026-12-11T23:59:00-03:00',
};

var CHAVE_PADRAO = 'TROQUE-' + 'ESTA-CHAVE'; // escrito em partes de propósito: "substituir tudo" não altera esta linha
var ABA_PRE = 'Pré-cadastro';
var ABA_INSC = 'Inscrições';
var ABA_NAO = 'Não encontrados';
var CAB_PRE = ['Nome', 'Curso', 'Tipo', 'Conclusão', 'Polo'];
var CAB_INSC = ['Nº inscrição', 'Data/hora', 'Nome', 'Curso', 'Tipo', 'Conclusão', 'Polo', 'Instagram', 'Nome digitado'];
var CAB_NAO = ['Data/hora', 'Nome digitado', 'Curso escolhido'];
var I = { NUMERO: 0, DATA: 1, NOME: 2, CURSO: 3, TIPO: 4, CONCLUSAO: 5, POLO: 6, INSTAGRAM: 7, DIGITADO: 8 };
var PARTICULAS = ['de', 'da', 'do', 'das', 'dos', 'e', 'd'];
var MSG_NAO_ENCONTRADO =
  'Não encontramos seu nome no pré-cadastro de concluintes deste curso. Confira se escreveu seu nome completo como no diploma e se escolheu o curso certo. Se estiver tudo certo, fale com o polo.';

// ------------------------------------------------------------------
// Entradas HTTP
// ------------------------------------------------------------------
function doPost(e) {
  try {
    var d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (d.acao === 'verificar') return responder(verificar(d));
    if (d.acao === 'inscrever') return responder(inscrever(d));
    return responder({ ok: false, erro: 'Ação inválida.' });
  } catch (err) {
    console.error(err);
    return responder({ ok: false, erro: 'Erro no servidor. Tente novamente em instantes.' });
  }
}

function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.acao === 'cursos') {
    var cursos = listarCursos();
    var resposta = { ok: true, cursos: cursos };
    if (!cursos.length) {
      // ajuda a achar o problema: mostra a planilha ligada a este script e as abas que ela tem
      var planilha = SpreadsheetApp.getActiveSpreadsheet();
      resposta.aviso = 'Nenhum concluinte encontrado. Cole a lista na aba "' + ABA_PRE + '" desta planilha (cabeçalho na linha 1).';
      resposta.planilha = planilha.getName();
      resposta.abas = planilha.getSheets().map(function (a) { return a.getName() + ' (' + a.getLastRow() + ' linhas)'; });
    }
    return responder(resposta);
  }
  if (p.acao === 'listar') {
    if (CONFIG.CHAVE_ADMIN === CHAVE_PADRAO) {
      return responder({ ok: false, erro: 'Defina a CHAVE_ADMIN no código do Apps Script antes de usar o painel.' });
    }
    if (!p.chave || p.chave !== CONFIG.CHAVE_ADMIN) return responder({ ok: false, erro: 'Chave de administrador incorreta.' });
    return responder({ ok: true, participantes: listar() });
  }
  return responder({ ok: true, status: 'online' });
}

function responder(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// ------------------------------------------------------------------
// Verificação e participação
// ------------------------------------------------------------------
function encerrado() {
  return CONFIG.ENCERRAMENTO && new Date() > new Date(CONFIG.ENCERRAMENTO);
}

function verificar(d) {
  if (encerrado()) return { ok: false, erro: 'As participações foram encerradas.' };
  var nome = limpar(d.nome, 120);
  var curso = limpar(d.curso, 120);
  if (tokens(nome).length < 2) return { ok: false, erro: 'Informe o nome completo.' };
  if (!curso) return { ok: false, erro: 'Escolha o curso que você concluiu.' };
  var p = buscar(nome, curso);
  if (!p) {
    registrarNaoEncontrado(nome, curso);
    return { ok: false, codigo: 'nao_encontrado', erro: MSG_NAO_ENCONTRADO };
  }
  return { ok: true, nome: p.nome, curso: p.curso, tipo: p.tipo, conclusao: p.conclusao };
}

function inscrever(d) {
  if (encerrado()) return { ok: false, erro: 'As participações foram encerradas.' };
  var nome = limpar(d.nome, 120);
  var curso = limpar(d.curso, 120);
  var instagram = String(d.instagram || '').replace(/^@+/, '').trim().toLowerCase();
  if (!/^[a-z0-9._]{1,30}$/.test(instagram)) return { ok: false, erro: 'Instagram inválido.' };
  var p = buscar(nome, curso); // confere de novo (não confia no navegador)
  if (!p) return { ok: false, codigo: 'nao_encontrado', erro: MSG_NAO_ENCONTRADO };

  var trava = LockService.getScriptLock();
  trava.waitLock(25000);
  try {
    var aba = obterAba(ABA_INSC, CAB_INSC);
    var ultima = aba.getLastRow();
    var chave = tokens(p.nome).join(' ');
    var maior = 0;
    if (ultima > 1) {
      var linhas = aba.getRange(2, 1, ultima - 1, CAB_INSC.length).getValues();
      for (var i = 0; i < linhas.length; i++) {
        // uma participação por concluinte (mesmo que tenha mais de um curso)
        if (tokens(String(linhas[i][I.NOME]).replace(/^'/, '')).join(' ') === chave) {
          return { ok: true, numero: Number(linhas[i][I.NUMERO]) || null, jaInscrito: true };
        }
        var n = Number(linhas[i][I.NUMERO]) || 0;
        if (n > maior) maior = n;
      }
    }
    var numero = maior + 1;
    aba.appendRow([numero, new Date(), seguro(p.nome), seguro(p.curso), p.tipo, p.conclusao, seguro(p.polo), instagram, seguro(nome)]);
    SpreadsheetApp.flush();
    return { ok: true, numero: numero, jaInscrito: false };
  } finally {
    trava.releaseLock();
  }
}

// ------------------------------------------------------------------
// Pré-cadastro
// ------------------------------------------------------------------
// Aba com a lista: "Pré-cadastro" ou, se ela estiver vazia, outra aba cujo cabeçalho tenha "Curso"
// (ex.: a lista importada como aba nova, "pre-cadastro-tbt")
function abaDaLista() {
  var aba = obterAba(ABA_PRE, CAB_PRE);
  if (aba.getLastRow() >= 2) return aba;
  var abas = SpreadsheetApp.getActiveSpreadsheet().getSheets();
  for (var i = 0; i < abas.length; i++) {
    var a = abas[i], nome = a.getName();
    if (nome === ABA_PRE || nome === ABA_INSC || nome === ABA_NAO || a.getLastRow() < 2) continue;
    var cab = a.getRange(1, 1, 1, Math.max(a.getLastColumn(), 1)).getValues()[0].map(function (c) { return norm(c); });
    if (cab.some(function (c) { return c.indexOf('curso') === 0; })) return a;
  }
  return aba;
}

function lerPreCadastro() {
  var aba = abaDaLista();
  var ultima = aba.getLastRow();
  if (ultima < 2) return [];
  var ncol = Math.max(aba.getLastColumn(), CAB_PRE.length);
  var valores = aba.getRange(1, 1, ultima, ncol).getValues();
  var cab = valores[0].map(function (c) { return norm(c); });
  function coluna(prefixos, padrao) {
    for (var i = 0; i < cab.length; i++) {
      for (var j = 0; j < prefixos.length; j++) if (cab[i].indexOf(prefixos[j]) === 0) return i;
    }
    return padrao;
  }
  var cN = coluna(['nome'], 0), cC = coluna(['curso'], 1), cT = coluna(['tipo', 'nivel', 'modalidade'], 2);
  var cD = coluna(['conclus', 'data', 'ano'], 3), cP = coluna(['polo'], 4);
  var lista = [];
  for (var k = 1; k < valores.length; k++) {
    var l = valores[k];
    var nome = limpar(l[cN], 120), curso = limpar(l[cC], 120);
    if (!nome || !curso) continue;
    lista.push({ nome: nome, curso: curso, tipo: tipoPadrao(l[cT], curso), conclusao: conclusaoMesAno(l[cD]), polo: limpar(l[cP] || '', 80) });
  }
  return lista;
}

function buscar(nome, curso) {
  var lista = lerPreCadastro();
  var achados = lista.filter(function (p) { return cursoIgual(p.curso, curso) && nomesBatem(nome, p.nome); });
  if (!achados.length) return null;
  var exato = achados.filter(function (p) { return tokens(p.nome).join(' ') === tokens(nome).join(' '); });
  return exato[0] || achados[0];
}

function listarCursos() {
  var vistos = {}, cursos = [];
  lerPreCadastro().forEach(function (p) {
    var k = norm(p.curso) + '|' + p.tipo;
    if (!vistos[k]) { vistos[k] = true; cursos.push({ curso: p.curso, tipo: p.tipo }); }
  });
  cursos.sort(function (a, b) { return norm(a.curso) < norm(b.curso) ? -1 : norm(a.curso) > norm(b.curso) ? 1 : 0; });
  return cursos;
}

function listar() {
  var aba = obterAba(ABA_INSC, CAB_INSC);
  var ultima = aba.getLastRow();
  if (ultima < 2) return [];
  var tz = Session.getScriptTimeZone();
  return aba.getRange(2, 1, ultima - 1, CAB_INSC.length).getValues()
    .filter(function (l) { return l[I.NOME]; })
    .map(function (l) {
      return {
        numero: Number(l[I.NUMERO]) || 0,
        data: l[I.DATA] instanceof Date ? Utilities.formatDate(l[I.DATA], tz, 'dd/MM/yyyy HH:mm') : String(l[I.DATA]),
        nome: String(l[I.NOME]).replace(/^'/, ''),
        curso: String(l[I.CURSO]).replace(/^'/, ''),
        tipo: String(l[I.TIPO]),
        conclusao: String(l[I.CONCLUSAO]),
        polo: String(l[I.POLO]).replace(/^'/, ''),
        instagram: String(l[I.INSTAGRAM]),
      };
    });
}

function registrarNaoEncontrado(nome, curso) {
  try {
    obterAba(ABA_NAO, CAB_NAO).appendRow([new Date(), seguro(nome), seguro(curso)]);
  } catch (e) {
    console.error(e);
  }
}

// ------------------------------------------------------------------
// Comparação de nomes e cursos
// ------------------------------------------------------------------
function norm(s) {
  var t = String(s == null ? '' : s).trim().toLowerCase();
  if (t.normalize) t = t.normalize('NFD').replace(/[̀-ͯ]/g, '');
  return t.replace(/\s+/g, ' ');
}

function tokens(nome) {
  return norm(nome).replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(function (t) { return t && PARTICULAS.indexOf(t) === -1; });
}

function subsequencia(a, b) {
  var j = 0;
  for (var i = 0; i < b.length && j < a.length; i++) if (b[i] === a[j]) j++;
  return j === a.length;
}

// Mesmo primeiro e último nome, e os nomes de um aparecem no outro na mesma ordem
// (aceita quem omite ou acrescenta nomes do meio; ignora acentos, maiúsculas e "de/da/dos")
function nomesBatem(digitado, cadastrado) {
  var a = tokens(digitado), b = tokens(cadastrado);
  if (a.length < 2 || b.length < 2) return false;
  if (a.join(' ') === b.join(' ')) return true;
  if (a[0] !== b[0] || a[a.length - 1] !== b[b.length - 1]) return false;
  return subsequencia(a, b) || subsequencia(b, a);
}

function cursoIgual(x, y) {
  return norm(x).replace(/[^a-z0-9]/g, '') === norm(y).replace(/[^a-z0-9]/g, '');
}

function tipoPadrao(tipo, curso) {
  var t = norm(tipo);
  if (/pos|especializa|mba|lato/.test(t)) return 'Pós-Graduação';
  if (!t && /^(mba|especializa|pos)/.test(norm(curso))) return 'Pós-Graduação';
  return 'Graduação';
}

// Conclusão como "MM/AAAA" (mês e ano). Aceita data da planilha, "dd/mm/aaaa", "mm/aaaa" ou só o ano.
function conclusaoMesAno(v) {
  if (Object.prototype.toString.call(v) === '[object Date]' && !isNaN(v)) {
    return Utilities.formatDate(v, Session.getScriptTimeZone(), 'MM/yyyy');
  }
  var s = String(v == null ? '' : v);
  var m = s.match(/\b(\d{1,2})\/(\d{1,2})\/((?:19|20)\d{2})\b/); // dd/mm/aaaa
  if (m) return ('0' + m[2]).slice(-2) + '/' + m[3];
  m = s.match(/\b(\d{1,2})[\/\-]((?:19|20)\d{2})\b/); // mm/aaaa
  if (m) return ('0' + m[1]).slice(-2) + '/' + m[2];
  m = s.match(/(19|20)\d{2}/); // só o ano
  return m ? m[0] : '';
}

// ------------------------------------------------------------------
// Utilidades
// ------------------------------------------------------------------
function obterAba(nome, cabecalho) {
  var planilha = SpreadsheetApp.getActiveSpreadsheet();
  var aba = planilha.getSheetByName(nome);
  if (!aba) {
    aba = planilha.insertSheet(nome);
    aba.getRange(1, 1, 1, cabecalho.length).setValues([cabecalho]).setFontWeight('bold');
    aba.setFrozenRows(1);
    if (nome === ABA_INSC) {
      aba.getRange('B:B').setNumberFormat('dd/mm/yyyy hh:mm');
      aba.getRange('H:H').setNumberFormat('@');
    }
    if (nome === ABA_NAO) aba.getRange('A:A').setNumberFormat('dd/mm/yyyy hh:mm');
  }
  return aba;
}

function limpar(v, max) {
  return String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, max);
}

// Evita que um texto seja interpretado como fórmula na planilha
function seguro(v) {
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

// Execute uma vez pelo editor (botão "Executar"): cria as abas e autoriza o script.
function configurar() {
  obterAba(ABA_PRE, CAB_PRE);
  obterAba(ABA_INSC, CAB_INSC);
  obterAba(ABA_NAO, CAB_NAO);
  Logger.log('Abas prontas. Cole a lista de concluintes na aba "' + ABA_PRE + '" a partir da linha 2.');
}
