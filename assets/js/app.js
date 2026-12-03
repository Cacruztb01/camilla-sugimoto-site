/* Conceito "As frases": espelho embaçado + respostas. Sem bibliotecas. */
(() => {
  const d = document;
  const root = d.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Números da Dra. Camila — consulta particular por cidade */
  const WHATSAPP = { particular: '5567981713333' };
  const WHATSAPP_SP = '5511989348911';
  let cidadeAtual = 'cg';

  const MSG = {
    particular: 'Olá! Gostaria de agendar uma consulta para avaliação com a Dra. Camila Suguimoto',
  };

  /* ---------- detecta cidade vinda da pré-página ---------- */
  const urlParams = new URLSearchParams(location.search);
  if (urlParams.get('cidade') === 'sp') { cidadeAtual = 'sp'; }

  /* ---------- atualiza textos de localização ---------- */
  const cantosLocal = document.getElementById('cantos-local');
  const mapaRotulo = document.getElementById('mapa-rotulo');
  if (cantosLocal) {
    cantosLocal.textContent = cidadeAtual === 'sp'
      ? 'São Paulo, SP · Torre Paris · CRM-MS 8217 · RQE 5729'
      : 'Campo Grande, MS · CRM-MS 8217 · RQE 5729';
  }
  if (mapaRotulo) {
    mapaRotulo.innerHTML = cidadeAtual === 'sp'
      ? '<span class="pino" aria-hidden="true"></span><span><span data-onde="lugar">Torre Paris</span> · São Paulo, SP</span>'
      : '<span class="pino" aria-hidden="true"></span><span><span data-onde="lugar">Essen Medicina</span> · Campo Grande, MS</span>';
  }

  /* ---------- aviso ---------- */
  const aviso = d.querySelector('.aviso');
  let avisoT;
  const avisar = (t) => {
    aviso.textContent = t;
    aviso.classList.add('on');
    clearTimeout(avisoT);
    avisoT = setTimeout(() => aviso.classList.remove('on'), 2800);
  };

  const espelhoEl = d.querySelector('.espelho');
  if (espelhoEl) {
    new IntersectionObserver(([e]) => root.classList.toggle('passou', !e.isIntersecting), { rootMargin: '-80px 0px 0px 0px' })
      .observe(espelhoEl);
  }

  /* ---------- WhatsApp: só particular, número varia pela cidade ---------- */
  const resolveTelefone = (tipo, cidade) => {
    if (tipo === 'particular-sp' || (tipo === 'particular' && cidade === 'sp')) return WHATSAPP_SP;
    if (tipo === 'particular' && cidade === 'cg') return WHATSAPP.particular;
    return null;
  };

  d.querySelectorAll('[data-wa]').forEach((a) => {
    const tipo = a.getAttribute('data-wa');
    const cidadeBtn = a.getAttribute('data-cidade') || cidadeAtual;
    const telefone = resolveTelefone(tipo, cidadeBtn);

    if (telefone) {
      a.href = `https://wa.me/${telefone}?text=${encodeURIComponent(MSG.particular)}`;
      a.target = '_blank';
      a.rel = 'noopener';
    } else {
      a.addEventListener('click', (e) => { e.preventDefault(); avisar('No site final, este botão abre o WhatsApp da equipe.'); });
    }
  });

  /* ---------- onde ela atende: DOIS MAPAS + TOGGLE ---------- */
  const onde = d.getElementById('onde');
  if (onde) {
    const mapaCG = d.getElementById('mapa-cg');
    const mapaSP = d.getElementById('mapa-sp');
    const ondeCG = d.getElementById('onde-cg');
    const ondeSP = d.getElementById('onde-sp');
    const btnCG = d.getElementById('btn-cg');
    const btnSP = d.getElementById('btn-sp');

    const alternarCidade = (cidade) => {
      cidadeAtual = cidade;
      const isSP = cidade === 'sp';

      // Toggle UI
      if (ondeCG) ondeCG.style.display = isSP ? 'none' : 'block';
      if (ondeSP) ondeSP.style.display = isSP ? 'block' : 'none';
      if (mapaCG) mapaCG.style.display = isSP ? 'none' : 'block';
      if (mapaSP) mapaSP.style.display = isSP ? 'block' : 'none';

      // Toggle botões
      if (btnCG && btnSP) {
        if (isSP) {
          btnCG.style.background = 'transparent';
          btnCG.style.border = '2px solid var(--vinho)';
          btnCG.style.color = 'var(--vinho)';
          btnSP.style.background = 'var(--vinho)';
          btnSP.style.border = 'none';
          btnSP.style.color = 'var(--vapor)';
        } else {
          btnCG.style.background = 'var(--vinho)';
          btnCG.style.border = 'none';
          btnCG.style.color = 'var(--vapor)';
          btnSP.style.background = 'transparent';
          btnSP.style.border = '2px solid var(--vinho)';
          btnSP.style.color = 'var(--vinho)';
        }
      }

      // Atualiza cantos e rótulo do mapa
      if (cantosLocal) {
        cantosLocal.textContent = isSP
          ? 'São Paulo, SP · Torre Paris · CRM-MS 8217 · RQE 5729'
          : 'Campo Grande, MS · CRM-MS 8217 · RQE 5729';
      }
      if (mapaRotulo) {
        mapaRotulo.innerHTML = isSP
          ? '<span class="pino" aria-hidden="true"></span><span><span data-onde="lugar">Torre Paris</span> · São Paulo, SP</span>'
          : '<span class="pino" aria-hidden="true"></span><span><span data-onde="lugar">Essen Medicina</span> · Campo Grande, MS</span>';
      }

      // Carregar mapa se necessário
      if (isSP) carregarMapa(mapaSP, 'Torre Paris', 'R. Domingos de Morais, 2187, Cj 502, Vila Mariana, São Paulo - SP, 04035-000');
      else carregarMapa(mapaCG, 'Essen Medicina', 'R. Raul Pires Barbosa, 1338, Chácara Cachoeira, Campo Grande - MS, 79040-382');
    };

    // Event listeners nos botões de toggle
    if (btnCG) btnCG.addEventListener('click', () => alternarCidade('cg'));
    if (btnSP) btnSP.addEventListener('click', () => alternarCidade('sp'));

    const carregarMapa = (quadro, lugar, end) => {
      if (quadro.querySelector('iframe')) return;
      const q = encodeURIComponent(`${lugar}, ${end}`);
      const f = d.createElement('iframe');
      f.src = `https://maps.google.com/maps?q=${q}&z=16&hl=pt-BR&output=embed`;
      f.title = `Mapa: ${lugar}`;
      f.referrerPolicy = 'no-referrer-when-downgrade';
      f.addEventListener('load', () => quadro.classList.add('pronto'));
      quadro.appendChild(f);
    };

    // Carregar mapa inicial (CG)
    carregarMapa(mapaCG, 'Essen Medicina', 'R. Raul Pires Barbosa, 1338, Chácara Cachoeira, Campo Grande - MS, 79040-382');

    // Lazy-load do mapa SP quando chegar perto
    new IntersectionObserver(([e], o) => {
      if (e.isIntersecting) {
        carregarMapa(mapaSP, 'Torre Paris', 'R. Domingos de Morais, 2187, Cj 502, Vila Mariana, São Paulo - SP, 04035-000');
        o.disconnect();
      }
    }, { rootMargin: '700px 0px' }).observe(onde);
  }

  /* ---------- agendar popup: formulário nome + telefone + cidade ---------- */
  const agenda = d.getElementById('agenda');
  const agendaForm = d.getElementById('agenda-form');
  const agendaSucesso = d.getElementById('agenda-sucesso');
  const formAgendar = d.getElementById('form-agendar');
  const agendaCidade = d.getElementById('agenda-cidade');

  // Pré-selecionar cidade vinda da URL (?cidade=sp|cg)
  const cidadeUrl = urlParams.get('cidade');
  if (cidadeUrl && agendaCidade) {
    agendaCidade.value = cidadeUrl;
  }

  const abrirAgenda = (on) => {
    agenda.classList.toggle('aberta', on);
    agenda.setAttribute('aria-hidden', String(!on));
    d.querySelectorAll('[data-agendar]').forEach((b) => b.setAttribute('aria-expanded', String(on)));
    if (on) {
      // Reset form state
      if (agendaForm && agendaSucesso) {
        agendaForm.hidden = false;
        agendaSucesso.hidden = true;
        if (formAgendar) formAgendar.reset();
        // Re-aplicar cidade da URL se existir
        if (cidadeUrl && agendaCidade) {
          agendaCidade.value = cidadeUrl;
        }
      }
      setTimeout(() => {
        const firstInput = agenda.querySelector('input, select');
        if (firstInput) firstInput.focus({ preventScroll: true });
      }, 60);
    }
  };
  d.addEventListener('click', (e) => {
    if (e.target.closest('[data-agendar]')) {
      e.stopPropagation();
      abrirAgenda(!agenda.classList.contains('aberta'));
      return;
    }
    if (agenda.classList.contains('aberta') && !agenda.contains(e.target)) abrirAgenda(false);
  });

  /* ---------- submit do formulário → obrigado.html + webhook Sheets ---------- */
  // IMPORTANTE: substitua pela URL do seu Web App do Apps Script (termina em /exec)
  const WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbyMzZYW06QjQh61olnphsNyki3iQ12Oe7SIQb5kGqXIMCQEYwcE6t86jSFOfpeEeuM0/exec';

  if (formAgendar) {
    formAgendar.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(formAgendar);
      const nome = formData.get('nome').trim();
      const telefone = formData.get('telefone').trim();
      const cidade = formData.get('cidade');

      if (!nome || !telefone || !cidade) return;

      // Tracking GA4
      if (typeof gtag !== 'undefined') {
        gtag('event', 'form_submit_agendar', {
          event_category: 'conversao',
          event_label: 'agendar_' + cidade,
          value: 1
        });
      }
      // Tracking Meta Pixel
      if (typeof fbq !== 'undefined') {
        fbq('track', 'Lead', {
          content_name: 'Agendamento ' + cidade,
          content_category: cidade,
          value: 1,
          currency: 'BRL'
        });
      }

      // Envia para Google Sheets (webhook) — não bloqueia o redirecionamento se falhar
      const utm = new URLSearchParams(window.location.search).toString();
      fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome, telefone, cidade, utm, pagina: window.location.href })
      }).catch(() => {}); // silencioso — usuário não fica travado

      // Redirecionar para obrigado.html com parâmetros
      const params = new URLSearchParams({ nome, telefone, cidade });
      window.location.href = `obrigado.html?${params.toString()}`;
    });
  }

  /* ---------- respostas das frases (painel de vidro) ---------- */
  const itens = [...d.querySelectorAll('.lista > li')];
  const painel = d.getElementById('painel');
  const pFrase = painel.querySelector('.painel-frase');
  const pResp = painel.querySelector('.painel-resp');
  const pAjuda = painel.querySelector('.painel-ajuda');
  const pRelato = painel.querySelector('.painel-relato');
  let atual = -1;
  let voltarFoco = null;
  const preencher = (i) => {
    const li = itens[i];
    const r = li.querySelector('.resposta');
    pFrase.textContent = li.querySelector('.frase').textContent;
    pResp.replaceChildren(...[...r.querySelectorAll(':scope > p')].map((p) => p.cloneNode(true)));
    pAjuda.innerHTML = r.querySelector('.ajuda').innerHTML;
    const relato = r.querySelector('.relato');
    pRelato.replaceChildren();
    if (relato) {
      const rot = d.createElement('p');
      rot.className = 'painel-rot';
      rot.textContent = 'Uma paciente escreveu depois';
      pRelato.append(rot, relato.cloneNode(true));
    }
    pRelato.hidden = !relato;
    atual = i;
  };
  const abrirCamada = (el) => {
    voltarFoco = d.activeElement;
    el.scrollTop = 0;
    el.classList.add('aberto');
    el.setAttribute('aria-hidden', 'false');
    root.classList.add('trava');
    setTimeout(() => el.querySelector('[data-fechar]').focus({ preventScroll: true }), 60);
  };
  const fecharCamada = (el) => {
    el.classList.remove('aberto');
    el.setAttribute('aria-hidden', 'true');
    root.classList.remove('trava');
    abrirAgenda(false);
    if (voltarFoco) voltarFoco.focus({ preventScroll: true });
  };
  const abrirPainel = (i) => { preencher(i); abrirCamada(painel); };
  d.querySelectorAll('.painel').forEach((el) => {
    el.querySelector('[data-fechar]').addEventListener('click', () => fecharCamada(el));
    el.addEventListener('click', (e) => { if (e.target === el) fecharCamada(el); });
  });
  d.querySelectorAll('[data-abrir]').forEach((b) => b.addEventListener('click', () => abrirCamada(d.getElementById(b.dataset.abrir))));
  itens.forEach((li, i) => li.querySelector('.frase').addEventListener('click', () => abrirPainel(i)));
  painel.querySelector('[data-proxima]').addEventListener('click', () => {
    painel.classList.add('trocando');
    setTimeout(() => {
      preencher((atual + 1) % itens.length);
      painel.scrollTop = 0;
      painel.classList.remove('trocando');
    }, 300);
  });
  d.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (agenda.classList.contains('aberta')) { abrirAgenda(false); return; }
    const aberta = d.querySelector('.painel.aberto');
    if (aberta) fecharCamada(aberta);
  });

  /* ---------- tratamentos: colagem ---------- */
  const trats = [...d.querySelectorAll('.trat')];
  const tratPainel = d.getElementById('tratamento');
  let tratAtual = 0;
  const abrirFrase = (trecho, deCamada) => {
    const k = itens.findIndex((li) => li.querySelector('.frase').textContent.includes(trecho));
    if (k < 0) return;
    if (deCamada) { fecharCamada(deCamada); setTimeout(() => abrirPainel(k), 260); } else abrirPainel(k);
  };
  const preencherTrat = (i) => {
    const t = trats[i];
    const info = t.querySelector('.trat-info');
    const img = t.querySelector('img');
    const pf = tratPainel.querySelector('.trat-pfoto');
    pf.src = img.getAttribute('src');
    pf.alt = img.alt;
    tratPainel.querySelector('.trat-ptag').textContent = t.querySelector('.trat-tag').textContent;
    tratPainel.querySelector('#trat-t').textContent = t.querySelector('.trat-nome').textContent;
    tratPainel.querySelector('.trat-ptexto').replaceChildren(...[...info.querySelectorAll(':scope > p')].map((n) => n.cloneNode(true)));
    const lig = info.querySelector('.ligada').cloneNode(true);
    lig.addEventListener('click', () => abrirFrase(lig.dataset.frase, tratPainel));
    tratPainel.querySelector('.trat-pligada').replaceChildren(lig);
    tratAtual = i;
  };
  trats.forEach((t, i) => t.querySelector('.trat-btn').addEventListener('click', () => { preencherTrat(i); abrirCamada(tratPainel); }));
  tratPainel.querySelector('[data-proximo-trat]').addEventListener('click', () => {
    tratPainel.classList.add('trocando');
    setTimeout(() => {
      preencherTrat((tratAtual + 1) % trats.length);
      tratPainel.scrollTop = 0;
      tratPainel.classList.remove('trocando');
    }, 300);
  });

  /* o vapor sai de cada foto quando ela chega na tela */
  if (reduce) {
    trats.forEach((t) => t.classList.add('limpa'));
  } else {
    const ioVapor = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) {
        const t = e.target;
        t.classList.add('limpa');
        ioVapor.unobserve(t);
        setTimeout(() => t.classList.add('sem-vapor'), 1600);
      }
    }), { threshold: 0.35 });
    trats.forEach((t) => ioVapor.observe(t));
  }

  /* profundidade: as fotos andam em velocidades levemente diferentes na rolagem */
  const colagem = d.querySelector('.colagem');
  const largo = matchMedia('(min-width: 900px)');
  let pRaf = null;
  const profundidade = () => {
    pRaf = null;
    if (reduce || !largo.matches) { trats.forEach((t) => { t.style.transform = ''; }); return; }
    const base = colagem.getBoundingClientRect().top;
    const meio = innerHeight / 2;
    for (const t of trats) {
      const centro = base + t.offsetTop + t.offsetHeight / 2;
      if (centro < -innerHeight || centro > innerHeight * 2) continue;
      t.style.transform = `translate3d(0, ${((centro - meio) * parseFloat(t.dataset.vel || 0)).toFixed(1)}px, 0)`;
    }
  };
  addEventListener('scroll', () => { if (!pRaf) pRaf = requestAnimationFrame(profundidade); }, { passive: true });
  addEventListener('resize', profundidade);
  profundidade();

  /* ======================================================================
     A névoa — interação de passar o dedo/ mouse para limpar a frase
     ====================================================================== */
  const risco = d.querySelector('.risco');
  const riscar = () => { risco.classList.remove('off'); void risco.offsetWidth; risco.classList.add('on'); };
  const apagar = () => { if (risco.classList.contains('on')) { risco.classList.remove('on'); risco.classList.add('off'); } };

  const espelhoEl = d.querySelector('.espelho');
  if (!espelhoEl) return; // agendar.html, obrigado.html, etc. não têm a seção espelho
  const canvas = espelhoEl.querySelector('.vidro');
  const fallback = espelhoEl.querySelector('.frase-fallback');
  const frases = itens.map((li) => li.querySelector('.frase').textContent.trim());

  if (reduce || !canvas.getContext) {
    root.classList.add('sem-vidro');
    risco.classList.add('on');
    fallback.textContent = frases[0];
    return;
  }

  const ctx = canvas.getContext('2d');
  const novo = () => { const c = d.createElement('canvas'); return [c, c.getContext('2d')]; };
  const [nitC, nit] = novo();
  const [vapC, vap] = novo();
  const [masC, mas] = novo();
  const [tmpC, tmp] = novo();
  const [p1C, p1] = novo();
  const [p2C, p2] = novo();

  const FONTE = '"Familjen Grotesk", "Helvetica Neue", Arial, sans-serif';
  let W = 0, H = 0, dpr = 1;
  let bloco = { x: 0, y: 0, w: 0, h: 0, fs: 48 };
  let grao = null;
  let idx = 0;

  const criarGrao = () => {
    const [gc, g] = novo();
    gc.width = gc.height = 180;
    const img = g.createImageData(180, 180);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() < 0.5 ? 255 : 90;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = Math.random() * 11;
    }
    g.putImageData(img, 0, 0);
    grao = vap.createPattern(gc, 'repeat');
  };

  const [bruC, bru] = novo();
  const criarBruma = () => {
    bruC.width = Math.round(W * 1.3 * dpr);
    bruC.height = Math.round(H * 1.3 * dpr);
    bru.setTransform(dpr, 0, 0, dpr, 0, 0);
    bru.clearRect(0, 0, W * 1.3, H * 1.3);
    for (let i = 0; i < 7; i++) {
      const x = Math.random() * W * 1.3, y = Math.random() * H * 1.3;
      const r = (0.25 + Math.random() * 0.3) * Math.max(W, H);
      const g = bru.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(255,255,255,.55)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      bru.fillStyle = g;
      bru.fillRect(0, 0, W * 1.3, H * 1.3);
    }
  };

  const quebrar = (c, texto, maxW) => {
    const out = [];
    let linha = '';
    for (const p of texto.split(' ')) {
      const t = linha ? `${linha} ${p}` : p;
      if (linha && c.measureText(t).width > maxW) { out.push(linha); linha = p; } else linha = t; }
    if (linha) out.push(linha);
    return out;
  };
  const escrever = (c, texto) => {
    const cel = W < 700;
    const fs = cel ? Math.max(32, Math.min(W * 0.104, 52)) : Math.max(48, Math.min(W * 0.064, 112));
    c.font = `600 ${fs}px ${FONTE}`;
    if ('letterSpacing' in c) c.letterSpacing = `${(-0.035 * fs).toFixed(2)}px`;
    c.textAlign = 'center';
    c.textBaseline = 'alphabetic';
    c.fillStyle = '#1C1916';
    const linhas = quebrar(c, texto, Math.min(W * (cel ? 0.88 : 0.78), 1180));
    const lh = fs * 1.02;
    const total = lh * linhas.length;
    const cy = H * (cel ? 0.4 : 0.45);
    const topo = cy - total / 2;
    linhas.forEach((l, i) => c.fillText(l, W / 2, topo + fs * 0.82 + i * lh));
    const larg = Math.max(...linhas.map((l) => c.measureText(l).width));
    bloco = { x: W / 2 - larg / 2, y: topo, w: larg, h: total, fs };
  };

  const montar = (texto) => {
    nit.setTransform(dpr, 0, 0, dpr, 0, 0);
    const fundo = nit.createLinearGradient(0, 0, 0, H);
    fundo.addColorStop(0, '#F2EDE6');
    fundo.addColorStop(1, '#E6DFD5');
    nit.fillStyle = fundo;
    nit.fillRect(0, 0, W, H);
    escrever(nit, texto);
    const a = [Math.max(1, Math.round(nitC.width / 7)), Math.max(1, Math.round(nitC.height / 7))];
    const b = [Math.max(1, Math.round(nitC.width / 22)), Math.max(1, Math.round(nitC.height / 22))];
    p1C.width = a[0]; p1C.height = a[1];
    p2C.width = b[0]; p2C.height = b[1];
    p1.imageSmoothingQuality = p2.imageSmoothingQuality = 'high';
    p1.drawImage(nitC, 0, 0, a[0], a[1]);
    p2.drawImage(p1C, 0, 0, b[0], b[1]);
    p1.clearRect(0, 0, a[0], a[1]);
    p1.drawImage(p2C, 0, 0, a[0], a[1]);
    vap.setTransform(1, 0, 0, 1, 0, 0);
    vap.imageSmoothingQuality = 'high';
    vap.drawImage(p1C, 0, 0, vapC.width, vapC.height);
    vap.setTransform(dpr, 0, 0, dpr, 0, 0);
    vap.fillStyle = 'rgba(244,241,236,.5)';
    vap.fillRect(0, 0, W, H);
    vap.fillStyle = grao;
    vap.fillRect(0, 0, W, H);
  };

  let ultimo = null;
  const carimbo = (x, y, r) => {
    const g = mas.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(0.55, 'rgba(0,0,0,.9)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    mas.fillStyle = g;
    mas.beginPath(); mas.arc(x, y, r, 0, Math.PI * 2); mas.fill();
  };
  const passar = (x, y, r) => {
    if (ultimo) {
      const dx = x - ultimo.x, dy = y - ultimo.y;
      const n = Math.ceil(Math.hypot(dx, dy) / Math.max(2, r * 0.2));
      for (let i = 1; i <= n; i++) carimbo(ultimo.x + (dx * i) / n, ultimo.y + (dy * i) / n, r);
    } else {
      carimbo(x, y, r);
    }
    ultimo = { x, y };
  };
  const evaporar = (taxa) => {
    mas.save();
    mas.setTransform(1, 0, 0, 1, 0, 0);
    mas.globalCompositeOperation = 'destination-out';
    mas.fillStyle = `rgba(0,0,0,${taxa})`;
    mas.fillRect(0, 0, masC.width, masC.height);
    mas.restore();
  };
  const embacarTudo = () => {
    mas.save();
    mas.setTransform(1, 0, 0, 1, 0, 0);
    mas.clearRect(0, 0, masC.width, masC.height);
    mas.restore();
  };
  const raio = () => Math.max(30, bloco.fs * (W < 700 ? 0.95 : 0.78));

  const compor = (t = 0) => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(vapC, 0, 0);
    if (bruC.width) {
      const dx = (-0.15 + Math.sin(t / 9000) * 0.09) * canvas.width;
      const dy = (-0.15 + Math.cos(t / 11000) * 0.07) * canvas.height;
      ctx.globalAlpha = 0.5;
      ctx.drawImage(bruC, dx, dy);
      ctx.globalAlpha = 1;
    }
    tmp.setTransform(1, 0, 0, 1, 0, 0);
    tmp.globalCompositeOperation = 'source-over';
    tmp.clearRect(0, 0, tmpC.width, tmpC.height);
    tmp.drawImage(nitC, 0, 0);
    tmp.globalCompositeOperation = 'destination-in';
    tmp.drawImage(masC, 0, 0);
    tmp.globalCompositeOperation = 'source-over';
    ctx.drawImage(tmpC, 0, 0);
  };

  const caminhoAuto = () => {
    const r = raio();
    const passes = Math.max(2, Math.ceil(bloco.h / (r * 1.2)));
    const x0 = bloco.x - r * 0.5, x1 = bloco.x + bloco.w + r * 0.5;
    const pts = [];
    for (let i = 0; i < passes; i++) {
      const y = bloco.y + bloco.h * ((i + 0.5) / passes);
      for (let k = 0; k <= 28; k++) {
        const t = k / 28;
        const x = i % 2 === 0 ? x0 + (x1 - x0) * t : x1 - (x1 - x0) * t;
        pts.push({ x, y: y + Math.sin(t * Math.PI * 2 + i) * r * 0.14 });
      }
    }
    return pts;
  };

  const medir = () => {
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(4.2e6 / Math.max(1, W * H)));
    for (const c of [canvas, nitC, vapC, masC, tmpC]) {
      c.width = Math.round(W * dpr);
      c.height = Math.round(H * dpr);
    }
    mas.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!grao) criarGrao();
    criarBruma();
    montar(frases[idx]);
    embacarTudo();
    fase = 'embacado';
    tFase = 0;
    compor();
  };

  window.__nevoa = () => ({ x: bloco.x, y: bloco.y, w: bloco.w, h: bloco.h, fs: bloco.fs, W, H });

  /* ---------- tempo: embaça, limpa, segura, embaça de novo, troca ---------- */
  let fase = 'embacado', tFase = 0, tAnt = 0, caminho = [], passo = 0;
  let ultimoUsuario = -1e9, rodando = false, visivel = true;
  const T = { embacado: 900, limpando: 1700, segurando: 3800, voltando: 1600 };

  const quadro = (t) => {
    if (!visivel || d.hidden) { rodando = false; return; }
    const dt = Math.min(64, t - (tAnt || t));
    tAnt = t;
    tFase += dt;
    if (t - ultimoUsuario < 2600) {
      evaporar(0.0045);
      if (!risco.classList.contains('on')) riscar();
      fase = 'segurando';
      tFase = 0;
    } else if (fase === 'embacado') {
      if (tFase > T.embacado) { fase = 'limpando'; tFase = 0; caminho = caminhoAuto(); passo = 0; ultimo = null; riscar(); }
    } else if (fase === 'limpando') {
      const alvo = Math.floor(caminho.length * Math.min(1, tFase / T.limpando));
      while (passo < alvo) { const p = caminho[passo++]; passar(p.x, p.y, raio()); }
      if (tFase >= T.limpando) { ultimo = null; fase = 'segurando'; tFase = 0; }
    } else if (fase === 'segurando') {
      if (tFase > T.segurando) { fase = 'voltando'; tFase = 0; apagar(); }
    } else if (fase === 'voltando') {
      evaporar(0.032);
      if (tFase > T.voltando) {
        embacarTudo();
        idx = (idx + 1) % frases.length;
        montar(frases[idx]);
        fase = 'embacado';
        tFase = 0;
      }
    }
    compor(t);
    requestAnimationFrame(quadro);
  };
  const ligar = () => {
    if (rodando || !visivel || d.hidden) return;
    rodando = true;
    tAnt = 0;
    requestAnimationFrame(quadro);
  };
  const tocar = (e) => {
    const r = canvas.getBoundingClientRect();
    const agora = performance.now();
    if (agora - ultimoUsuario > 350) ultimo = null;
    ultimoUsuario = agora;
    passar(e.clientX - r.left, e.clientY - r.top, raio() * 0.85);
    ligar();
  };
  canvas.addEventListener('pointermove', tocar);
  canvas.addEventListener('pointerdown', tocar);
  canvas.addEventListener('pointerleave', () => { ultimo = null; });

  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; if (visivel) ligar(); }, { threshold: 0.05 }).observe(espelho);
  d.addEventListener('visibilitychange', ligar);
  let resizeT;
  addEventListener('resize', () => {
    clearTimeout(resizeT);
    resizeT = setTimeout(() => { if (canvas.clientWidth !== W || Math.abs(canvas.clientHeight - H) > 80) medir(); }, 160);
  });

  const fontes = d.fonts ? Promise.race([d.fonts.load(`600 64px ${FONTE}`), new Promise((ok) => setTimeout(ok, 2500))]) : Promise.resolve();
  fontes.then(() => { medir(); ligar(); });
})();