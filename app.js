/*
 * Rota do Plantão — app pessoal de liderança diária.
 * Tudo fica salvo apenas neste aparelho (localStorage). Nada é enviado a servidores.
 */
'use strict';
(function () {
  const C = window.CONTEUDO;
  const CHAVE = 'rota-do-plantao:v1';
  const VERSAO = '1.0.0';

  /* ================= utilidades ================= */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const pad = (n) => String(n).padStart(2, '0');
  const agoraISO = () => new Date().toISOString();
  const isoDia = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const parseDia = (iso) => {
    const s = String(iso);
    if (s.length > 10) { const t = new Date(s); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); } // horário UTC → dia local
    const [y, m, d] = s.split('-').map(Number);
    return new Date(y, (m || 1) - 1, d || 1);
  };
  const DIAS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
  const fmtData = (iso) => { if (!iso) return ''; const d = parseDia(iso); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`; };
  const fmtCurta = (iso) => { if (!iso) return ''; const d = parseDia(iso); return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`; };
  const fmtSemana = (iso) => DIAS[parseDia(iso).getDay()];
  const hm2min = (hm) => { const [h, m] = String(hm || '0:0').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
  const min2hm = (n) => { n = ((Math.round(n) % 1440) + 1440) % 1440; return `${pad(Math.floor(n / 60))}:${pad(n % 60)}`; };
  const diaDoAno = (d = new Date()) => Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000);
  const diasEntre = (a, b) => Math.round((parseDia(b) - parseDia(a)) / 86400000);
  const isoDiasAtras = (n) => isoDia(new Date(Date.now() - n * 86400000));
  const fmtDur = (min) => { min = Math.max(0, Math.round(min)); const h = Math.floor(min / 60), m = min % 60; return h ? `${h}h${m ? ' ' + pad(m) + 'min' : ''}` : `${m} min`; };
  const fmtMS = (s) => { s = Math.max(0, s); return `${pad(Math.floor(s / 60))}:${pad(Math.floor(s % 60))}`; };
  const listaNatural = (arr) => arr.length <= 1 ? (arr[0] || '') : arr.slice(0, -1).join(', ') + ' e ' + arr[arr.length - 1];
  const inicial = (nome) => (String(nome || '?').trim()[0] || '?').toUpperCase();
  const plural = (n, s, p) => `${n} ${n === 1 ? s : p}`;

  /* ================= ícones ================= */
  const I = {
    hoje: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4.5V3h6v1.5M9 12.5l2 2 4-4.5"/></svg>',
    equipe: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16.5 14.2c2.6.5 4.5 2.8 4.5 5.8"/></svg>',
    conversas: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9.5L4 20z"/><path d="M8 9h8M8 12.5h5"/></svg>',
    evolucao: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/></svg>',
    ajustes: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M18 7h2M4 17h3M12 17h8"/><circle cx="15.5" cy="7" r="2.3"/><circle cx="9.5" cy="17" r="2.3"/></svg>',
    mais: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    voltar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    seta: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    editar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
    estrela: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>',
    olho: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    bussola: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg>',
    relogio: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    conversa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9.5L4 20z"/></svg>',
    alerta: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17h.01"/></svg>',
    pendencia: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 12h8"/></svg>'
  };
  const LOGO = '<svg viewBox="0 0 64 64" aria-hidden="true" class="logo"><rect width="64" height="64" rx="14" fill="var(--pri)"/><path d="M17 46c4-12 12-6 16-15s8-11 14-13" fill="none" stroke="var(--pri-ink)" stroke-width="4.5" stroke-linecap="round"/><circle cx="17" cy="46" r="4.5" fill="var(--pri-ink)"/><circle cx="33" cy="31" r="3.5" fill="var(--pri-ink)"/><circle cx="47" cy="18" r="5.5" fill="var(--acc)"/></svg>';

  /* ================= estado ================= */
  function estadoInicial() {
    return {
      versao: 1,
      config: { nome: '', pdiInicio: '', tema: 'auto', onboarding: false, ultimoBackup: null, backupAdiadoEm: null, ocultarInstalar: false, criadoEm: agoraISO() },
      tecnicos: [],
      registros: [],
      plantoes: [],
      autoavaliacoes: [],
      investigacao: [],
      limites: JSON.parse(JSON.stringify(C.limitesPadrao))
    };
  }
  function normalizar(d) {
    const base = estadoInicial();
    const s = Object.assign({}, base, d || {});
    s.config = Object.assign({}, base.config, (d && d.config) || {});
    ['tecnicos', 'registros', 'plantoes', 'autoavaliacoes', 'investigacao'].forEach((k) => { if (!Array.isArray(s[k])) s[k] = []; });
    if (!s.limites || !Array.isArray(s.limites.verde)) s.limites = base.limites;
    s.tecnicos.forEach((t) => { if (!t.ficha) t.ficha = {}; if (t.ativo === undefined) t.ativo = true; });
    return s;
  }
  function carregar() {
    try { const raw = localStorage.getItem(CHAVE); return raw ? normalizar(JSON.parse(raw)) : estadoInicial(); }
    catch (e) { console.error(e); return estadoInicial(); }
  }
  let S = carregar();
  let saveTimer = null;
  function salvar(imediato) {
    clearTimeout(saveTimer);
    const gravar = () => {
      try { localStorage.setItem(CHAVE, JSON.stringify(S)); }
      catch (e) { toast('Não foi possível salvar neste aparelho. Exporte um backup.'); }
    };
    if (imediato) gravar(); else saveTimer = setTimeout(gravar, 200);
  }
  window.addEventListener('pagehide', () => salvar(true));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') salvar(true); });
  function pedirPersistencia() { try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) { /* opcional */ } }

  /* ================= consultas ================= */
  const tec = (id) => S.tecnicos.find((t) => t.id === id);
  const nomeTec = (id) => (tec(id) ? tec(id).nome : 'Técnico removido');
  const ativos = () => S.tecnicos.filter((t) => t.ativo).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
  const plantaoAtivo = () => S.plantoes.find((p) => p.etapa !== 'encerrado');
  const plantaoPorId = (id) => S.plantoes.find((p) => p.id === id);
  const encerrados = () => S.plantoes.filter((p) => p.etapa === 'encerrado').sort((a, b) => (b.encerradoEm || b.data).localeCompare(a.encerradoEm || a.data));
  const ultimoEncerrado = () => encerrados()[0];
  const ultimoPlantao = () => [...S.plantoes].sort((a, b) => (b.criadoEm || '').localeCompare(a.criadoEm || ''))[0];
  const rotStatus = (id) => (C.statusDelegacao.find((s) => s.id === id) || {}).rotulo || id;
  const rotNivel = (id) => (C.niveis.find((n) => n.id === id) || {}).rotulo || '';
  const rotTipo = (id) => (C.tiposRegistro.find((t) => t.id === id) || {}).rotulo || id;
  const regsPlantao = (p, tipo, tid) => S.registros.filter((r) => r.plantaoId === p.id && (!tipo || r.tipo === tipo) && (!tid || r.tecnicoId === tid));
  const ultimaConversa = (tid) => S.registros.filter((r) => r.tecnicoId === tid && r.tipo === 'conversa').sort((a, b) => b.criadoEm.localeCompare(a.criadoEm))[0];

  function inicioDate(p) { const d = parseDia(p.data); d.setMinutes(hm2min(p.inicio)); return d; }
  const horaRonda = (p, r) => min2hm(hm2min(p.inicio) + r.min);
  const fimHora = (p) => min2hm(hm2min(p.inicio) + p.duracao * 60);
  const rondasPadrao = (dur) => (dur === 12 ? [120, 300, 480, 660] : [120, 240, 330]).map((min) => ({ id: uid(), min, feita: false }));

  function semanaPDI(iso = isoDia()) {
    if (!S.config.pdiInicio) return null;
    const dias = diasEntre(S.config.pdiInicio, iso);
    if (dias < 0) return { antes: true, faltam: -dias };
    const n = Math.floor(dias / 7) + 1;
    if (n > 12) return { concluido: true, n };
    return Object.assign({ n }, C.pdi[n - 1]);
  }
  function focoPadrao(iso) {
    const s = semanaPDI(iso);
    if (s && s.pratica) return { texto: s.pratica, origem: `Semana ${s.n} do PDI · ${s.tema}` };
    const p = C.pilares[diaDoAno(parseDia(iso)) % C.pilares.length];
    return { texto: `${p.titulo}: ${p.texto}`, origem: 'Pilar do PDI. Defina o início do PDI em Evolução para receber o foco da semana.' };
  }
  const principioDoDia = () => C.principios[diaDoAno() % C.principios.length];

  function radar(tid, dias = 30) {
    const lim = isoDiasAtras(dias);
    const regs = S.registros.filter((r) => r.tecnicoId === tid && r.data >= lim);
    const conta = (t) => regs.filter((r) => r.tipo === t).length;
    const plantoes = S.plantoes.filter((p) => p.data >= lim && p.equipe.includes(tid));
    const naoFeitos = plantoes.reduce((n, p) => n + p.delegacoes.filter((d) => d.tecnicoId === tid && d.status === 'naofeito').length, 0);
    return { plantoes: plantoes.length, rec: conta('reconhecimento'), ori: conta('orientacao'), conv: conta('conversa'), obs: conta('observacao'), naoFeitos };
  }
  function sugerirConversa(p) {
    const ordem = p.equipe.map((tid, i) => ({ tid, i, ult: (ultimaConversa(tid) || {}).criadoEm || '' }))
      .sort((a, b) => a.ult.localeCompare(b.ult) || a.i - b.i);
    return ordem[0] ? ordem[0].tid : '';
  }
  function sugestoes(p) {
    const out = [];
    const pend = p.pendencias.filter((x) => !x.resolvida).length;
    if (pend) out.push({ ic: 'pendencia', txt: `Retome ${plural(pend, 'pendência', 'pendências')} do plantão anterior no briefing.` });
    if (!p.conversa.feita) {
      const tid = p.conversa.tecnicoId || sugerirConversa(p);
      if (tid) {
        const u = ultimaConversa(tid);
        out.push({ ic: 'conversa', txt: `Conversa individual sugerida: <strong>${esc(nomeTec(tid))}</strong> (${u ? 'última em ' + fmtCurta(u.data) : 'ainda sem conversa registrada'}).` });
      }
    }
    const semRegistro = p.equipe.filter((tid) => tec(tid) && !S.registros.some((x) => x.tecnicoId === tid));
    if (semRegistro.length) out.push({ ic: 'olho', txt: `Ainda sem registros: <strong>${esc(listaNatural(semRegistro.map(nomeTec)))}</strong>. Observe e anote ao menos um fato concreto ${semRegistro.length === 1 ? 'sobre essa pessoa' : 'sobre cada um'}.` });
    p.equipe.forEach((tid) => {
      const t = tec(tid); if (!t) return;
      const r = radar(tid);
      if (semRegistro.includes(tid)) return;
      if (r.plantoes >= 3 && r.rec === 0) out.push({ ic: 'estrela', txt: `<strong>${esc(t.nome)}</strong>: nenhum reconhecimento em ${r.plantoes} plantões juntos (30 dias). Procure algo real para reconhecer.` });
      if (r.naoFeitos >= 2) out.push({ ic: 'bussola', txt: `<strong>${esc(t.nome)}</strong>: ${r.naoFeitos} atividades não feitas nos últimos 30 dias. Investigue barreiras antes de cobrar.` });
    });
    if (!out.length) out.push({ ic: 'check', txt: 'Sem alertas para a equipe de hoje. Siga o foco do dia e as rondas combinadas.' });
    return out;
  }
  function proximaRonda(p) {
    const pend = p.rondas.filter((r) => !r.feita).sort((a, b) => a.min - b.min);
    if (!pend.length) return null;
    const agoraMin = (Date.now() - inicioDate(p).getTime()) / 60000;
    return { r: pend[0], falta: Math.round(pend[0].min - agoraMin) };
  }
  function textoProxima(p) {
    const x = proximaRonda(p);
    if (!x) return p.rondas.length ? 'Todas as rondas concluídas' : 'Nenhuma ronda definida';
    const h = horaRonda(p, x.r);
    if (x.falta > 0) return `Próxima ronda às ${h} · em ${fmtDur(x.falta)}`;
    if (x.falta > -180) return `Ronda das ${h} · ${x.falta === 0 ? 'agora' : 'há ' + fmtDur(-x.falta)}`;
    return `Ronda das ${h} pendente`;
  }

  /* ================= componentes ================= */
  const attrsP = (p) => `data-root="plantao" data-pid="${p.id}"`;
  const chip = (rot, on, attrs, extraCls = '') => `<button type="button" class="chip${on ? ' on' : ''}${extraCls ? ' ' + extraCls : ''}" ${attrs}>${esc(rot)}</button>`;
  function campoTexto({ rotulo, valor, attrs, placeholder = '', linhas = 2, dica = '' }) {
    return `<label class="campo"><span class="rot">${esc(rotulo)}</span><textarea rows="${linhas}" ${attrs} placeholder="${esc(placeholder)}">${esc(valor || '')}</textarea>${dica ? `<span class="dica">${esc(dica)}</span>` : ''}</label>`;
  }
  const vazio = (txt) => `<p class="vazio">${esc(txt)}</p>`;
  function cabecalho(titulo, voltar) {
    const esq = voltar
      ? `<button class="btn icone" data-action="ir" data-href="${voltar}" aria-label="Voltar">${I.voltar}</button>`
      : `<span class="marca-mini">${LOGO}</span>`;
    return `${esq}<span class="titulo">${esc(titulo)}</span><button class="btn icone" data-action="ir" data-href="#/ajustes" aria-label="Ajustes">${I.ajustes}</button>`;
  }
  const tabelaSituacional = () => `<table class="tabela"><thead><tr><th>Situação</th><th>Abordagem</th></tr></thead><tbody>${C.situacional.map(([s, a]) => `<tr><td>${esc(s)}</td><td>${esc(a)}</td></tr>`).join('')}</tbody></table>`;
  const tabelaMatriz = () => `<table class="tabela"><thead><tr><th>Competência</th><th>Comprometimento</th><th>Abordagem</th></tr></thead><tbody>${C.matriz.map(([a, b, c]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td><td>${esc(c)}</td></tr>`).join('')}</tbody></table><p class="dica">Avalie comportamentos e atividades concretas, não atribua rótulos fixos.</p>`;
  const SEMAFORO = {
    verde: { titulo: 'Vocês resolvem', sub: 'Conforme atribuições e protocolos' },
    amarelo: { titulo: 'Me avisem durante o plantão', sub: 'Assim que for possível' },
    vermelho: { titulo: 'Me avisem imediatamente', sub: 'Não espere reunião nem ronda' }
  };

  /* ================= avisos ================= */
  const instalado = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const ehIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let promptInstalar = null;
  function avisoInstalar() {
    if (instalado() || S.config.ocultarInstalar) return '';
    const acao = promptInstalar
      ? `<button class="btn pequeno primario" data-action="instalar">Instalar</button>`
      : `<button class="btn pequeno" data-action="ir" data-href="#/ajustes">Como instalar</button>`;
    return `<article class="cartao aviso-linha"><div><strong>Coloque na tela inicial</strong><p class="dica">Abre como app, funciona sem internet.</p></div><div class="aviso-acoes">${acao}<button class="btn icone" data-action="ocultar-instalar" aria-label="Dispensar">${I.x}</button></div></article>`;
  }
  function avisoBackup() {
    if (!S.plantoes.length && !S.registros.length) return '';
    const ref = S.config.ultimoBackup || S.config.backupAdiadoEm;
    if (ref && diasEntre(ref, isoDia()) < 7) return '';
    const txt = S.config.ultimoBackup ? `Último backup em ${fmtData(S.config.ultimoBackup)}.` : 'Você ainda não fez nenhum backup.';
    return `<article class="cartao aviso-linha ambar"><div><strong>Faça um backup</strong><p class="dica">${txt} Os dados ficam só neste celular.</p></div><div class="aviso-acoes"><button class="btn pequeno" data-action="exportar">Exportar</button><button class="btn icone" data-action="adiar-backup" aria-label="Lembrar depois">${I.x}</button></div></article>`;
  }

  /* ================= HOJE ================= */
  const ETAPAS = ['preparar', 'briefing', 'plantao', 'fechar'];
  const ETAPA_ROT = { preparar: 'Preparar', briefing: 'Briefing', plantao: 'Delegar', fechar: 'Fechar' };

  function rotaHoje(a) {
    const p = plantaoAtivo();
    if (a === 'editar' && p) return { html: vFormPlantao(p), titulo: 'Editar plantão', voltar: '#/hoje' };
    if (a === 'novo' && !p) return { html: vFormPlantao(null), titulo: 'Novo plantão', voltar: '#/hoje' };
    if (p) return { html: vPlantao(p, ETAPAS.includes(a) ? a : p.etapa), titulo: 'Plantão em andamento' };
    return { html: vHojeInicio(), titulo: 'Hoje' };
  }

  function cartaoPDI(link) {
    const s = semanaPDI();
    const ir = link ? `<button class="btn pequeno" data-action="ir" data-href="#/evolucao/pdi">Ver PDI</button>` : '';
    if (!S.config.pdiInicio) return `<article class="cartao"><p class="rotulo">PDI de 90 dias</p><p>Ainda sem data de início. Defina para receber o foco de cada semana.</p><button class="btn pequeno" data-action="ir" data-href="#/evolucao/pdi">Definir início</button></article>`;
    if (s.antes) return `<article class="cartao"><p class="rotulo">PDI de 90 dias</p><p>Começa em ${plural(s.faltam, 'dia', 'dias')} (${fmtData(S.config.pdiInicio)}).</p>${ir}</article>`;
    if (s.concluido) return `<article class="cartao"><p class="rotulo">PDI de 90 dias</p><p>As 12 semanas foram concluídas. Hora de avaliar a evolução e planejar o próximo ciclo.</p>${ir}</article>`;
    const f = C.fases[s.fase];
    return `<article class="cartao"><p class="rotulo">PDI · Semana ${s.n} de 12 · Fase ${s.fase}: ${esc(f.nome)}</p><h2>${esc(s.tema)}</h2><p class="dica">${esc(s.pratica)}</p>${ir}</article>`;
  }

  function vHojeInicio() {
    const ult = ultimoEncerrado();
    let ultimo = `<article class="cartao vazio-cartao"><p>Nenhum plantão registrado ainda. No primeiro, cadastre os técnicos da equipe do dia.</p></article>`;
    if (ult) {
      const meta = ult.meta ? `<p><strong>Meta:</strong> ${esc(ult.meta)}${ult.fechamento.metaStatus ? ` · <span class="tag">${esc(ult.fechamento.metaStatus)}</span>` : ''}</p>` : '';
      const ajuste = ((ult.fechamento.respostas || {}).q11 || {}).texto;
      ultimo = `<article class="cartao"><p class="rotulo">Último plantão · ${fmtData(ult.data)} · ${ult.duracao}h</p>${meta}${ajuste ? `<p><strong>Ajuste de rota:</strong> ${esc(ajuste)}</p>` : ''}<p class="dica">${plural((ult.fechamento.levar || []).length, 'pendência levada', 'pendências levadas')} para o próximo plantão.</p><button class="btn pequeno" data-action="ir" data-href="#/evolucao/diario/${ult.id}">Ver diário</button></article>`;
    }
    return `
      <section class="saudacao">
        <p class="sobre">${fmtSemana(isoDia())}, ${fmtData(isoDia())}</p>
        <h1>Olá${S.config.nome ? ', ' + esc(S.config.nome) : ''}.</h1>
        <p class="sub">Direcione, delegue, inspecione e ajuste a rota.</p>
      </section>
      ${avisoInstalar()}${avisoBackup()}
      <button class="btn primario grande bloco" data-action="ir" data-href="#/hoje/novo">${I.mais} Iniciar plantão</button>
      <article class="cartao destaque"><p class="rotulo">Princípio do dia</p><p class="citacao">${esc(principioDoDia())}</p></article>
      ${cartaoPDI(true)}
      ${ultimo}`;
  }

  /* ---------- formulário do plantão ---------- */
  let rascunho = null;
  function iniciarRascunho(p) {
    if (p) { rascunho = { modo: 'editar', pid: p.id, data: p.data, inicio: p.inicio, duracao: p.duracao, equipe: [...p.equipe] }; return; }
    const ult = ultimoPlantao();
    rascunho = { modo: 'novo', pid: null, data: isoDia(), inicio: ult ? ult.inicio : '07:00', duracao: ult ? ult.duracao : 6, equipe: [] };
  }
  function vFormPlantao(p) {
    if (!rascunho || rascunho.modo !== (p ? 'editar' : 'novo') || (p && rascunho.pid !== p.id)) iniciarRascunho(p);
    const r = rascunho;
    const n = r.equipe.length;
    const ultimoComEquipe = ultimoPlantao();
    const ultimaData = (tid) => { const x = S.plantoes.filter((q) => q.equipe.includes(tid)).sort((a, b) => b.data.localeCompare(a.data))[0]; return x ? 'último: ' + fmtCurta(x.data) : 'novo'; };
    const lista = ativos();
    const itens = lista.map((t) => {
      const on = r.equipe.includes(t.id);
      return `<li><button type="button" class="sel${on ? ' on' : ''}" data-action="toggle-equipe" data-tid="${t.id}" aria-pressed="${on}"><span class="caixa">${on ? I.check : ''}</span><span class="sel-nome">${esc(t.nome)}</span><span class="sel-meta">${ultimaData(t.id)}</span></button></li>`;
    }).join('');
    return `
      <section class="pagina-cabeca"><h1>${p ? 'Editar plantão' : 'Novo plantão'}</h1><p>Defina o horário e monte a equipe do dia.</p></section>
      <article class="cartao">
        <div class="linha2">
          <label class="campo"><span class="rot">Data</span><input type="date" data-root="rascunho" data-bind="data" value="${esc(r.data)}"></label>
          <label class="campo"><span class="rot">Início</span><input type="time" data-root="rascunho" data-bind="inicio" data-rerender="1" value="${esc(r.inicio)}"></label>
        </div>
        <div class="campo"><span class="rot">Duração</span><div class="segmentado">
          ${[6, 12].map((d) => chip(d + ' horas', r.duracao === d, `data-action="set" data-root="rascunho" data-path="duracao" data-value="${d}" data-num="1"`)).join('')}
        </div><span class="dica">Término previsto às ${min2hm(hm2min(r.inicio) + r.duracao * 60)}.</span></div>
      </article>
      <article class="cartao">
        <div class="cartao-cabeca"><h2>Equipe do plantão</h2><span class="contador${n === 5 ? ' ok' : ''}">${n} de 5</span></div>
        ${!p && ultimoComEquipe && ultimoComEquipe.equipe.length ? `<button class="btn pequeno" data-action="usar-ultima-equipe">Usar a equipe do último plantão</button>` : ''}
        ${lista.length ? `<ul class="lista-selecao">${itens}</ul>` : vazio('Nenhum técnico cadastrado ainda. Adicione os técnicos da equipe de hoje.')}
        <div class="add-inline"><input type="text" id="novo-tec" maxlength="40" autocomplete="off" placeholder="Nome ou apelido do técnico" data-enter="add-tec-rascunho"><button class="btn" data-action="add-tec-rascunho">Adicionar</button></div>
        <p class="dica">Use primeiro nome ou apelido. Os dados ficam só neste celular.</p>
      </article>
      <button class="btn primario grande bloco" data-action="salvar-plantao">${p ? 'Salvar alterações' : 'Começar plantão'}</button>
      ${p ? `<button class="btn perigo-texto bloco" data-action="excluir-plantao" data-pid="${p.id}">Excluir este plantão</button>` : ''}`;
  }

  /* ---------- plantão em andamento ---------- */
  function vPlantao(p, etapa) {
    const idxAtual = ETAPAS.indexOf(p.etapa);
    const feita = (e) => {
      if (e === 'preparar') return !!p.checkin.estado || idxAtual > 0;
      if (e === 'briefing') return p.briefing.feito;
      if (e === 'plantao') return idxAtual > 2;
      return false;
    };
    const passos = ETAPAS.map((e, i) => `<a href="#/hoje/${e}" class="passo${e === etapa ? ' on' : ''}${feita(e) ? ' feita' : ''}" ${e === etapa ? 'aria-current="step"' : ''}><span class="num">${feita(e) && e !== etapa ? I.check : i + 1}</span><span>${ETAPA_ROT[e]}</span></a>`).join('');
    const corpo = { preparar: vPreparar, briefing: vBriefing, plantao: vDelegar, fechar: vFechar }[etapa](p);
    return `
      <section class="plantao-cabeca">
        <div>
          <p class="sobre">${fmtSemana(p.data)}, ${fmtData(p.data)} · ${p.duracao}h</p>
          <h1>${esc(p.inicio)} – ${fimHora(p)}</h1>
          <p class="dica">${esc(listaNatural(p.equipe.map(nomeTec)))}</p>
        </div>
        <button class="btn icone" data-action="ir" data-href="#/hoje/editar" aria-label="Editar plantão">${I.editar}</button>
      </section>
      <nav class="passos" aria-label="Etapas do plantão">${passos}</nav>
      ${corpo}`;
  }

  function vPreparar(p) {
    const est = C.checkin.find((c) => c.id === p.checkin.estado);
    const alerta = est && est.alerta
      ? `<div class="aviso ambar"><strong>Atenção à voz e à postura hoje.</strong> Identifique sinais de alteração da voz, postura, expressão facial e velocidade da fala; ajuste a resposta sem retardar ações urgentes. Respire antes do briefing e fale um pouco mais devagar.</div>` : '';
    const pend = p.pendencias.length
      ? `<ul class="checklist">${p.pendencias.map((x, i) => `<li><button type="button" class="sel${x.resolvida ? ' on' : ''}" data-action="toggle" data-root="pend" data-pid="${p.id}" data-idx="${i}" data-path="resolvida"><span class="caixa">${x.resolvida ? I.check : ''}</span><span class="sel-nome">${esc(x.texto)}</span></button></li>`).join('')}</ul>`
      : vazio('Nenhuma pendência trazida do plantão anterior.');
    return `
      <article class="cartao">
        <h2>Como estou chegando?</h2>
        <div class="chips">${C.checkin.map((c) => chip(c.rotulo, p.checkin.estado === c.id, `data-action="set" ${attrsP(p)} data-path="checkin.estado" data-value="${c.id}" data-toggle="1"`)).join('')}</div>
        ${alerta}
        ${campoTexto({ rotulo: 'Algo que quero observar em mim hoje (opcional)', valor: p.checkin.nota, attrs: `${attrsP(p)} data-bind="checkin.nota"` })}
      </article>
      <article class="cartao destaque">
        <p class="rotulo">Foco de liderança de hoje</p>
        <textarea class="foco" rows="3" ${attrsP(p)} data-bind="foco" aria-label="Foco de liderança de hoje">${esc(p.foco)}</textarea>
        <p class="dica">${esc(p.focoOrigem || '')}</p>
      </article>
      <article class="cartao">
        <h2>Direcionamento de hoje</h2>
        <ul class="sugestoes">${sugestoes(p).map((s) => `<li><span class="sug-ic">${I[s.ic] || I.bussola}</span><span>${s.txt}</span></li>`).join('')}</ul>
      </article>
      <article class="cartao">
        <h2>Pendências do plantão anterior</h2>
        ${p.ajusteAnterior ? `<div class="aviso"><strong>Seu ajuste de rota:</strong> ${esc(p.ajusteAnterior)}</div>` : ''}
        ${pend}
      </article>
      <article class="cartao"><p class="rotulo">Princípio do dia</p><p class="citacao">${esc(principioDoDia())}</p></article>
      <button class="btn primario grande bloco" data-action="etapa" data-pid="${p.id}" data-etapa="briefing">Ir para o briefing ${I.seta}</button>`;
  }

  function vBriefing(p) {
    const b = p.briefing;
    const rodando = !!b.inicio;
    const horas = p.rondas.map((r) => horaRonda(p, r));
    const pendAbertas = p.pendencias.filter((x) => !x.resolvida).length;
    const extra = [
      '',
      pendAbertas ? `<p class="dica">${plural(pendAbertas, 'pendência anterior', 'pendências anteriores')} para retomar.</p>` : '',
      horas.length ? `<p class="fala">“Vou passar às ${esc(listaNatural(horas))} para conferir as atividades combinadas.”</p>` : '',
      `<div class="mini-semaforo">${['verde', 'amarelo', 'vermelho'].map((cor) => `<p class="ms-${cor}"><span class="luz"></span><span><strong>${SEMAFORO[cor].titulo}:</strong> ${esc(S.limites[cor].slice(0, 3).join('; '))}${S.limites[cor].length > 3 ? '…' : ''}</span></p>`).join('')}</div>`,
      `<p class="fala">“${esc(C.briefingFala[5])}”</p>`
    ];
    const roteiro = C.briefing.map((x, i) => `
      <li data-bloco="${i}">
        <button type="button" class="marcar${b.blocos[i] ? ' on' : ''}" data-action="bloco" data-pid="${p.id}" data-i="${i}" aria-pressed="${!!b.blocos[i]}" aria-label="Marcar ${esc(x.etapa)}">${I.check}</button>
        <div><p class="min">${x.min} min · <strong>${esc(x.etapa)}</strong></p><p>${esc(x.conteudo)}</p>${extra[i]}</div>
      </li>`).join('');
    return `
      <article class="cartao timer-cartao">
        <p class="timer" id="timer">05:00</p>
        <div class="timer-barra" aria-hidden="true">${C.briefing.map(() => '<span></span>').join('')}</div>
        <p class="timer-etapa" id="timer-etapa">${rodando || b.acumulado ? '' : 'Pronta para começar'}</p>
        <div class="timer-botoes">
          <button class="btn primario" data-action="timer" data-op="toggle" data-pid="${p.id}">${rodando ? 'Pausar' : b.acumulado ? 'Continuar' : 'Iniciar briefing'}</button>
          ${b.acumulado || rodando ? `<button class="btn" data-action="timer" data-op="zerar" data-pid="${p.id}">Zerar</button>` : ''}
        </div>
      </article>
      <article class="cartao"><h2>Roteiro de 5 minutos</h2><ol class="roteiro">${roteiro}</ol></article>
      <article class="cartao">
        <h2>Meta do plantão <span class="opcional">opcional</span></h2>
        <p class="dica">Um combinado da equipe para hoje, sem números.</p>
        <textarea rows="2" ${attrsP(p)} data-bind="meta" placeholder="Ex.: comunicar qualquer atraso assim que for percebido">${esc(p.meta)}</textarea>
      </article>
      <article class="cartao">
        <h2>Rondas de inspeção</h2>
        <p class="dica">Combine os horários no briefing. A equipe sabe quando você vai conferir, e você não precisa fiscalizar o tempo todo.</p>
        <ul class="rondas-edit">${p.rondas.map((r) => `<li><span class="re-ic">${I.relogio}</span><input type="time" value="${horaRonda(p, r)}" data-onchange="ronda-hora" data-pid="${p.id}" data-rid="${r.id}" aria-label="Horário da ronda"><button class="btn icone" data-action="ronda-remover" data-pid="${p.id}" data-rid="${r.id}" aria-label="Remover ronda">${I.x}</button></li>`).join('')}</ul>
        <button class="btn texto" data-action="ronda-add" data-pid="${p.id}">${I.mais} Adicionar ronda</button>
      </article>
      <details class="cartao dobravel"><summary>Modelo de fala do briefing</summary><div>${C.briefingFala.map((t) => `<p>${esc(t)}</p>`).join('')}<p class="dica">Adapte a fala à situação; não repita mecanicamente.</p></div></details>
      <button class="btn primario grande bloco" data-action="briefing-feito" data-pid="${p.id}">${b.feito ? 'Ir para delegar e inspecionar' : 'Briefing feito'} ${I.seta}</button>`;
  }

  function itemDeleg(p, d) {
    const r = p.rondas.find((x) => x.id === d.rondaId);
    const meta = [r ? `conferir às ${horaRonda(p, r)}` : 'sem ronda', rotNivel(d.nivel)].filter(Boolean).join(' · ');
    let coach = '';
    if (d.status === 'naofeito') coach = `<div class="coach"><strong>Antes de cobrar, investigue.</strong> Investigar → esclarecer → orientar → definir responsável e prazo → acompanhar. <a href="#/conversas/pendencia">Ver a fala “Pendência”</a></div>`;
    if (d.status === 'impedimento') coach = `<div class="coach ambar"><strong>A comunicação funcionou.</strong> Ajude a remover a barreira ou redefina responsável e prazo.</div>`;
    if (d.status === 'feito' && !d.reconhecido) coach = `<button class="link" data-action="registrar" data-tid="${d.tecnicoId}" data-pid="${p.id}" data-did="${d.id}" data-tipo="reconhecimento">${I.estrela} Reconhecer?</button>`;
    return `<li class="deleg">
      <button type="button" class="deleg-txt" data-action="editar-deleg" data-pid="${p.id}" data-did="${d.id}"><span class="deleg-oque">${esc(d.oque)}</span><span class="meta">${esc(meta)}${d.comunicar ? ' · avisar: ' + esc(d.comunicar) : ''}</span>${d.nota ? `<span class="meta">Nota: ${esc(d.nota)}</span>` : ''}</button>
      <button type="button" class="status st-${d.status}" data-action="status-deleg" data-pid="${p.id}" data-did="${d.id}">${esc(rotStatus(d.status))}</button>
      ${coach}
    </li>`;
  }

  function vDelegar(p) {
    const rondas = p.rondas.map((r) => {
      const prox = proximaRonda(p);
      const n = p.delegacoes.filter((d) => d.rondaId === r.id).length;
      return `<button type="button" class="ronda${r.feita ? ' feita' : ''}${prox && prox.r.id === r.id ? ' proxima' : ''}" data-action="abrir-ronda" data-pid="${p.id}" data-rid="${r.id}"><span class="hora">${r.feita ? I.check : ''}${horaRonda(p, r)}</span><span class="qtd">${plural(n, 'atividade', 'atividades')}</span></button>`;
    }).join('');

    const tidConv = p.conversa.tecnicoId && p.equipe.includes(p.conversa.tecnicoId) ? p.conversa.tecnicoId : sugerirConversa(p);
    let conversa;
    if (p.conversa.feita) {
      conversa = `<p class="ok-linha">${I.check}<span>Conversa com <strong>${esc(nomeTec(p.conversa.tecnicoId))}</strong> registrada na ficha.</span></p><button class="btn pequeno" data-action="conversa-nova" data-pid="${p.id}">Fazer outra conversa</button>`;
    } else if (tidConv) {
      const u = ultimaConversa(tidConv);
      conversa = `
        <label class="campo"><span class="rot">Com quem</span><select data-onchange="conversa-tec" data-pid="${p.id}">${p.equipe.map((tid) => `<option value="${tid}"${tid === tidConv ? ' selected' : ''}>${esc(nomeTec(tid))}</option>`).join('')}</select>
        <span class="dica">${u ? 'Última conversa em ' + fmtData(u.data) : 'Ainda sem conversa individual registrada'}.</span></label>
        <ul class="perguntas">${C.conversaPerguntas.map((q) => `<li>${esc(q)}</li>`).join('')}</ul>
        ${campoTexto({ rotulo: 'O que você percebeu', valor: p.conversa.nota, attrs: `${attrsP(p)} data-bind="conversa.nota"`, placeholder: 'Fatos e percepções, sem rótulos', linhas: 3 })}
        <button class="btn primario-suave" data-action="conversa-registrar" data-pid="${p.id}" data-tid="${tidConv}">Registrar conversa</button>`;
    } else conversa = vazio('Monte a equipe do plantão para sugerir uma conversa.');

    const cartoes = p.equipe.map((tid) => {
      const t = tec(tid);
      const ds = p.delegacoes.filter((d) => d.tecnicoId === tid);
      const cont = ['reconhecimento', 'orientacao', 'observacao'].map((tp) => [tp, regsPlantao(p, tp, tid).length]).filter(([, n]) => n).map(([tp, n]) => `${n} ${(C.tiposRegistro.find((x) => x.id === tp) || {}).curto}`).join(' · ');
      return `<article class="cartao tec">
        <div class="tec-cabeca"><a class="tec-nome" href="#/equipe/${tid}"><span class="avatar">${esc(inicial(t ? t.nome : '?'))}</span>${esc(nomeTec(tid))}</a><span class="contagens">${cont}</span></div>
        ${ds.length ? `<ul class="delegs">${ds.map((d) => itemDeleg(p, d)).join('')}</ul>` : vazio('Nenhuma atividade delegada ainda.')}
        <div class="tec-acoes">
          <button class="btn pequeno primario-suave larga" data-action="delegar" data-pid="${p.id}" data-tid="${tid}">${I.mais} Delegar</button>
          <button class="btn pequeno" data-action="registrar" data-pid="${p.id}" data-tid="${tid}" data-tipo="observacao">${I.olho} Observar</button>
          <button class="btn pequeno" data-action="registrar" data-pid="${p.id}" data-tid="${tid}" data-tipo="reconhecimento">${I.estrela} Reconhecer</button>
          <button class="btn pequeno" data-action="registrar" data-pid="${p.id}" data-tid="${tid}" data-tipo="orientacao">${I.bussola} Orientar</button>
        </div>
      </article>`;
    }).join('');

    return `
      <article class="cartao">
        <div class="cartao-cabeca"><h2>Rondas</h2></div>
        <p class="proxima-txt" id="prox-ronda" data-pid="${p.id}">${esc(textoProxima(p))}</p>
        <div class="rondas">${rondas || vazio('Nenhuma ronda. Adicione no briefing.')}</div>
      </article>
      <article class="cartao conversa-cartao"><h2>Conversa individual <span class="opcional">2 min</span></h2>${conversa}</article>
      <h2 class="secao">Equipe do plantão</h2>
      ${cartoes}
      <button class="btn primario grande bloco" data-action="etapa" data-pid="${p.id}" data-etapa="fechar">Ir para o fechamento ${I.seta}</button>`;
  }

  function itensLevar(p) {
    const itens = [];
    p.delegacoes.filter((d) => d.status !== 'feito').forEach((d) => itens.push({ key: 'd:' + d.id, texto: `${nomeTec(d.tecnicoId)}: ${d.oque}`, sub: rotStatus(d.status) }));
    p.pendencias.forEach((x, i) => { if (!x.resolvida) itens.push({ key: 'p:' + i, texto: x.texto, sub: 'Pendência anterior' }); });
    (p.fechamento.extras || []).forEach((t, i) => itens.push({ key: 'x:' + i, texto: t, sub: 'Adicionada no fechamento' }));
    return itens;
  }
  const levarMarcado = (p, key) => p.fechamento.levarSel[key] !== false;

  function itemDiario(p, q, leitura) {
    const r = (p.fechamento.respostas || {})[q.id] || {};
    if (leitura) {
      const resp = [r.opcao ? `<span class="tag">${esc(r.opcao)}</span>` : '', r.texto ? esc(r.texto) : ''].filter(Boolean).join(' ');
      return `<div class="diario-item"><p class="pergunta">${esc(q.pergunta)}</p><p>${resp || '<span class="dica">Sem resposta</span>'}</p></div>`;
    }
    let extra = '';
    if (q.id === 'q10') extra = `<p class="dica">Você registrou ${plural(regsPlantao(p, 'reconhecimento').length, 'reconhecimento', 'reconhecimentos')} neste plantão.</p>`;
    if (q.ajuste) extra = `<p class="dica">Isto vira o seu “ajuste de rota” no próximo plantão.</p>`;
    const opcoes = q.opcoes ? `<div class="chips">${q.opcoes.map((o) => chip(o, r.opcao === o, `data-action="set" ${attrsP(p)} data-path="fechamento.respostas.${q.id}.opcao" data-value="${esc(o)}" data-toggle="1"`)).join('')}</div>` : '';
    return `<div class="diario-item"><p class="pergunta">${esc(q.pergunta)}</p>${extra}${opcoes}<textarea rows="2" ${attrsP(p)} data-bind="fechamento.respostas.${q.id}.texto" placeholder="${q.opcoes ? 'Detalhe (opcional)' : ''}" aria-label="${esc(q.pergunta)}">${esc(r.texto || '')}</textarea></div>`;
  }

  function resumoPlantao(p) {
    const tot = p.delegacoes.length, feitas = p.delegacoes.filter((d) => d.status === 'feito').length;
    const rf = p.rondas.filter((r) => r.feita).length;
    const conv = regsPlantao(p, 'conversa').length;
    return `<dl class="resumo-grade">
      <div><dt>Briefing</dt><dd>${p.briefing.feito ? 'Feito' : 'Não marcado'}</dd></div>
      <div><dt>Delegações feitas</dt><dd>${feitas} de ${tot}</dd></div>
      <div><dt>Rondas</dt><dd>${rf} de ${p.rondas.length}</dd></div>
      <div><dt>Conversas</dt><dd>${conv}</dd></div>
      <div><dt>Reconhecimentos</dt><dd>${regsPlantao(p, 'reconhecimento').length}</dd></div>
      <div><dt>Orientações</dt><dd>${regsPlantao(p, 'orientacao').length}</dd></div>
    </dl>`;
  }

  function vFechar(p) {
    const itens = itensLevar(p);
    const meta = p.meta ? `
      <article class="cartao"><h2>Meta do plantão</h2><p class="citacao pequena">${esc(p.meta)}</p>
        <div class="chips">${['Atingida', 'Em parte', 'Não atingida'].map((o) => chip(o, p.fechamento.metaStatus === o, `data-action="set" ${attrsP(p)} data-path="fechamento.metaStatus" data-value="${o}" data-toggle="1"`)).join('')}</div>
        ${campoTexto({ rotulo: 'Comentário (opcional)', valor: p.fechamento.metaComentario, attrs: `${attrsP(p)} data-bind="fechamento.metaComentario"` })}
      </article>` : '';
    return `
      <article class="cartao"><h2>Resumo do plantão</h2>${resumoPlantao(p)}</article>
      ${meta}
      <article class="cartao">
        <h2>Levar para o próximo plantão</h2>
        <p class="dica">O que ficar marcado aparece em “Pendências” no próximo plantão.</p>
        ${itens.length ? `<ul class="checklist">${itens.map((it) => { const on = levarMarcado(p, it.key); return `<li><button type="button" class="sel${on ? ' on' : ''}" data-action="levar-toggle" data-pid="${p.id}" data-key="${esc(it.key)}"><span class="caixa">${on ? I.check : ''}</span><span class="sel-nome">${esc(it.texto)}<span class="sel-sub">${esc(it.sub)}</span></span></button></li>`; }).join('')}</ul>` : vazio('Nada pendente. Tudo o que foi delegado está feito.')}
        <div class="add-inline"><input type="text" id="extra-pend" maxlength="140" placeholder="Adicionar pendência" data-enter="add-extra" data-pid="${p.id}"><button class="btn" data-action="add-extra" data-pid="${p.id}">Adicionar</button></div>
      </article>
      <article class="cartao"><h2>Diário de liderança</h2><p class="dica">Responda o que fizer sentido hoje. Nada é obrigatório.</p>${C.diario.map((q) => itemDiario(p, q)).join('')}</article>
      <button class="btn primario grande bloco" data-action="encerrar" data-pid="${p.id}">Encerrar plantão</button>`;
  }

  /* ================= EQUIPE ================= */
  function itemRadar(t) {
    const r = radar(t.id);
    const u = ultimaConversa(t.id);
    const pill = (rot, n, cls) => `<span class="pill ${cls}${n ? '' : ' zero'}"><b>${n}</b> ${rot}</span>`;
    const alertas = [];
    if (r.plantoes >= 3 && r.rec === 0) alertas.push('Sem reconhecimento registrado');
    if (r.naoFeitos >= 2) alertas.push(`${r.naoFeitos} atividades não feitas: investigar barreiras`);
    return `<li><a class="tec-linha" href="#/equipe/${t.id}">
      <span class="avatar">${esc(inicial(t.nome))}</span>
      <span class="tec-info">
        <span class="nome">${esc(t.nome)}</span>
        <span class="meta">${plural(r.plantoes, 'plantão junto', 'plantões juntos')} · ${u ? 'conversa em ' + fmtCurta(u.data) : 'sem conversa individual'}</span>
        <span class="radar">${pill('rec.', r.rec, 'p-rec')}${pill('orient.', r.ori, 'p-ori')}${pill('conv.', r.conv, 'p-conv')}${pill('obs.', r.obs, 'p-obs')}</span>
        ${alertas.map((a) => `<span class="alerta-linha">${I.alerta} ${esc(a)}</span>`).join('')}
      </span>${I.seta}</a></li>`;
  }
  function vEquipe() {
    const lista = ativos();
    const arq = S.tecnicos.filter((t) => !t.ativo);
    return `
      <section class="pagina-cabeca"><h1>Equipe</h1><p>Todos os técnicos com quem você trabalha. A equipe do dia é escolhida em cada plantão.</p></section>
      <article class="cartao destaque"><p class="rotulo">Radar de justiça · últimos 30 dias</p><p>Mostra se você reconhece, orienta e conversa com todos de forma equilibrada. Serve para você se autoavaliar, não para avaliar a equipe.</p></article>
      ${lista.length ? `<ul class="lista-tec">${lista.map(itemRadar).join('')}</ul>` : vazio('Nenhum técnico cadastrado ainda.')}
      <div class="add-inline cartao"><input type="text" id="novo-tec-eq" maxlength="40" autocomplete="off" placeholder="Nome ou apelido do técnico" data-enter="add-tec"><button class="btn" data-action="add-tec">Adicionar</button></div>
      ${arq.length ? `<details class="cartao dobravel"><summary>Arquivados (${arq.length})</summary><ul class="lista-simples">${arq.map((t) => `<li><a href="#/equipe/${t.id}">${esc(t.nome)}</a></li>`).join('')}</ul></details>` : ''}`;
  }
  function vTecnico(id) {
    const t = tec(id);
    if (!t) return vazio('Técnico não encontrado.');
    const regs = S.registros.filter((r) => r.tecnicoId === id).sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));
    const total = S.plantoes.filter((p) => p.equipe.includes(id)).length;
    const r = radar(id);
    return `
      <article class="cartao tec-topo">
        <span class="avatar grande">${esc(inicial(t.nome))}</span>
        <label class="campo"><span class="rot">Nome ou apelido</span><input type="text" maxlength="40" data-root="tecnico" data-tid="${id}" data-bind="nome" value="${esc(t.nome)}"></label>
        <p class="dica">${plural(total, 'plantão junto', 'plantões juntos')} no total · últimos 30 dias: ${r.rec} rec., ${r.ori} orient., ${r.conv} conv., ${r.obs} obs.</p>
      </article>
      <article class="cartao">
        <div class="cartao-cabeca"><h2>Registros</h2><button class="btn pequeno" data-action="registrar" data-tid="${id}" data-tipo="observacao">${I.mais} Registro</button></div>
        <p class="dica">Fatos observáveis, com data e contexto. Observações de um plantão não são avaliação definitiva.</p>
        ${regs.length ? `<ul class="linha-tempo">${regs.map((x) => `<li class="reg t-${x.tipo}"><div class="reg-topo"><span class="reg-tipo">${esc(rotTipo(x.tipo))}</span><span class="reg-data">${fmtData(x.data)}</span><button class="btn icone mini" data-action="excluir-registro" data-rid="${x.id}" aria-label="Excluir registro">${I.x}</button></div><p>${esc(x.texto)}</p></li>`).join('')}</ul>` : vazio('Nenhum registro ainda.')}
      </article>
      <article class="cartao">
        <h2>Ficha individual</h2>
        ${C.ficha.map((f) => campoTexto({ rotulo: f.rotulo, valor: t.ficha[f.id], attrs: `data-root="tecnico" data-tid="${id}" data-bind="ficha.${f.id}"` })).join('')}
        <details class="dobravel"><summary>Competência × comprometimento</summary>${tabelaMatriz()}</details>
      </article>
      <div class="acoes-secundarias">
        <button class="btn" data-action="arquivar-tec" data-tid="${id}">${t.ativo ? 'Arquivar técnico' : 'Reativar técnico'}</button>
        <button class="btn perigo-texto" data-action="excluir-tec" data-tid="${id}">Excluir técnico e registros</button>
      </div>`;
  }

  /* ================= CONVERSAS ================= */
  function vConversas() {
    const sem = ['verde', 'amarelo', 'vermelho'].map((cor) => `
      <div class="semaforo s-${cor}">
        <h3><span class="luz"></span>${SEMAFORO[cor].titulo}</h3><p class="dica">${SEMAFORO[cor].sub}</p>
        <ul>${S.limites[cor].map((t, i) => `<li><span>${esc(t)}</span><button class="btn icone mini" data-action="limite-remover" data-cor="${cor}" data-i="${i}" aria-label="Remover">${I.x}</button></li>`).join('')}</ul>
        <div class="add-inline"><input type="text" id="lim-${cor}" maxlength="120" placeholder="Adicionar item" data-enter="limite-add" data-cor="${cor}"><button class="btn pequeno" data-action="limite-add" data-cor="${cor}">Adicionar</button></div>
      </div>`).join('');
    return `
      <section class="pagina-cabeca"><h1>Conversas e limites</h1><p>Apoio para orientar, cobrar, corrigir e reconhecer.</p></section>
      <article class="cartao">
        <h2>Semáforo de limites</h2>
        <p class="dica">Para a equipe saber até onde pode ir, sem receio. Ajuste conforme os protocolos do setor.</p>
        ${sem}
        <ul class="regras">${C.limitesRegras.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
        <button class="btn texto" data-action="limites-restaurar">Restaurar lista padrão</button>
      </article>
      <h2 class="secao">Modelos de fala</h2>
      ${C.modelosFala.map((m) => `<details class="cartao dobravel" id="m-${m.id}"><summary>${esc(m.titulo)}</summary><blockquote>${esc(m.texto)}</blockquote>${m.nota ? `<p class="dica">${esc(m.nota)}</p>` : ''}</details>`).join('')}
      <h2 class="secao">Estratégias práticas</h2>
      ${C.estrategias.map((e) => `<details class="cartao dobravel"><summary>${esc(e.titulo)}</summary><p>${esc(e.texto)}</p></details>`).join('')}
      <h2 class="secao">Referências</h2>
      <details class="cartao dobravel"><summary>Liderança situacional</summary>${tabelaSituacional()}</details>
      <details class="cartao dobravel"><summary>Competência × comprometimento</summary>${tabelaMatriz()}</details>
      <details class="cartao dobravel"><summary>Autoridade: formal, técnica e relacional</summary><ul class="regras"><li><strong>Formal:</strong> decorre da função e responsabilidades.</li><li><strong>Técnica:</strong> decorre do conhecimento e fundamentação das decisões.</li><li><strong>Relacional:</strong> decorre da confiança, justiça, respeito e coerência.</li></ul><p class="dica">Segurança profissional não significa saber tudo: consultar protocolos e pedir apoio quando necessário é conduta responsável.</p></details>`;
  }

  /* ================= EVOLUÇÃO ================= */
  function rotaEvolucao(a, b) {
    switch (a) {
      case 'pdi': return { html: vPDI(), titulo: 'PDI de 90 dias', voltar: '#/evolucao' };
      case 'autoavaliacao': return { html: vAutoavaliacao(), titulo: 'Autoavaliação', voltar: '#/evolucao' };
      case 'inseguranca': return { html: vInseguranca(), titulo: 'Investigação', voltar: '#/evolucao' };
      case 'diarios': return { html: vDiarios(), titulo: 'Diários', voltar: '#/evolucao' };
      case 'diario': return { html: vDiario(b), titulo: 'Diário do plantão', voltar: '#/evolucao/diarios' };
      case 'manifesto': return { html: vManifesto(), titulo: 'Manifesto', voltar: '#/evolucao' };
      default: return { html: vEvolucao(), titulo: 'Evolução' };
    }
  }
  function vEvolucao() {
    const enc = encerrados();
    const delegs = S.plantoes.flatMap((p) => p.delegacoes);
    const rondas = S.plantoes.flatMap((p) => p.rondas);
    const ultAval = [...S.autoavaliacoes].sort((a, b) => b.data.localeCompare(a.data))[0];
    const ultInv = [...S.investigacao].sort((a, b) => b.criadoEm.localeCompare(a.criadoEm))[0];
    const linkCartao = (href, titulo, txt) => `<a class="cartao link-cartao" href="${href}"><div><h2>${titulo}</h2><p class="dica">${txt}</p></div>${I.seta}</a>`;
    return `
      <section class="pagina-cabeca"><h1>Minha evolução</h1><p>Sua liderança ao longo do tempo. Autorrelato, não avaliação objetiva.</p></section>
      <article class="cartao"><h2>Sua prática</h2>
        <dl class="resumo-grade">
          <div><dt>Plantões encerrados</dt><dd>${enc.length}</dd></div>
          <div><dt>Briefings feitos</dt><dd>${S.plantoes.filter((p) => p.briefing.feito).length}</dd></div>
          <div><dt>Delegações feitas</dt><dd>${delegs.filter((d) => d.status === 'feito').length} de ${delegs.length}</dd></div>
          <div><dt>Rondas feitas</dt><dd>${rondas.filter((r) => r.feita).length} de ${rondas.length}</dd></div>
          <div><dt>Reconhecimentos</dt><dd>${S.registros.filter((r) => r.tipo === 'reconhecimento').length}</dd></div>
          <div><dt>Conversas individuais</dt><dd>${S.registros.filter((r) => r.tipo === 'conversa').length}</dd></div>
        </dl>
      </article>
      ${cartaoPDI(true)}
      ${linkCartao('#/evolucao/autoavaliacao', 'Autoavaliação mensal', ultAval ? 'Última em ' + fmtData(ultAval.data) : 'Nenhuma nota preenchida ainda. A primeira será seu ponto de partida.')}
      ${linkCartao('#/evolucao/inseguranca', 'Investigação da insegurança', ultInv ? 'Atualizada em ' + fmtData(ultInv.atualizadoEm || ultInv.criadoEm) : 'Pendente · 5 perguntas para refletir')}
      ${linkCartao('#/evolucao/diarios', 'Diários de plantão', enc.length ? plural(enc.length, 'plantão registrado', 'plantões registrados') : 'Os diários aparecem aqui ao encerrar cada plantão')}
      ${linkCartao('#/evolucao/manifesto', 'Manifesto e princípios', 'Sua identidade de liderança')}`;
  }
  function vPDI() {
    const s = semanaPDI();
    const atual = s && s.n && !s.concluido ? s.n : 0;
    const fases = [1, 2, 3].map((f) => `
      <article class="cartao">
        <p class="rotulo">Fase ${f}</p><h2>${esc(C.fases[f].nome)}</h2>
        <p class="dica">Resultado esperado (meta, não resultado atingido): ${esc(C.fases[f].resultado)}.</p>
        <ol class="semanas">${C.pdi.filter((w) => w.fase === f).map((w) => `<li class="${w.semana === atual ? 'atual' : ''}${atual && w.semana < atual ? ' passada' : ''}"><span class="sem-num">${w.semana}</span><div><p class="sem-tema">${esc(w.tema)}${w.semana === atual ? ' <span class="tag">esta semana</span>' : ''}</p><p class="dica">${esc(w.pratica)}</p></div></li>`).join('')}</ol>
      </article>`).join('');
    return `
      <section class="pagina-cabeca"><h1>PDI de 90 dias</h1><p>12 semanas em 3 fases. Proposta revisável.</p></section>
      <article class="cartao">
        <label class="campo"><span class="rot">Data de início do PDI</span><input type="date" data-root="config" data-bind="pdiInicio" data-rerender="1" value="${esc(S.config.pdiInicio)}"></label>
        <p class="dica">${s ? (s.antes ? `Começa em ${plural(s.faltam, 'dia', 'dias')}.` : s.concluido ? 'Ciclo concluído.' : `Hoje: semana ${s.n} de 12.`) : 'Ainda não foi definida uma data de início.'} A prática sugerida da semana aparece como foco no início de cada plantão.</p>
      </article>
      ${fases}
      <details class="cartao dobravel"><summary>Seis pilares do PDI</summary><ol class="regras">${C.pilares.map((p) => `<li><strong>${esc(p.titulo)}:</strong> ${esc(p.texto)}</li>`).join('')}</ol></details>`;
  }

  let rascunhoAval = null;
  function vAutoavaliacao() {
    const lista = [...S.autoavaliacoes].sort((a, b) => b.data.localeCompare(a.data) || b.criadoEm.localeCompare(a.criadoEm));
    if (rascunhoAval) {
      const ant = lista[0];
      return `
        <section class="pagina-cabeca"><h1>Nova autoavaliação</h1><p>0 = grande necessidade de desenvolvimento · 10 = consolidada. É autorrelato, não avaliação objetiva.</p></section>
        <article class="cartao"><label class="campo"><span class="rot">Data</span><input type="date" data-root="aval" data-bind="data" value="${esc(rascunhoAval.data)}"></label></article>
        ${C.competencias.map((c) => { const v = rascunhoAval.notas[c.id]; return `<article class="cartao comp"><div class="comp-cabeca"><span>${esc(c.nome)}</span><strong>${v ?? '—'}</strong></div><div class="notas" role="group" aria-label="${esc(c.nome)}">${Array.from({ length: 11 }, (_, n) => `<button type="button" class="${v === n ? 'on' : ''}" data-action="aval-nota" data-cid="${c.id}" data-n="${n}" aria-pressed="${v === n}">${n}</button>`).join('')}</div>${ant && ant.notas[c.id] != null ? `<p class="dica">Anterior: ${ant.notas[c.id]}</p>` : ''}</article>`; }).join('')}
        <article class="cartao">${campoTexto({ rotulo: 'Comentário (opcional)', valor: rascunhoAval.comentario, attrs: 'data-root="aval" data-bind="comentario"', linhas: 3 })}</article>
        <button class="btn primario grande bloco" data-action="aval-salvar">Salvar autoavaliação</button>
        <button class="btn texto bloco" data-action="aval-cancelar">Cancelar</button>`;
    }
    const [ult, prev] = lista;
    const barra = (c) => {
      const v = ult.notas[c.id], pv = prev ? prev.notas[c.id] : null;
      const delta = pv == null ? '' : v > pv ? `<span class="delta sobe">+${v - pv}</span>` : v < pv ? `<span class="delta desce">${v - pv}</span>` : '<span class="delta">=</span>';
      return `<div class="barra"><div class="barra-topo"><span>${esc(c.nome)}</span><span><strong>${v}</strong>${delta}</span></div><div class="trilho"><span class="preenche" style="width:${v * 10}%"></span>${pv != null ? `<span class="marca-ant" style="left:${pv * 10}%" title="Anterior: ${pv}"></span>` : ''}</div></div>`;
    };
    return `
      <section class="pagina-cabeca"><h1>Autoavaliação mensal</h1><p>10 competências, de 0 a 10. Compare mês a mês.</p></section>
      <button class="btn primario grande bloco" data-action="aval-nova">${I.mais} Nova autoavaliação</button>
      ${ult ? `<article class="cartao"><h2>Última · ${fmtData(ult.data)}</h2>${prev ? `<p class="dica">Comparada com ${fmtData(prev.data)} (traço = nota anterior).</p>` : '<p class="dica">Esta é a sua linha de base.</p>'}<div class="barras">${C.competencias.map(barra).join('')}</div>${ult.comentario ? `<p class="dica">${esc(ult.comentario)}</p>` : ''}</article>
      <article class="cartao"><h2>Histórico</h2><ul class="lista-simples">${lista.map((a) => `<li><span>${fmtData(a.data)}</span><button class="btn icone mini" data-action="aval-excluir" data-aid="${a.id}" aria-label="Excluir autoavaliação">${I.x}</button></li>`).join('')}</ul></article>`
        : `<article class="cartao vazio-cartao"><p>Nenhuma nota foi preenchida ainda. A primeira autoavaliação será o seu ponto de partida.</p></article>`}`;
  }

  function vInseguranca() {
    const lista = [...S.investigacao].sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));
    const atual = lista[0];
    const intro = `<section class="pagina-cabeca"><h1>Investigação da insegurança</h1><p>Uma reflexão para entender em que situações a insegurança aparece. Não é diagnóstico.</p></section>`;
    if (!atual) return `${intro}<article class="cartao"><ol class="regras">${C.investigacao.map((q) => `<li>${esc(q)}</li>`).join('')}</ol></article><button class="btn primario grande bloco" data-action="invest-comecar">Começar a responder</button>`;
    return `${intro}
      <article class="cartao"><p class="dica">Iniciada em ${fmtData(atual.criadoEm)}. Salva automaticamente.</p>
        ${C.investigacao.map((q, i) => campoTexto({ rotulo: `${i + 1}. ${q}`, valor: atual.respostas[i], attrs: `data-root="invest" data-iid="${atual.id}" data-bind="respostas.${i}"`, linhas: 3 })).join('')}
      </article>
      <button class="btn bloco" data-action="invest-nova">Responder de novo (guardar esta versão)</button>
      ${lista.slice(1).map((v) => `<details class="cartao dobravel"><summary>Versão de ${fmtData(v.criadoEm)}</summary>${C.investigacao.map((q, i) => `<div class="diario-item"><p class="pergunta">${esc(q)}</p><p>${esc(v.respostas[i] || '—')}</p></div>`).join('')}</details>`).join('')}`;
  }

  function vDiarios() {
    const enc = encerrados();
    return `
      <section class="pagina-cabeca"><h1>Diários de plantão</h1><p>Compare plantões, identifique evidências e ajuste a rota.</p></section>
      ${enc.length ? `<ul class="lista-tec">${enc.map((p) => { const r = p.fechamento.respostas || {}; const tags = [['q8', 'Voz/postura'], ['q4', 'Autonomia'], ['q7', 'Insegurança']].filter(([k]) => r[k] && r[k].opcao).map(([k, rot]) => `<span class="pill">${rot}: <b>${esc(r[k].opcao)}</b></span>`).join(''); return `<li><a class="tec-linha" href="#/evolucao/diario/${p.id}"><span class="avatar data">${fmtCurta(p.data)}</span><span class="tec-info"><span class="nome">${fmtSemana(p.data)} · ${p.inicio} · ${p.duracao}h</span><span class="meta">${esc(listaNatural(p.equipe.map(nomeTec)))}</span>${tags ? `<span class="radar">${tags}</span>` : ''}</span>${I.seta}</a></li>`; }).join('')}</ul>` : vazio('Nenhum plantão encerrado ainda.')}`;
  }
  function vDiario(id) {
    const p = plantaoPorId(id);
    if (!p) return vazio('Plantão não encontrado.');
    const est = C.checkin.find((c) => c.id === p.checkin.estado);
    const regs = regsPlantao(p).sort((a, b) => a.criadoEm.localeCompare(b.criadoEm));
    const ativo = plantaoAtivo();
    return `
      <section class="pagina-cabeca"><p class="sobre">${fmtSemana(p.data)}</p><h1>Plantão de ${fmtData(p.data)}</h1><p>${esc(p.inicio)} – ${fimHora(p)} · ${p.duracao}h · ${esc(listaNatural(p.equipe.map(nomeTec)))}</p></section>
      <article class="cartao"><h2>Resumo</h2>${resumoPlantao(p)}</article>
      <article class="cartao"><h2>Preparação</h2>
        <p><strong>Como cheguei:</strong> ${est ? esc(est.rotulo) : '—'}${p.checkin.nota ? ' · ' + esc(p.checkin.nota) : ''}</p>
        <p><strong>Foco:</strong> ${esc(p.foco || '—')}</p>
        ${p.meta ? `<p><strong>Meta:</strong> ${esc(p.meta)}${p.fechamento.metaStatus ? ` <span class="tag">${esc(p.fechamento.metaStatus)}</span>` : ''}${p.fechamento.metaComentario ? ' · ' + esc(p.fechamento.metaComentario) : ''}</p>` : ''}
      </article>
      <article class="cartao"><h2>Delegações</h2>${p.delegacoes.length ? `<ul class="lista-simples">${p.delegacoes.map((d) => `<li><span><strong>${esc(nomeTec(d.tecnicoId))}:</strong> ${esc(d.oque)}</span><span class="status st-${d.status}">${esc(rotStatus(d.status))}</span></li>`).join('')}</ul>` : vazio('Nenhuma delegação registrada.')}</article>
      <article class="cartao"><h2>Registros</h2>${regs.length ? `<ul class="linha-tempo">${regs.map((x) => `<li class="reg t-${x.tipo}"><div class="reg-topo"><span class="reg-tipo">${esc(rotTipo(x.tipo))}</span><span class="reg-data">${esc(nomeTec(x.tecnicoId))}</span></div><p>${esc(x.texto)}</p></li>`).join('')}</ul>` : vazio('Nenhum registro neste plantão.')}</article>
      <article class="cartao"><h2>Diário de liderança</h2>${C.diario.map((q) => itemDiario(p, q, true)).join('')}</article>
      <article class="cartao"><h2>Levado para o próximo plantão</h2>${(p.fechamento.levar || []).length ? `<ul class="regras">${p.fechamento.levar.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : vazio('Nada foi levado.')}</article>
      <div class="acoes-secundarias">
        ${p.etapa === 'encerrado' && !ativo ? `<button class="btn" data-action="reabrir-plantao" data-pid="${p.id}">Reabrir para editar</button>` : ''}
        <button class="btn perigo-texto" data-action="excluir-plantao" data-pid="${p.id}">Excluir plantão</button>
      </div>`;
  }
  function vManifesto() {
    return `
      <section class="pagina-cabeca"><h1>Manifesto pessoal de liderança</h1><p>Proposta revisável.</p></section>
      <article class="cartao manifesto">${C.manifesto.map((t) => `<p>${esc(t)}</p>`).join('')}<p class="citacao">${esc(C.proposito)}</p></article>
      <article class="cartao"><h2>Dez princípios pessoais</h2><ol class="regras">${C.principios.map((t) => `<li>${esc(t)}</li>`).join('')}</ol></article>
      <article class="cartao"><h2>Princípios orientadores</h2><ul class="regras">${C.principiosOrientadores.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></article>`;
  }

  /* ================= AJUSTES ================= */
  function vAjustes() {
    let instalar;
    if (instalado()) instalar = `<p class="ok-linha">${I.check}<span>O app já está instalado neste aparelho.</span></p>`;
    else if (promptInstalar) instalar = `<button class="btn primario" data-action="instalar">Instalar na tela inicial</button>`;
    else instalar = `
      <p><strong>iPhone (Safari):</strong> toque em Compartilhar <span aria-hidden="true">⬆︎</span> e depois em “Adicionar à Tela de Início”.</p>
      <p><strong>Android (Chrome):</strong> toque no menu <span aria-hidden="true">⋮</span> e depois em “Instalar app” ou “Adicionar à tela inicial”.</p>`;
    return `
      <section class="pagina-cabeca"><h1>Ajustes</h1></section>
      <article class="cartao">
        <label class="campo"><span class="rot">Seu nome</span><input type="text" maxlength="40" data-root="config" data-bind="nome" value="${esc(S.config.nome)}"></label>
        <div class="campo"><span class="rot">Aparência</span><div class="segmentado">${[['auto', 'Automática'], ['claro', 'Clara'], ['escuro', 'Escura']].map(([v, r]) => chip(r, S.config.tema === v, `data-action="set" data-root="config" data-path="tema" data-value="${v}"`)).join('')}</div><span class="dica">A escura ajuda nos plantões noturnos.</span></div>
      </article>
      <article class="cartao"><h2>Instalar no celular</h2>${instalar}</article>
      <article class="cartao">
        <h2>Backup</h2>
        <p>Seus dados ficam só neste celular. Se trocar de aparelho ou limpar os dados do navegador, eles se perdem. Exporte um backup com frequência e guarde em um local só seu.</p>
        <p class="dica">Último backup: ${S.config.ultimoBackup ? fmtData(S.config.ultimoBackup) : 'nunca'}.</p>
        <div class="botoes-linha">
          <button class="btn primario" data-action="exportar">Exportar backup</button>
          <label class="btn">Importar backup<input type="file" accept="application/json,.json" data-onchange="importar" hidden></label>
        </div>
      </article>
      <article class="cartao">
        <h2>Privacidade e limites</h2>
        <ul class="regras">
          <li>Uso pessoal: só você usa este app.</li>
          <li>Nada é enviado para a internet; os dados ficam no armazenamento deste navegador.</li>
          <li>Não registre nomes de pacientes nem dados clínicos.</li>
          <li>Registre fatos observáveis, não rótulos. O app não substitui avaliação institucional, passagem de plantão nem registros oficiais.</li>
        </ul>
      </article>
      <article class="cartao perigo-cartao">
        <h2>Apagar todos os dados</h2><p class="dica">Remove plantões, equipe, registros e avaliações deste aparelho.</p>
        <button class="btn perigo" data-action="apagar-tudo">Apagar tudo</button>
      </article>
      <p class="rodape">Rota do Plantão · versão ${VERSAO}</p>`;
  }

  function vBoasVindas() {
    return `
      <section class="boas-vindas">
        <div class="marca">${LOGO}</div>
        <h1>Rota do Plantão</h1>
        <p class="sub">Seu apoio diário para direcionar a equipe, delegar, inspecionar e ajustar a rota.</p>
        <ol class="passos-intro">
          <li><span class="num">1</span><div><strong>Preparar</strong><p>Como você chega e qual é o foco de liderança do dia.</p></div></li>
          <li><span class="num">2</span><div><strong>Briefing</strong><p>5 minutos guiados com a equipe.</p></div></li>
          <li><span class="num">3</span><div><strong>Delegar e inspecionar</strong><p>O que cada um faz e quando você confere.</p></div></li>
          <li><span class="num">4</span><div><strong>Fechar</strong><p>Diário curto e ajuste de rota para o próximo plantão.</p></div></li>
        </ol>
        <article class="cartao">
          <label class="campo"><span class="rot">Como você quer ser chamada?</span><input type="text" id="ob-nome" maxlength="40" placeholder="Seu nome" autocomplete="given-name"></label>
          <label class="campo"><span class="rot">Início do PDI de 90 dias (opcional)</span><input type="date" id="ob-pdi"></label>
        </article>
        <div class="aviso"><strong>Privado e só seu.</strong> Tudo fica salvo apenas neste celular. Não registre nomes de pacientes nem dados clínicos.</div>
        <button class="btn primario grande bloco" data-action="comecar">Começar</button>
      </section>`;
  }

  /* ================= roteamento e render ================= */
  const rota = () => (location.hash.replace(/^#\/?/, '') || 'hoje').split('/');
  let rotaAnterior = '';
  function aplicarTema() {
    const t = S.config.tema;
    document.documentElement.dataset.tema = t;
    const escuro = t === 'escuro' || (t === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', escuro ? '#0E1719' : '#F5F3EE');
  }
  function render() {
    aplicarTema();
    const partes = rota();
    const [r, a, b] = partes;
    const chave = partes.join('/');
    let res;
    if (!S.config.onboarding) {
      res = { html: vBoasVindas(), titulo: '' };
      document.body.classList.add('sem-nav');
    } else {
      document.body.classList.remove('sem-nav');
      switch (r) {
        case 'equipe': res = a ? { html: vTecnico(a), titulo: 'Ficha do técnico', voltar: '#/equipe' } : { html: vEquipe(), titulo: 'Equipe' }; break;
        case 'conversas': res = { html: vConversas(), titulo: 'Conversas e limites' }; break;
        case 'evolucao': res = rotaEvolucao(a, b); break;
        case 'ajustes': res = { html: vAjustes(), titulo: 'Ajustes', voltar: '#/hoje' }; break;
        default: res = rotaHoje(a);
      }
    }
    $('#topo').innerHTML = S.config.onboarding ? cabecalho(res.titulo, res.voltar) : '';
    $('#main').innerHTML = res.html;
    $$('#main textarea').forEach(autoAltura);
    $$('#nav a').forEach((el) => { const on = el.dataset.nav === r || (r === 'hoje' && el.dataset.nav === 'hoje'); el.classList.toggle('on', on); if (on) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current'); });
    if (chave !== rotaAnterior) { window.scrollTo(0, 0); rotaAnterior = chave; }
    if (r === 'conversas' && a) {
      const d = document.getElementById('m-' + a);
      if (d) { d.open = true; setTimeout(() => d.scrollIntoView({ block: 'center', behavior: 'smooth' }), 60); }
    }
    garantirTicker();
  }
  function ir(href) { if (location.hash === href) render(); else location.hash = href; }
  window.addEventListener('hashchange', render);
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  /* ================= relógio (briefing e rondas) ================= */
  let ticker = null, ultimoMinuto = null;
  function garantirTicker() {
    const precisa = !!($('#timer') || $('#prox-ronda'));
    if (precisa && !ticker) ticker = setInterval(tick, 500);
    if (!precisa && ticker) { clearInterval(ticker); ticker = null; }
    if (precisa) tick();
  }
  const tempoBriefing = (b) => (b.acumulado || 0) + (b.inicio ? (Date.now() - b.inicio) / 1000 : 0);
  function tick() {
    const p = plantaoAtivo();
    if (!p) return;
    const el = $('#timer');
    if (el) {
      const t = tempoBriefing(p.briefing);
      const resta = 300 - t;
      el.textContent = resta >= 0 ? fmtMS(Math.ceil(resta)) : '+' + fmtMS(-resta);
      el.classList.toggle('extra', resta < 0);
      $$('.timer-barra span').forEach((s, i) => s.style.setProperty('--fill', Math.max(0, Math.min(1, (t - i * 60) / 60))));
      const bloco = Math.min(4, Math.floor(t / 60));
      const ativo = !!p.briefing.inicio || t > 0;
      const et = $('#timer-etapa');
      if (et && ativo) et.textContent = resta >= 0 ? `${C.briefing[bloco].min} min · ${C.briefing[bloco].etapa}` : 'Tempo esgotado: confirme o alinhamento e encerre';
      $$('.roteiro > li').forEach((li, i) => li.classList.toggle('atual', ativo && resta >= 0 && i === bloco));
      if (p.briefing.inicio) {
        const m = Math.floor(t / 60);
        if (ultimoMinuto !== null && m !== ultimoMinuto && m <= 5 && navigator.vibrate) navigator.vibrate(m === 5 ? [150, 80, 150] : 90);
        ultimoMinuto = m;
      }
    }
    const pr = $('#prox-ronda');
    if (pr) pr.textContent = textoProxima(p);
  }

  /* ================= sheet, confirmação e toast ================= */
  let aoFecharSheet = null, resolverConfirmar = null;
  function abrirSheet(html, aoFechar) {
    const s = $('#sheet');
    $('.sheet-conteudo', s).innerHTML = html;
    s.hidden = false;
    void s.offsetWidth; // força o layout para a transição começar já aberta
    s.classList.add('aberto');
    document.body.classList.add('travado');
    aoFecharSheet = aoFechar || null;
    $$('textarea', s).forEach(autoAltura);
    const f = $('[autofocus]', s);
    if (f) f.focus({ preventScroll: true }); // síncrono: no iPhone o teclado só abre dentro do toque
  }
  function fecharSheet() {
    const s = $('#sheet');
    if (s.hidden) return;
    s.classList.remove('aberto');
    s.hidden = true;
    document.body.classList.remove('travado');
    const cb = aoFecharSheet; aoFecharSheet = null;
    if (resolverConfirmar) { const r = resolverConfirmar; resolverConfirmar = null; r(false); }
    if (cb) cb();
  }
  function confirmar(msg, { ok = 'Confirmar', perigo = false, detalhe = '' } = {}) {
    return new Promise((res) => {
      abrirSheet(`<h2>${esc(msg)}</h2>${detalhe ? `<p class="dica">${esc(detalhe)}</p>` : ''}<div class="sheet-acoes"><button class="btn ${perigo ? 'perigo' : 'primario'} bloco" data-action="confirmar-ok">${esc(ok)}</button><button class="btn texto bloco" data-action="fechar-sheet">Cancelar</button></div>`);
      resolverConfirmar = res;
    });
  }
  let toastTimer = null, toastAcao = null;
  function toast(msg, acao) {
    const t = $('#toast');
    t.innerHTML = `<span>${esc(msg)}</span>${acao ? `<button class="btn texto" data-action="toast-acao">${esc(acao.rotulo)}</button>` : ''}`;
    toastAcao = acao ? acao.fn : null;
    t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('on'), acao ? 12000 : 2600);
  }
  function autoAltura(el) { el.style.height = 'auto'; el.style.height = el.scrollHeight + 2 + 'px'; }

  /* ================= vínculo de campos ================= */
  function raiz(ds) {
    switch (ds.root) {
      case 'plantao': return plantaoPorId(ds.pid);
      case 'tecnico': return tec(ds.tid);
      case 'config': return S.config;
      case 'deleg': { const p = plantaoPorId(ds.pid); return p && p.delegacoes.find((d) => d.id === ds.did); }
      case 'pend': { const p = plantaoPorId(ds.pid); return p && p.pendencias[Number(ds.idx)]; }
      case 'invest': return S.investigacao.find((x) => x.id === ds.iid);
      case 'rascunho': return rascunho;
      case 'aval': return rascunhoAval;
      default: return null;
    }
  }
  function setPath(obj, path, val) {
    const ks = path.split('.');
    let o = obj;
    for (let i = 0; i < ks.length - 1; i++) { if (o[ks[i]] == null || typeof o[ks[i]] !== 'object') o[ks[i]] = {}; o = o[ks[i]]; }
    o[ks[ks.length - 1]] = val;
  }
  const getPath = (obj, path) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
  function aplicarBind(el) {
    const alvo = raiz(el.dataset);
    if (!alvo) return;
    setPath(alvo, el.dataset.bind, el.type === 'checkbox' ? el.checked : el.value);
    if (el.dataset.root === 'invest') alvo.atualizadoEm = agoraISO();
    if (el.dataset.root !== 'rascunho' && el.dataset.root !== 'aval') salvar();
  }

  /* ================= ações ================= */
  const A = {};
  A.ir = (ds) => ir(ds.href);
  A['fechar-sheet'] = () => fecharSheet();
  A['confirmar-ok'] = () => { const r = resolverConfirmar; resolverConfirmar = null; fecharSheet(); if (r) r(true); };
  A['toast-acao'] = () => { $('#toast').classList.remove('on'); if (toastAcao) toastAcao(); };
  A.set = (ds) => {
    const alvo = raiz(ds); if (!alvo) return;
    let v = ds.num ? Number(ds.value) : ds.value;
    if (ds.toggle && getPath(alvo, ds.path) === v) v = '';
    setPath(alvo, ds.path, v);
    if (ds.root !== 'rascunho') salvar();
    render();
  };
  A.toggle = (ds) => { const alvo = raiz(ds); if (!alvo) return; setPath(alvo, ds.path, !getPath(alvo, ds.path)); salvar(); render(); };

  A.comecar = () => {
    S.config.nome = $('#ob-nome').value.trim();
    S.config.pdiInicio = $('#ob-pdi').value || '';
    S.config.onboarding = true;
    salvar(true); pedirPersistencia();
    rotaAnterior = '';
    ir('#/hoje');
  };

  // equipe no rascunho do plantão
  function criarTecnico(nome) {
    const existente = S.tecnicos.find((t) => t.nome.trim().toLowerCase() === nome.toLowerCase());
    if (existente) { if (!existente.ativo) existente.ativo = true; return { t: existente, novo: false }; }
    const t = { id: uid(), nome, ativo: true, criadoEm: agoraISO(), ficha: {} };
    S.tecnicos.push(t);
    return { t, novo: true };
  }
  A['toggle-equipe'] = (ds) => {
    const eq = rascunho.equipe; const i = eq.indexOf(ds.tid);
    if (i >= 0) eq.splice(i, 1);
    else if (eq.length >= 5) { toast('A equipe do plantão tem 5 técnicos. Desmarque alguém primeiro.'); return; }
    else eq.push(ds.tid);
    render();
  };
  A['usar-ultima-equipe'] = () => { const u = ultimoPlantao(); if (!u) return; rascunho.equipe = u.equipe.filter((id) => tec(id) && tec(id).ativo).slice(0, 5); render(); };
  A['add-tec-rascunho'] = () => {
    const inp = $('#novo-tec'); const nome = inp.value.trim(); if (!nome) { inp.focus(); return; }
    const { t, novo } = criarTecnico(nome); salvar();
    if (!rascunho.equipe.includes(t.id)) { if (rascunho.equipe.length < 5) rascunho.equipe.push(t.id); else toast(`${t.nome} foi cadastrado, mas a equipe já tem 5.`); }
    if (!novo) toast(`${t.nome} já estava cadastrado.`);
    render(); const n = $('#novo-tec'); if (n) n.focus({ preventScroll: true });
  };
  A['salvar-plantao'] = async () => {
    const r = rascunho;
    if (!r.data || !r.inicio) { toast('Informe data e horário de início.'); return; }
    if (!r.equipe.length) { toast('Selecione a equipe do plantão.'); return; }
    if (r.equipe.length < 5 && !(await confirmar(`A equipe tem ${r.equipe.length} de 5 técnicos. Continuar assim?`, { ok: 'Continuar' }))) return;
    if (r.modo === 'editar') {
      const p = plantaoPorId(r.pid); if (!p) return;
      const removidos = p.equipe.filter((id) => !r.equipe.includes(id));
      const comDeleg = removidos.filter((id) => p.delegacoes.some((d) => d.tecnicoId === id));
      if (comDeleg.length && !(await confirmar('Remover da equipe?', { ok: 'Remover', perigo: true, detalhe: `As delegações de ${listaNatural(comDeleg.map(nomeTec))} neste plantão serão excluídas.` }))) return;
      p.delegacoes = p.delegacoes.filter((d) => r.equipe.includes(d.tecnicoId));
      if (p.duracao !== r.duracao && !p.rondas.some((x) => x.feita)) {
        const novas = rondasPadrao(r.duracao);
        p.delegacoes.forEach((d) => { const i = p.rondas.findIndex((x) => x.id === d.rondaId); d.rondaId = i >= 0 ? (novas[Math.min(i, novas.length - 1)] || {}).id || '' : d.rondaId; });
        p.rondas = novas;
      }
      Object.assign(p, { data: r.data, inicio: r.inicio, duracao: r.duracao, equipe: [...r.equipe] });
      salvar(); rascunho = null; toast('Plantão atualizado.'); ir('#/hoje/' + p.etapa);
      return;
    }
    const ult = ultimoEncerrado();
    const foco = focoPadrao(r.data);
    const p = {
      id: uid(), data: r.data, inicio: r.inicio, duracao: r.duracao, equipe: [...r.equipe], etapa: 'preparar', criadoEm: agoraISO(),
      checkin: { estado: '', nota: '' }, foco: foco.texto, focoOrigem: foco.origem,
      pendencias: ult && ult.fechamento.levar ? ult.fechamento.levar.map((t) => ({ texto: t, resolvida: false })) : [],
      ajusteAnterior: ult ? (((ult.fechamento.respostas || {}).q11 || {}).texto || '') : '',
      briefing: { blocos: [false, false, false, false, false], feito: false, acumulado: 0, inicio: null },
      meta: '', rondas: rondasPadrao(r.duracao), delegacoes: [],
      conversa: { tecnicoId: '', feita: false, nota: '' },
      fechamento: { metaStatus: '', metaComentario: '', respostas: {}, levarSel: {}, extras: [], levar: [] }
    };
    S.plantoes.push(p); salvar(true); pedirPersistencia(); rascunho = null;
    ir('#/hoje/preparar');
  };
  A['excluir-plantao'] = async (ds) => {
    const p = plantaoPorId(ds.pid); if (!p) return;
    const n = regsPlantao(p).length;
    if (!(await confirmar('Excluir este plantão?', { ok: 'Excluir', perigo: true, detalhe: n ? `${plural(n, 'registro feito', 'registros feitos')} nele também ${n === 1 ? 'será excluído' : 'serão excluídos'} das fichas. Não dá para desfazer.` : 'Não dá para desfazer.' }))) return;
    S.plantoes = S.plantoes.filter((x) => x.id !== p.id);
    S.registros = S.registros.filter((x) => x.plantaoId !== p.id);
    salvar(true); rascunho = null; toast('Plantão excluído.'); ir('#/hoje');
  };
  A['reabrir-plantao'] = (ds) => {
    if (plantaoAtivo()) { toast('Encerre o plantão em andamento antes.'); return; }
    const p = plantaoPorId(ds.pid); if (!p) return;
    p.etapa = 'fechar'; delete p.encerradoEm; salvar(); ir('#/hoje/fechar');
  };

  A.etapa = (ds) => {
    const p = plantaoPorId(ds.pid); if (!p) return;
    if (ETAPAS.indexOf(ds.etapa) > ETAPAS.indexOf(p.etapa)) p.etapa = ds.etapa;
    salvar(); ir('#/hoje/' + ds.etapa);
  };

  // briefing
  A.timer = (ds) => {
    const p = plantaoPorId(ds.pid); const b = p.briefing;
    if (ds.op === 'toggle') {
      if (b.inicio) { b.acumulado += (Date.now() - b.inicio) / 1000; b.inicio = null; }
      else { b.inicio = Date.now(); ultimoMinuto = Math.floor(b.acumulado / 60); }
    } else { b.inicio = null; b.acumulado = 0; ultimoMinuto = null; }
    salvar(); render();
  };
  A.bloco = (ds, el) => {
    const p = plantaoPorId(ds.pid); const i = Number(ds.i);
    p.briefing.blocos[i] = !p.briefing.blocos[i]; salvar();
    el.classList.toggle('on', p.briefing.blocos[i]); el.setAttribute('aria-pressed', String(p.briefing.blocos[i]));
  };
  A['briefing-feito'] = (ds) => {
    const p = plantaoPorId(ds.pid); const b = p.briefing;
    if (b.inicio) { b.acumulado += (Date.now() - b.inicio) / 1000; b.inicio = null; }
    b.feito = true;
    if (ETAPAS.indexOf(p.etapa) < 2) p.etapa = 'plantao';
    salvar(); ir('#/hoje/plantao');
  };
  A['ronda-add'] = (ds) => {
    const p = plantaoPorId(ds.pid); const lim = p.duracao * 60 - 10;
    let m = p.rondas.length ? Math.min(Math.max(...p.rondas.map((r) => r.min)) + 60, lim) : 60;
    while (p.rondas.some((r) => r.min === m)) m = Math.max(0, m - 15);
    p.rondas.push({ id: uid(), min: m, feita: false }); p.rondas.sort((a, b) => a.min - b.min);
    salvar(); render();
  };
  A['ronda-remover'] = (ds) => {
    const p = plantaoPorId(ds.pid);
    p.rondas = p.rondas.filter((r) => r.id !== ds.rid);
    p.delegacoes.forEach((d) => { if (d.rondaId === ds.rid) d.rondaId = ''; });
    salvar(); render();
  };
  A['ronda-hora'] = (ds, el) => {
    const p = plantaoPorId(ds.pid); const r = p && p.rondas.find((x) => x.id === ds.rid);
    if (!r || !el.value) return;
    const off = (hm2min(el.value) - hm2min(p.inicio) + 1440) % 1440;
    if (off > p.duracao * 60) toast('Esse horário fica fora do plantão.');
    r.min = off; p.rondas.sort((a, b) => a.min - b.min);
    salvar(); render();
  };

  // rondas e status
  A['abrir-ronda'] = (ds) => {
    const p = plantaoPorId(ds.pid); const r = p.rondas.find((x) => x.id === ds.rid); if (!r) return;
    const delegs = p.delegacoes.filter((d) => d.rondaId === r.id);
    abrirSheet(`
      <h2>Ronda das ${horaRonda(p, r)}</h2>
      <p class="dica">Inspecione o que foi combinado. Inspecionar não é refazer: se algo não foi feito, investigue antes de cobrar.</p>
      ${delegs.length ? `<ul class="ronda-lista">${delegs.map((d) => `<li><p><strong>${esc(nomeTec(d.tecnicoId))}</strong> · ${esc(d.oque)}</p><div class="chips">${C.statusDelegacao.map((s) => chip(s.rotulo, d.status === s.id, `data-action="ronda-status" data-pid="${p.id}" data-did="${d.id}" data-value="${s.id}"`, 'st-' + s.id)).join('')}</div></li>`).join('')}</ul>` : vazio('Nenhuma atividade marcada para esta ronda. Ao delegar, escolha o horário em que vai conferir.')}
      <div class="sheet-acoes"><button class="btn primario bloco" data-action="concluir-ronda" data-pid="${p.id}" data-rid="${r.id}">${r.feita ? 'Reabrir ronda' : 'Concluir ronda'}</button><button class="btn texto bloco" data-action="fechar-sheet">Fechar</button></div>`, render);
  };
  A['ronda-status'] = (ds, el) => {
    const p = plantaoPorId(ds.pid); const d = p.delegacoes.find((x) => x.id === ds.did); if (!d) return;
    d.status = ds.value; salvar();
    $$('.chip', el.parentElement).forEach((c) => c.classList.toggle('on', c === el));
  };
  A['concluir-ronda'] = (ds) => {
    const p = plantaoPorId(ds.pid); const r = p.rondas.find((x) => x.id === ds.rid);
    r.feita = !r.feita; salvar(); fecharSheet(); toast(r.feita ? 'Ronda concluída.' : 'Ronda reaberta.');
  };
  A['status-deleg'] = (ds) => {
    const p = plantaoPorId(ds.pid); const d = p.delegacoes.find((x) => x.id === ds.did); if (!d) return;
    abrirSheet(`
      <h2>${esc(d.oque)}</h2><p class="dica">${esc(nomeTec(d.tecnicoId))}</p>
      <div class="lista-status">${C.statusDelegacao.map((s) => `<button type="button" class="status-opcao st-${s.id}${d.status === s.id ? ' on' : ''}" data-action="definir-status" data-pid="${p.id}" data-did="${d.id}" data-value="${s.id}">${esc(s.rotulo)}</button>`).join('')}</div>
      <label class="campo"><span class="rot">Nota (opcional)</span><textarea rows="2" data-root="deleg" data-pid="${p.id}" data-did="${d.id}" data-bind="nota">${esc(d.nota)}</textarea></label>
      <div class="sheet-acoes"><button class="btn texto bloco" data-action="fechar-sheet">Fechar</button></div>`, render);
  };
  A['definir-status'] = (ds) => {
    const p = plantaoPorId(ds.pid); const d = p.delegacoes.find((x) => x.id === ds.did); if (!d) return;
    d.status = ds.value; salvar(); fecharSheet();
  };

  // delegação
  function sheetDeleg(p, tid, d) {
    const prox = proximaRonda(p);
    const rondaSel = d ? d.rondaId : prox ? prox.r.id : (p.rondas[0] || {}).id;
    const nivelSel = d ? d.nivel : 'delegar';
    abrirSheet(`
      <h2>${d ? 'Editar delegação' : 'Delegar'} · ${esc(nomeTec(tid))}</h2>
      <label class="campo"><span class="rot">O quê</span><textarea id="d-oque" rows="2" maxlength="200" ${d ? '' : 'autofocus'} placeholder="Ex.: acompanhar o retorno da farmácia central">${esc(d ? d.oque : '')}</textarea><span class="dica">Sem nome de paciente ou dado clínico.</span></label>
      <label class="campo"><span class="rot">Como <span class="opcional">opcional</span></span><input type="text" id="d-como" maxlength="160" value="${esc(d ? d.como : '')}" placeholder="Orientação combinada"></label>
      <div class="campo"><span class="rot">Quando confiro</span><div class="chips" id="d-ronda">${p.rondas.map((r) => chip(horaRonda(p, r), r.id === rondaSel, `data-action="sheet-chip" data-value="${r.id}" data-opcional="1"`)).join('') || '<span class="dica">Sem rondas. Adicione no briefing.</span>'}</div></div>
      <div class="campo"><span class="rot">Nível de acompanhamento</span><div class="chips" id="d-nivel">${C.niveis.map((n) => chip(n.rotulo, n.id === nivelSel, `data-action="sheet-chip" data-value="${n.id}"`)).join('')}</div><span class="dica" id="d-nivel-desc">${esc((C.niveis.find((n) => n.id === nivelSel) || {}).desc || '')}</span></div>
      <label class="campo"><span class="rot">Quando me comunicar <span class="opcional">opcional</span></span><input type="text" id="d-comunicar" maxlength="160" value="${esc(d ? d.comunicar : '')}" placeholder="Ex.: se houver qualquer atraso"></label>
      <div class="sheet-acoes">
        <button class="btn primario bloco" data-action="salvar-deleg" data-pid="${p.id}" data-tid="${tid}" data-did="${d ? d.id : ''}">Salvar</button>
        ${d ? `<button class="btn perigo-texto bloco" data-action="excluir-deleg" data-pid="${p.id}" data-did="${d.id}">Excluir delegação</button>` : ''}
        <button class="btn texto bloco" data-action="fechar-sheet">Cancelar</button>
      </div>`);
  }
  A.delegar = (ds) => { const p = plantaoPorId(ds.pid); if (p) sheetDeleg(p, ds.tid, null); };
  A['editar-deleg'] = (ds) => { const p = plantaoPorId(ds.pid); const d = p && p.delegacoes.find((x) => x.id === ds.did); if (d) sheetDeleg(p, d.tecnicoId, d); };
  A['sheet-chip'] = (ds, el) => {
    const grupo = el.closest('.chips'); const jaOn = el.classList.contains('on');
    $$('.chip', grupo).forEach((c) => c.classList.remove('on'));
    if (!(jaOn && ds.opcional)) el.classList.add('on');
    if (grupo.id === 'd-nivel') { const n = C.niveis.find((x) => x.id === ds.value); $('#d-nivel-desc').textContent = n ? n.desc : ''; }
    if (grupo.id === 'r-tipo') { $('#r-dica').innerHTML = dicaRegistro(ds.value); $('#r-texto').placeholder = placeholderRegistro(ds.value); }
  };
  A['salvar-deleg'] = (ds) => {
    const p = plantaoPorId(ds.pid); if (!p) return;
    const oque = $('#d-oque').value.trim();
    if (!oque) { toast('Descreva a atividade delegada.'); $('#d-oque').focus(); return; }
    const on = (id) => { const c = $(`#${id} .chip.on`); return c ? c.dataset.value : ''; };
    const dados = { oque, como: $('#d-como').value.trim(), comunicar: $('#d-comunicar').value.trim(), rondaId: on('d-ronda'), nivel: on('d-nivel') || 'delegar' };
    if (ds.did) Object.assign(p.delegacoes.find((d) => d.id === ds.did), dados);
    else p.delegacoes.push(Object.assign({ id: uid(), tecnicoId: ds.tid, status: 'combinado', nota: '', criadoEm: agoraISO() }, dados));
    salvar(); fecharSheet(); render(); toast(ds.did ? 'Delegação atualizada.' : 'Delegação registrada.');
  };
  A['excluir-deleg'] = (ds) => {
    const p = plantaoPorId(ds.pid); p.delegacoes = p.delegacoes.filter((d) => d.id !== ds.did);
    salvar(); fecharSheet(); render(); toast('Delegação excluída.');
  };

  // registros
  function dicaRegistro(tipo) {
    if (tipo === 'reconhecimento') return '<strong>Reconhecer:</strong> descreva o comportamento específico e o impacto, sem comparações entre profissionais. Use somente quando sustentado por comportamento observado, e diga também à pessoa.';
    if (tipo === 'orientacao') return '<strong>Orientar ou corrigir:</strong> ensinar e demonstrar quando necessário, orientar a correção, avaliar competência e promover autonomia. Não assumir repetidamente a tarefa alheia.';
    if (tipo === 'conversa') return '<strong>Conversa individual:</strong> registre o que a pessoa contou sobre como trabalha melhor, dificuldades e interesses.';
    return '<strong>Observar:</strong> descreva comportamentos e atividades concretas, com contexto. Evite rótulos fixos.';
  }
  function placeholderRegistro(tipo) {
    return { reconhecimento: 'Ex.: antecipou a solicitação à farmácia e avisou a equipe', orientacao: 'Ex.: orientei como comunicar atrasos de exame', conversa: 'Ex.: prefere orientações diretas e por escrito', observacao: 'Ex.: ajudou uma colega a organizar materiais no horário de pico' }[tipo] || '';
  }
  A.registrar = (ds) => {
    const t = tec(ds.tid); if (!t) return;
    const tipo = ds.tipo || 'observacao';
    abrirSheet(`
      <h2>Registro · ${esc(t.nome)}</h2>
      <div class="chips" id="r-tipo">${C.tiposRegistro.map((x) => chip(x.rotulo, x.id === tipo, `data-action="sheet-chip" data-value="${x.id}"`)).join('')}</div>
      <div class="aviso" id="r-dica">${dicaRegistro(tipo)}</div>
      <label class="campo"><span class="rot">O que aconteceu</span><textarea id="r-texto" rows="3" maxlength="600" autofocus placeholder="${esc(placeholderRegistro(tipo))}"></textarea><span class="dica">Sem nome de paciente ou dado clínico.</span></label>
      <div class="sheet-acoes"><button class="btn primario bloco" data-action="salvar-registro" data-tid="${t.id}" data-pid="${ds.pid || ''}" data-did="${ds.did || ''}">Salvar</button><button class="btn texto bloco" data-action="fechar-sheet">Cancelar</button></div>`);
  };
  A['salvar-registro'] = (ds) => {
    const c = $('#r-tipo .chip.on'); const tipo = c ? c.dataset.value : 'observacao';
    const texto = $('#r-texto').value.trim();
    if (!texto) { toast('Escreva o registro.'); $('#r-texto').focus(); return; }
    const p = ds.pid ? plantaoPorId(ds.pid) : null;
    S.registros.push({ id: uid(), tecnicoId: ds.tid, plantaoId: p ? p.id : null, data: p ? p.data : isoDia(), criadoEm: agoraISO(), tipo, texto });
    if (p && ds.did && tipo === 'reconhecimento') { const d = p.delegacoes.find((x) => x.id === ds.did); if (d) d.reconhecido = true; }
    salvar(); fecharSheet(); render(); toast('Registro salvo na ficha.');
  };
  A['excluir-registro'] = async (ds) => {
    if (!(await confirmar('Excluir este registro?', { ok: 'Excluir', perigo: true }))) return;
    S.registros = S.registros.filter((r) => r.id !== ds.rid); salvar(); render();
  };

  // conversa individual
  A['conversa-tec'] = (ds, el) => { const p = plantaoPorId(ds.pid); p.conversa.tecnicoId = el.value; salvar(); render(); };
  A['conversa-registrar'] = (ds) => {
    const p = plantaoPorId(ds.pid); const texto = (p.conversa.nota || '').trim();
    if (!texto) { toast('Anote ao menos uma percepção da conversa.'); return; }
    S.registros.push({ id: uid(), tecnicoId: ds.tid, plantaoId: p.id, data: p.data, criadoEm: agoraISO(), tipo: 'conversa', texto });
    p.conversa = { tecnicoId: ds.tid, feita: true, nota: '' };
    salvar(); render(); toast('Conversa registrada na ficha.');
  };
  A['conversa-nova'] = (ds) => { const p = plantaoPorId(ds.pid); p.conversa = { tecnicoId: '', feita: false, nota: '' }; salvar(); render(); };

  // fechamento
  A['levar-toggle'] = (ds) => { const p = plantaoPorId(ds.pid); p.fechamento.levarSel[ds.key] = !levarMarcado(p, ds.key); salvar(); render(); };
  A['add-extra'] = (ds) => {
    const inp = $('#extra-pend'); const t = inp.value.trim(); if (!t) { inp.focus(); return; }
    const p = plantaoPorId(ds.pid); (p.fechamento.extras = p.fechamento.extras || []).push(t); salvar(); render();
  };
  A.encerrar = async (ds) => {
    const p = plantaoPorId(ds.pid); if (!p) return;
    if (!(await confirmar('Encerrar o plantão?', { ok: 'Encerrar', detalhe: 'O diário fica guardado em Evolução e as pendências marcadas vão para o próximo plantão.' }))) return;
    const b = p.briefing; if (b.inicio) { b.acumulado += (Date.now() - b.inicio) / 1000; b.inicio = null; }
    p.fechamento.levar = itensLevar(p).filter((it) => levarMarcado(p, it.key)).map((it) => it.texto);
    p.etapa = 'encerrado'; p.encerradoEm = agoraISO();
    salvar(true); toast('Plantão encerrado. Bom descanso!'); ir('#/hoje');
  };

  // equipe
  A['add-tec'] = () => {
    const inp = $('#novo-tec-eq'); const nome = inp.value.trim(); if (!nome) { inp.focus(); return; }
    const { t, novo } = criarTecnico(nome); salvar(); render();
    toast(novo ? `${t.nome} adicionado à equipe.` : `${t.nome} já estava cadastrado.`);
  };
  A['arquivar-tec'] = (ds) => {
    const t = tec(ds.tid); const p = plantaoAtivo();
    if (t.ativo && p && p.equipe.includes(t.id)) { toast('Está na equipe do plantão em andamento.'); return; }
    t.ativo = !t.ativo; salvar(); render(); toast(t.ativo ? 'Técnico reativado.' : 'Técnico arquivado. O histórico foi mantido.');
  };
  A['excluir-tec'] = async (ds) => {
    const t = tec(ds.tid); const p = plantaoAtivo();
    if (p && p.equipe.includes(t.id)) { toast('Está na equipe do plantão em andamento.'); return; }
    const n = S.registros.filter((r) => r.tecnicoId === t.id).length;
    if (!(await confirmar(`Excluir ${t.nome}?`, { ok: 'Excluir', perigo: true, detalhe: `A ficha e ${plural(n, 'registro', 'registros')} serão apagados. Para guardar o histórico, prefira arquivar.` }))) return;
    S.tecnicos = S.tecnicos.filter((x) => x.id !== t.id);
    S.registros = S.registros.filter((r) => r.tecnicoId !== t.id);
    salvar(true); ir('#/equipe');
  };

  // limites
  A['limite-add'] = (ds) => { const inp = $('#lim-' + ds.cor); const t = inp.value.trim(); if (!t) { inp.focus(); return; } S.limites[ds.cor].push(t); salvar(); render(); };
  A['limite-remover'] = (ds) => { S.limites[ds.cor].splice(Number(ds.i), 1); salvar(); render(); };
  A['limites-restaurar'] = async () => { if (!(await confirmar('Restaurar a lista padrão do semáforo?', { ok: 'Restaurar' }))) return; S.limites = JSON.parse(JSON.stringify(C.limitesPadrao)); salvar(); render(); };

  // autoavaliação
  A['aval-nova'] = () => { rascunhoAval = { data: isoDia(), notas: {}, comentario: '' }; render(); window.scrollTo(0, 0); };
  A['aval-cancelar'] = () => { rascunhoAval = null; render(); };
  A['aval-nota'] = (ds, el) => {
    const n = Number(ds.n); rascunhoAval.notas[ds.cid] = n;
    $$('button', el.parentElement).forEach((b) => { const on = b === el; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    el.closest('.comp').querySelector('strong').textContent = n;
  };
  A['aval-salvar'] = () => {
    const faltam = C.competencias.filter((c) => rascunhoAval.notas[c.id] == null);
    if (faltam.length) { toast(`Falta dar nota para ${plural(faltam.length, 'competência', 'competências')}.`); return; }
    S.autoavaliacoes.push({ id: uid(), data: rascunhoAval.data || isoDia(), criadoEm: agoraISO(), notas: Object.assign({}, rascunhoAval.notas), comentario: rascunhoAval.comentario || '' });
    rascunhoAval = null; salvar(true); render(); toast('Autoavaliação salva.');
  };
  A['aval-excluir'] = async (ds) => { if (!(await confirmar('Excluir esta autoavaliação?', { ok: 'Excluir', perigo: true }))) return; S.autoavaliacoes = S.autoavaliacoes.filter((a) => a.id !== ds.aid); salvar(); render(); };

  // investigação
  const novaInvestigacao = () => S.investigacao.push({ id: uid(), criadoEm: agoraISO(), atualizadoEm: agoraISO(), respostas: ['', '', '', '', ''] });
  A['invest-comecar'] = () => { novaInvestigacao(); salvar(); render(); };
  A['invest-nova'] = async () => { if (!(await confirmar('Começar uma nova versão das respostas?', { ok: 'Começar', detalhe: 'A versão atual fica guardada no histórico, logo abaixo.' }))) return; novaInvestigacao(); salvar(); render(); window.scrollTo(0, 0); };

  // ajustes
  A.instalar = async () => {
    if (!promptInstalar) { ir('#/ajustes'); return; }
    promptInstalar.prompt();
    try { await promptInstalar.userChoice; } catch (e) { /* ignorar */ }
    promptInstalar = null; render();
  };
  A['ocultar-instalar'] = () => { S.config.ocultarInstalar = true; salvar(); render(); };
  A['adiar-backup'] = () => { S.config.backupAdiadoEm = isoDia(); salvar(); render(); };
  A.exportar = async () => {
    const conteudo = JSON.stringify({ app: 'rota-do-plantao', formato: 1, exportadoEm: agoraISO(), dados: S }, null, 2);
    const nome = `rota-do-plantao-backup-${isoDia()}.json`;
    const marcar = () => { S.config.ultimoBackup = isoDia(); salvar(true); render(); };
    let arquivo = null;
    try { arquivo = new File([conteudo], nome, { type: 'application/json' }); } catch (e) { /* navegador antigo */ }
    if (arquivo && navigator.canShare && navigator.canShare({ files: [arquivo] }) && ehIOS()) {
      try { await navigator.share({ files: [arquivo], title: 'Backup — Rota do Plantão' }); marcar(); toast('Backup exportado.'); return; }
      catch (e) { if (e && e.name === 'AbortError') return; }
    }
    const url = URL.createObjectURL(new Blob([conteudo], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = nome; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    marcar(); toast('Backup salvo em Downloads.');
  };
  A.importar = (ds, el) => {
    const f = el.files && el.files[0]; if (!f) return;
    const leitor = new FileReader();
    leitor.onload = async () => {
      el.value = '';
      let obj;
      try { obj = JSON.parse(leitor.result); } catch (e) { toast('Arquivo inválido.'); return; }
      const d = obj && obj.dados ? obj.dados : obj;
      if (!d || !Array.isArray(d.plantoes) || !Array.isArray(d.tecnicos)) { toast('Este arquivo não é um backup da Rota do Plantão.'); return; }
      const quando = obj.exportadoEm ? ` de ${fmtData(obj.exportadoEm)}` : '';
      if (!(await confirmar(`Restaurar o backup${quando}?`, { ok: 'Restaurar', perigo: true, detalhe: `Os dados atuais deste aparelho serão substituídos (${plural(d.plantoes.length, 'plantão', 'plantões')}, ${plural(d.tecnicos.length, 'técnico', 'técnicos')} no backup).` }))) return;
      S = normalizar(d); S.config.onboarding = true; salvar(true); toast('Backup restaurado.'); ir('#/hoje');
    };
    leitor.readAsText(f);
  };
  A['apagar-tudo'] = async () => {
    if (!(await confirmar('Apagar todos os dados deste aparelho?', { ok: 'Continuar', perigo: true, detalhe: 'Plantões, equipe, registros, autoavaliações e diários serão removidos. Faça um backup antes, se quiser guardar.' }))) return;
    if (!(await confirmar('Tem certeza? Não dá para desfazer.', { ok: 'Apagar tudo', perigo: true }))) return;
    localStorage.removeItem(CHAVE); S = estadoInicial(); rascunho = null; rascunhoAval = null; ir('#/hoje');
  };

  /* ================= eventos ================= */
  document.addEventListener('click', (e) => {
    if (e.target.id === 'sheet') { fecharSheet(); return; }
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const fn = A[el.dataset.action];
    if (!fn) return;
    e.preventDefault();
    fn(el.dataset, el, e);
  });
  document.addEventListener('input', (e) => {
    const el = e.target;
    if (el.tagName === 'TEXTAREA') autoAltura(el);
    if (el.dataset.bind) aplicarBind(el);
  });
  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.dataset.bind) { aplicarBind(el); if (el.dataset.rerender) render(); }
    if (el.dataset.onchange && A[el.dataset.onchange]) A[el.dataset.onchange](el.dataset, el, e);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') fecharSheet();
    if (e.key === 'Enter' && e.target.dataset && e.target.dataset.enter && A[e.target.dataset.enter]) { e.preventDefault(); A[e.target.dataset.enter](e.target.dataset, e.target, e); }
  });
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', aplicarTema);

  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); promptInstalar = e; const r = rota()[0]; if (r === 'hoje' || r === 'ajustes') render(); });
  window.addEventListener('appinstalled', () => { promptInstalar = null; render(); });

  /* ================= service worker ================= */
  // Em localhost o cache fica desligado durante o desenvolvimento (ative com ?sw=1).
  const desenvolvimento = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !/[?&]sw=1/.test(location.search);
  if ('serviceWorker' in navigator && location.protocol !== 'file:' && !desenvolvimento) {
    let atualizando = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (atualizando) location.reload(); });
    navigator.serviceWorker.register('sw.js').then((reg) => {
      const avisar = (w) => toast('Nova versão disponível.', { rotulo: 'Atualizar', fn: () => { atualizando = true; salvar(true); w.postMessage('atualizar'); } });
      if (reg.waiting && navigator.serviceWorker.controller) avisar(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const w = reg.installing;
        if (w) w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) avisar(w); });
      });
    }).catch(() => { /* sem service worker: o app funciona online */ });
  }

  render();
})();
