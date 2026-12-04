/* Sorteio TBT: confere o concluinte no pré-cadastro -> foto -> arte -> participação. */
(function () {
  'use strict';

  const C = window.CONFIG;
  const A = C.arte;
  const CHAVE_LOCAL = 'sorteiotbt:v1';

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  const estado = {
    dados: null, // o que o concluinte digitou { nome, curso, instagram }
    oficial: null, // o que veio do pré-cadastro { nome, curso, tipo, conclusao }
    foto: null,
    ajuste: { zoom: 1, dx: 0, dy: 0, rot: 0 },
    recursos: {},
    blob: null,
    inscrito: null, // chave de quem já concluiu nesta sessão (para "Arte atualizada!")
  };

  // ---------- armazenamento local (opcional) ----------
  function lerLocal() {
    try {
      return JSON.parse(localStorage.getItem(CHAVE_LOCAL)) || {};
    } catch (e) {
      return {};
    }
  }
  function salvarLocal(obj) {
    try {
      localStorage.setItem(CHAVE_LOCAL, JSON.stringify(Object.assign(lerLocal(), obj)));
    } catch (e) {
      /* sem armazenamento: tudo bem */
    }
  }
  function limparLocal() {
    try {
      localStorage.removeItem(CHAVE_LOCAL);
    } catch (e) {
      /* ok */
    }
  }

  // ---------- formatação ----------
  const PARTICULAS = ['de', 'da', 'do', 'das', 'dos', 'e', 'di', 'du'];
  function formatarNome(nome) {
    const limpo = String(nome || '').replace(/\s+/g, ' ').trim();
    const tudoIgual = limpo === limpo.toUpperCase() || limpo === limpo.toLowerCase();
    if (!tudoIgual) return limpo;
    return limpo
      .toLowerCase()
      .split(' ')
      .map((p, i) => (i > 0 && PARTICULAS.includes(p) ? p : p.charAt(0).toUpperCase() + p.slice(1)))
      .join(' ');
  }
  function normalizarInstagram(v) {
    let s = String(v || '').trim();
    s = s.replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').split(/[/?#]/)[0];
    return s.replace(/^@+/, '').replace(/\s/g, '').toLowerCase();
  }
  function nomeArte(nome) {
    const partes = nome.split(' ').filter(Boolean);
    if (partes.length <= 2) return nome;
    return partes[0] + ' ' + partes[partes.length - 1];
  }
  function textoDetalhe(o) {
    return o.tipo + (o.conclusao ? ' • Concluído em ' + o.conclusao : '');
  }

  // ---------- comunicação com a planilha ----------
  async function chamar(metodo, corpo, params) {
    const controle = new AbortController();
    const tempo = setTimeout(() => controle.abort(), 30000);
    try {
      let url = C.urlBackend;
      if (params) url += '?' + new URLSearchParams(params).toString();
      // Sem cabeçalhos personalizados: o Apps Script aceita como "text/plain" (evita bloqueio de CORS)
      const resp = await fetch(url, metodo === 'POST' ? { method: 'POST', body: JSON.stringify(corpo), signal: controle.signal } : { signal: controle.signal });
      return await resp.json();
    } finally {
      clearTimeout(tempo);
    }
  }

  async function carregarCursos() {
    const sel = $('#curso');
    let lista;
    if (!C.urlBackend) {
      lista = C.cursosDemo || [];
    } else {
      try {
        const r = await chamar('GET', null, { acao: 'cursos', t: Date.now() });
        if (!r.ok) throw new Error(r.erro);
        lista = r.cursos || [];
      } catch (e) {
        sel.innerHTML = '';
        sel.appendChild(new Option('Não foi possível carregar os cursos', ''));
        $('[data-erro="curso"]').textContent = 'Verifique sua internet e recarregue a página.';
        return;
      }
    }
    sel.innerHTML = '';
    sel.appendChild(new Option(lista.length ? 'Selecione o curso que você concluiu' : 'Nenhum curso no pré-cadastro ainda', ''));
    ['Graduação', 'Pós-Graduação'].forEach((tipo) => {
      const itens = lista.filter((c) => c.tipo === tipo);
      if (!itens.length) return;
      const grupo = document.createElement('optgroup');
      grupo.label = tipo;
      itens.forEach((c) => grupo.appendChild(new Option(c.curso, c.curso)));
      sel.appendChild(grupo);
    });
    const salvo = lerLocal().dados;
    if (salvo && salvo.curso && lista.some((c) => c.curso === salvo.curso)) sel.value = salvo.curso;
  }

  async function verificar(dados) {
    if (!C.urlBackend) {
      const c = (C.cursosDemo || []).find((x) => x.curso === dados.curso) || { tipo: 'Graduação' };
      return { ok: true, demo: true, nome: dados.nome, curso: dados.curso, tipo: c.tipo, conclusao: '06/2020' };
    }
    return chamar('POST', { acao: 'verificar', nome: dados.nome, curso: dados.curso });
  }

  async function registrar(dados) {
    if (!C.urlBackend) return { ok: true, demo: true };
    return chamar('POST', { acao: 'inscrever', nome: dados.nome, curso: dados.curso, instagram: dados.instagram });
  }

  // ---------- navegação ----------
  function mostrar(id) {
    $$('.tela').forEach((t) => t.classList.toggle('ativa', t.id === id));
    window.scrollTo(0, 0);
    if (id === 'tela-foto') agendarDesenho();
  }

  // ---------- inicialização ----------
  function iniciarTextos() {
    const c = C.campanha;
    document.title = c.titulo;
    $('#selo').textContent = c.selo;
    $('#titulo-campanha').textContent = c.titulo;
    $('#subtitulo-campanha').textContent = c.subtitulo;
    $('#premio').textContent = c.premio;
    $('#premio-detalhe').textContent = c.premioDetalhe || '';
    $('#info-datas').textContent = c.textoDatas || '';
    $$('.perfil').forEach((el) => (el.textContent = '@' + C.perfilInstagram));
    const lista = $('#lista-regulamento');
    C.regulamento.forEach((r) => {
      const li = document.createElement('li');
      li.textContent = r;
      lista.appendChild(li);
    });
  }

  function encerrado() {
    if (!C.campanha.encerramento) return false;
    const fim = Date.parse(C.campanha.encerramento);
    return !isNaN(fim) && Date.now() > fim;
  }

  function navegadorDeApp() {
    return /Instagram|FBAN|FBAV|FB_IAB|musical_ly|Bytedance|TikTok|Line\//i.test(navigator.userAgent || '');
  }

  function restaurarFormulario() {
    const salvo = lerLocal().dados;
    if (!salvo) return;
    $('#nome').value = salvo.nome || '';
    $('#instagram').value = salvo.instagram || '';
  }

  // ---------- formulário ----------
  function validar() {
    const erros = {};
    const nome = formatarNome($('#nome').value);
    const curso = $('#curso').value;
    const instagram = normalizarInstagram($('#instagram').value);
    if (nome.split(' ').length < 2 || nome.length < 5) erros.nome = 'Digite seu nome completo.';
    if (!curso) erros.curso = 'Escolha o curso que você concluiu.';
    if (!/^[a-z0-9._]{1,30}$/.test(instagram)) erros.instagram = 'Digite um @ válido (só letras, números, ponto e _).';
    if (!$('#aceite').checked) erros.aceite = 'É preciso aceitar o regulamento.';
    $$('[data-erro]').forEach((el) => (el.textContent = erros[el.dataset.erro] || ''));
    const primeiro = Object.keys(erros)[0];
    if (primeiro) {
      const el = $('#' + primeiro);
      if (el) el.focus();
      return null;
    }
    return { nome, curso, instagram };
  }

  function limparErro(el) {
    const alvo = document.querySelector(`[data-erro="${el.id}"]`);
    if (alvo) alvo.textContent = '';
    $('#erro-verificacao').hidden = true;
  }

  async function aoEnviarDados(e) {
    e.preventDefault();
    const dados = validar();
    if (!dados) return;
    const btn = $('#btn-continuar');
    btn.disabled = true;
    btn.textContent = 'Conferindo no pré-cadastro…';
    $('#erro-verificacao').hidden = true;
    let r;
    try {
      r = await verificar(dados);
    } catch (err) {
      r = { ok: false, erro: 'Sem conexão com o servidor. Verifique sua internet e tente novamente.' };
    }
    btn.disabled = false;
    btn.textContent = 'Continuar';
    if (!r || !r.ok) {
      $('#erro-verificacao-msg').textContent = (r && r.erro) || 'Não foi possível conferir seus dados.';
      $('#erro-verificacao').hidden = false;
      return;
    }
    estado.dados = dados;
    estado.oficial = { nome: formatarNome(r.nome), curso: r.curso, tipo: r.tipo, conclusao: r.conclusao || '' };
    salvarLocal({ dados });
    $('#conf-nome').textContent = estado.oficial.nome;
    $('#conf-curso').textContent = estado.oficial.curso + ' — ' + textoDetalhe(estado.oficial);
    mostrar('tela-foto');
  }

  // ---------- foto ----------
  function carregarFoto(arquivo) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(arquivo);
      const img = new Image();
      img.onload = () => {
        const max = 2000;
        const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.naturalWidth * s));
        c.height = Math.max(1, Math.round(img.naturalHeight * s));
        const g = c.getContext('2d');
        g.imageSmoothingQuality = 'high';
        g.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        resolve(c);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('formato'));
      };
      img.src = url;
    });
  }

  const canvas = $('#canvas-arte');
  const ctx = canvas.getContext('2d');
  let desenhoPendente = false;

  function dadosArte() {
    const o = estado.oficial;
    if (!o) return { nome: '', curso: '', detalhe: '' };
    return { nome: nomeArte(o.nome), curso: o.curso, detalhe: textoDetalhe(o) };
  }

  function desenharAgora() {
    Arte.limitarAjuste(A, estado.foto, estado.ajuste);
    Arte.desenhar(ctx, C, estado.recursos, dadosArte(), estado.foto, estado.ajuste);
  }

  function agendarDesenho() {
    if (desenhoPendente) return;
    desenhoPendente = true;
    requestAnimationFrame(() => {
      desenhoPendente = false;
      desenharAgora();
    });
  }

  function definirFoto(foto) {
    estado.foto = foto;
    estado.ajuste = { zoom: 1, dx: 0, dy: 0, rot: 0 };
    $('#zoom').value = 1;
    $('#controles-foto').hidden = !foto;
    $('#btn-escolher').hidden = !!foto;
    $('#btn-gerar').disabled = !foto;
    agendarDesenho();
  }

  async function aoEscolherFoto(e) {
    const arquivo = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!arquivo) return;
    $('#erro-foto').textContent = '';
    try {
      definirFoto(await carregarFoto(arquivo));
    } catch (err) {
      $('#erro-foto').textContent = 'Não consegui abrir essa imagem. Tente uma foto em JPG ou PNG.';
    }
  }

  // Arrastar / pinça / roda do mouse
  const ponteiros = new Map();
  let gesto = null;
  const centroDe = (pts) => {
    const n = pts.length || 1;
    return { x: pts.reduce((s, p) => s + p.x, 0) / n, y: pts.reduce((s, p) => s + p.y, 0) / n };
  };
  const distancia = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  function escalaTela() {
    const r = canvas.getBoundingClientRect();
    return r.width ? canvas.width / r.width : 1;
  }
  function iniciarGesto() {
    const pts = Array.from(ponteiros.values());
    gesto = { ajuste: Object.assign({}, estado.ajuste), centro: centroDe(pts), dist: pts.length >= 2 ? distancia(pts[0], pts[1]) : 0 };
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (!estado.foto) {
      $('#input-foto').click();
      return;
    }
    canvas.setPointerCapture(e.pointerId);
    ponteiros.set(e.pointerId, { x: e.clientX, y: e.clientY });
    iniciarGesto();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!ponteiros.has(e.pointerId) || !gesto) return;
    ponteiros.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const pts = Array.from(ponteiros.values());
    const c = centroDe(pts);
    const k = escalaTela();
    estado.ajuste.dx = gesto.ajuste.dx + (c.x - gesto.centro.x) * k;
    estado.ajuste.dy = gesto.ajuste.dy + (c.y - gesto.centro.y) * k;
    if (pts.length >= 2 && gesto.dist > 0) {
      estado.ajuste.zoom = Math.min(4, Math.max(1, (gesto.ajuste.zoom * distancia(pts[0], pts[1])) / gesto.dist));
      $('#zoom').value = estado.ajuste.zoom;
    }
    agendarDesenho();
  });
  const soltar = (e) => {
    if (!ponteiros.delete(e.pointerId)) return;
    Arte.limitarAjuste(A, estado.foto, estado.ajuste);
    iniciarGesto();
  };
  canvas.addEventListener('pointerup', soltar);
  canvas.addEventListener('pointercancel', soltar);
  canvas.addEventListener(
    'wheel',
    (e) => {
      if (!estado.foto) return;
      e.preventDefault();
      estado.ajuste.zoom = Math.min(4, Math.max(1, estado.ajuste.zoom * (1 - e.deltaY * 0.0015)));
      $('#zoom').value = estado.ajuste.zoom;
      agendarDesenho();
    },
    { passive: false }
  );

  // ---------- participação ----------
  function gerarBlob() {
    return new Promise((resolve) => canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.93));
  }

  async function gerarArte() {
    desenharAgora();
    estado.blob = await gerarBlob();
    $('#img-final').src = canvas.toDataURL('image/jpeg', 0.93);
    mostrar('tela-final');
    await enviarInscricao();
  }

  async function enviarInscricao() {
    $('#final-carregando').hidden = false;
    $('#final-erro').hidden = true;
    $('#final-ok').hidden = true;

    let r;
    try {
      r = await registrar(estado.dados);
    } catch (err) {
      r = { ok: false, erro: 'Sem conexão com o servidor. Verifique sua internet e tente novamente.' };
    }
    $('#final-carregando').hidden = true;

    if (!r || !r.ok) {
      $('#final-erro-msg').textContent = (r && r.erro) || 'Não foi possível registrar sua participação.';
      $('#final-erro').hidden = false;
      return;
    }

    // Participação confirmada: o aparelho esquece os dados (o próximo concluinte começa em branco)
    limparLocal();
    const chave = estado.oficial.nome + '|' + estado.oficial.curso;
    const reedicao = r.jaInscrito && estado.inscrito === chave;
    estado.inscrito = chave;

    const primeiro = estado.oficial.nome.split(' ')[0];
    if (reedicao) {
      $('#final-titulo').textContent = 'Arte atualizada!';
      $('#final-msg').textContent = 'Sua participação continua registrada.';
    } else if (r.jaInscrito) {
      $('#final-titulo').textContent = `Oi de novo, ${primeiro}!`;
      $('#final-msg').textContent = 'Você já estava participando. Aqui está a sua arte.';
    } else {
      $('#final-titulo').textContent = `Pronto, ${primeiro}!`;
      $('#final-msg').textContent = 'Sua participação foi registrada. Agora é só postar!';
    }
    $('#numero-sorte').hidden = !r.numero;
    $('#numero').textContent = r.numero ? String(r.numero).padStart(4, '0') : '';
    $('#aviso-demo').hidden = !r.demo;

    const arquivo = arquivoArte();
    const podeCompartilhar = !!(arquivo && navigator.canShare && navigator.canShare({ files: [arquivo] }));
    $('#btn-compartilhar').hidden = !podeCompartilhar;
    $('#btn-baixar').classList.toggle('btn-primario', !podeCompartilhar);
    $('#btn-baixar').classList.toggle('btn-secundario', podeCompartilhar);
    $('#final-ok').hidden = false;
  }

  const NOME_ARQUIVO = 'arte-tbt-unifatecie.jpg';
  function arquivoArte() {
    if (!estado.blob) return null;
    try {
      return new File([estado.blob], NOME_ARQUIVO, { type: 'image/jpeg' });
    } catch (e) {
      return null;
    }
  }
  async function compartilhar() {
    const arquivo = arquivoArte();
    if (!arquivo) return baixar();
    try {
      await navigator.share({ files: [arquivo] });
    } catch (e) {
      if (e && e.name !== 'AbortError') baixar();
    }
  }
  function baixar() {
    if (!estado.blob) return;
    const url = URL.createObjectURL(estado.blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = NOME_ARQUIVO;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(url);
      a.remove();
    }, 2000);
  }
  async function copiarPerfil() {
    const texto = '@' + C.perfilInstagram;
    const btn = $('#btn-copiar');
    try {
      await navigator.clipboard.writeText(texto);
      btn.textContent = 'Copiado!';
    } catch (e) {
      btn.textContent = texto;
    }
    setTimeout(() => (btn.textContent = 'Copiar @'), 2000);
  }

  // Limpa tudo para outra pessoa participar no mesmo aparelho
  function novaInscricao() {
    $('#form-dados').reset();
    $('#curso').value = '';
    $$('[data-erro]').forEach((el) => (el.textContent = ''));
    $('#erro-verificacao').hidden = true;
    estado.dados = null;
    estado.oficial = null;
    estado.inscrito = null;
    estado.blob = null;
    $('#img-final').removeAttribute('src');
    definirFoto(null);
    limparLocal();
    mostrar('tela-dados');
  }

  // ---------- eventos ----------
  function ligarEventos() {
    $('#btn-participar').addEventListener('click', () => mostrar('tela-dados'));
    $$('[data-ir]').forEach((b) => b.addEventListener('click', () => mostrar(b.dataset.ir)));
    const dlg = $('#dlg-regulamento');
    $$('[data-abrir-regulamento]').forEach((b) =>
      b.addEventListener('click', (e) => {
        e.preventDefault();
        if (dlg.showModal) dlg.showModal();
        else dlg.setAttribute('open', '');
      })
    );
    $('#form-dados').addEventListener('submit', aoEnviarDados);
    $('#form-dados').addEventListener('input', (e) => limparErro(e.target));
    $('#form-dados').addEventListener('change', (e) => limparErro(e.target));
    $('#input-foto').addEventListener('change', aoEscolherFoto);
    $('#btn-escolher').addEventListener('click', () => $('#input-foto').click());
    $('#btn-trocar').addEventListener('click', () => $('#input-foto').click());
    $('#btn-girar').addEventListener('click', () => {
      estado.ajuste.rot = (estado.ajuste.rot + 90) % 360;
      agendarDesenho();
    });
    $('#zoom').addEventListener('input', (e) => {
      estado.ajuste.zoom = parseFloat(e.target.value) || 1;
      agendarDesenho();
    });
    $('#btn-gerar').addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      btn.disabled = true;
      try {
        await gerarArte();
      } finally {
        btn.disabled = !estado.foto;
      }
    });
    $('#btn-tentar').addEventListener('click', enviarInscricao);
    $('#btn-compartilhar').addEventListener('click', compartilhar);
    $('#btn-baixar').addEventListener('click', baixar);
    $('#btn-copiar').addEventListener('click', copiarPerfil);
    $('#btn-outra-pessoa').addEventListener('click', novaInscricao);
  }

  async function iniciar() {
    iniciarTextos();
    restaurarFormulario();
    ligarEventos();
    if (navegadorDeApp()) $('#aviso-app').hidden = false;
    if (encerrado()) {
      $('#bloco-cta').hidden = true;
      $('#bloco-encerrado').hidden = false;
    }
    carregarCursos();
    estado.recursos = await Arte.preparar(C);
    agendarDesenho();
  }

  iniciar();
})();
