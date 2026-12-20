/* =========================================================
   CURRICULO.JS — interações do index (currículo vivo)
   · terminal digitando no console CRT
   · contadores das métricas
   · trajetória: filtros + acordeão
   · competências: abas acessíveis
========================================================= */

/* ---------- Contador em sequência (data-seq) ----------
   data-seq="1:800 2:380 3:800 …" → mostra cada valor e espera os ms indicados
   antes do próximo; o último valor fica. Com movimento reduzido, mostra o final. */

const vmCountSequence = (el, reduced) => {
  const steps = el.dataset.seq.trim().split(/\s+/).map((t) => {
    const [v, ms] = t.split(':');
    return { v, ms: Number(ms) || 0 };
  });
  const suffix = el.dataset.suffix || '';
  const job = (el._seqJob = (el._seqJob || 0) + 1);
  if (reduced) { el.textContent = steps[steps.length - 1].v + suffix; return; }
  let i = 0;
  const next = () => {
    if (el._seqJob !== job || i >= steps.length) return;
    const { v, ms } = steps[i++];
    el.textContent = v + suffix;
    if (i < steps.length) setTimeout(next, ms);
  };
  next();
};

(() => {

  const reduceMotion = (window.vmReduceMotion ? window.vmReduceMotion() : window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ---------- Terminal ---------- */

  const typeTarget = document.getElementById('console-type');

  const lines = [
    '> diagnóstico: operação sem estrutura formal',
    '> estruturando departamentos, papéis e fronteiras',
    '> governança da informação: em operação',
    '> cobertura: 99% dos processos, do comercial à entrega',
    '> agentes-IA: 7 criados, com alçada e registro',
    '> status: sistema sustentando a operação'
  ];

  if (typeTarget) {

    if (reduceMotion) {
      typeTarget.textContent = lines[lines.length - 1];
    } else {

      /* reserva a altura da frase mais longa, para a TV não mudar de
         tamanho enquanto o terminal escreve e apaga */
      const reserve = () => {
        const probe = typeTarget.cloneNode(false);
        probe.removeAttribute('id');
        probe.setAttribute('aria-hidden', 'true');
        probe.style.cssText = 'position:absolute;visibility:hidden;left:0;top:0;min-height:0;width:' + typeTarget.clientWidth + 'px';
        typeTarget.parentElement.appendChild(probe);
        let max = 0;
        lines.forEach((l) => { probe.textContent = l; max = Math.max(max, probe.offsetHeight); });
        probe.remove();
        if (max) typeTarget.style.minHeight = max + 'px';
      };
      reserve();
      window.addEventListener('resize', reserve);

      let line = 0;
      let char = 0;
      let deleting = false;

      const tick = () => {

        const text = lines[line];

        if (!deleting) {
          char++;
          typeTarget.textContent = text.slice(0, char);
          if (char === text.length) {
            deleting = true;
            return setTimeout(tick, 1800);
          }
          return setTimeout(tick, 34);
        }

        char--;
        typeTarget.textContent = text.slice(0, char);

        if (char === 0) {
          deleting = false;
          line = (line + 1) % lines.length;
          return setTimeout(tick, 300);
        }

        setTimeout(tick, 14);
      };

      tick();
    }
  }

  /* ---------- Contadores ---------- */

  const counters = document.querySelectorAll('[data-count]');

  const runCounter = (el) => {
    if (el.dataset.seq) { vmCountSequence(el, reduceMotion); return; }
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    if (reduceMotion) {
      el.textContent = target + suffix;
      return;
    }
    const start = performance.now();
    const duration = 1400;
    const step = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          runCounter(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach((c) => io.observe(c));
  } else {
    counters.forEach(runCounter);
  }

  /* ---------- Trajetória: acordeão ---------- */

  const roles = document.querySelectorAll('.role');

  const setOpen = (role, open) => {
    const body = role.querySelector('.role-body');
    const btn = role.querySelector('.role-toggle');
    role.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
    body.style.maxHeight = open ? body.scrollHeight + 'px' : '0px';
  };

  roles.forEach((role) => {
    const btn = role.querySelector('.role-toggle');
    btn.addEventListener('click', () => setOpen(role, !role.classList.contains('is-open')));
    if (role.classList.contains('is-current')) setOpen(role, true);
  });

  window.addEventListener('resize', () => {
    document.querySelectorAll('.role.is-open .role-body').forEach((body) => {
      body.style.maxHeight = body.scrollHeight + 'px';
    });
  });

  /* ---------- Trajetória: filtros ---------- */

  const chips = document.querySelectorAll('.chip[data-filter]');

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const filter = chip.dataset.filter;
      chips.forEach((c) => {
        const active = c === chip;
        c.classList.toggle('is-active', active);
        c.setAttribute('aria-pressed', String(active));
      });
      roles.forEach((role) => {
        const areas = (role.dataset.area || '').split(' ');
        role.classList.toggle('is-hidden', filter !== 'todas' && !areas.includes(filter));
      });
    });
  });

  /* ---------- Competências: abas ---------- */

  const tabs = Array.from(document.querySelectorAll('.tab'));

  const activate = (tab) => {
    tabs.forEach((t) => {
      const selected = t === tab;
      t.setAttribute('aria-selected', String(selected));
      t.tabIndex = selected ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !selected;
    });
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => activate(tab));
    tab.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const next = e.key === 'ArrowRight' ? (i + 1) % tabs.length : (i - 1 + tabs.length) % tabs.length;
      tabs[next].focus();
      activate(tabs[next]);
    });
  });

})();

/* =========================================================
   TV DE PROJETOS — troca de canais
   · botão giratório: próximo canal
   · transição: tela verde com chuvisco (sem clarão branco)
   · o conteúdo é escrito na tela, caractere a caractere
   · depois de escrito, uma faixa de varredura de osciloscópio
     passa uma vez e faz o conteúdo tremer enquanto passa
   · troca automática a cada 9 s; pausa ao passar o mouse,
     ao focar e por 20 s após uma troca manual
========================================================= */

(() => {

  const tv = document.querySelector('.tv');
  if (!tv) return;

  const channels = Array.from(tv.querySelectorAll('.channel'));
  const dots = Array.from(tv.querySelectorAll('.tv-dot'));
  const knob = tv.querySelector('#tv-knob');
  const label = tv.querySelector('#tv-ch');
  /* lida a cada uso: acompanha a preferência do sistema em tempo real */
  const isReduced = () => (window.vmReduceMotion ? window.vmReduceMotion() : window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const DRIZZLE_MS = 700;
  const SWEEP_MS = 1250;
  const CHARS_PER_TICK = 3;

  let current = 0;
  let turns = 0;
  let paused = false;
  let manualUntil = 0;
  let typingJob = 0;

  /* ---------- textos de cada canal (guardados uma vez) ---------- */

  const textNodesOf = (channel) => {
    const walker = document.createTreeWalker(channel, NodeFilter.SHOW_TEXT, {
      acceptNode: (node) => {
        if (!node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        const parent = node.parentElement;
        if (parent.closest('#console-type')) return NodeFilter.FILTER_REJECT;
        if (parent.closest('[data-count]')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    return nodes;
  };

  const store = channels.map((ch) => textNodesOf(ch).map((node) => ({ node, text: node.nodeValue })));

  /* ---------- contadores ---------- */

  const countUp = (channel) => {
    channel.querySelectorAll('[data-count]').forEach((el) => {
      if (el.dataset.seq) { vmCountSequence(el, isReduced()); return; }
      const target = Number(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      if (isReduced()) { el.textContent = target + suffix; return; }
      const start = performance.now();
      const step = (now) => {
        const p = Math.min((now - start) / 900, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  };

  /* ---------- varredura de osciloscópio ---------- */

  const sweep = () => {
    tv.classList.remove('is-sweeping');
    void tv.offsetWidth;
    tv.classList.add('is-sweeping');
    setTimeout(() => tv.classList.remove('is-sweeping'), SWEEP_MS + 50);
  };

  /* ---------- escrita na tela ---------- */

  const clearGhosts = () => {
    tv.querySelectorAll('.tv-ghost').forEach((g) => g.remove());
    store.forEach((items) => items.forEach((it) => { it.ghost = null; }));
  };

  const typeChannel = (index, done) => {
    const items = store[index];
    const job = ++typingJob;

    clearGhosts();

    if (isReduced()) {
      items.forEach(({ node, text }) => { node.nodeValue = text; });
      return done && done();
    }

    /* o texto não escrito continua no lugar, invisível (tv-ghost) */
    items.forEach((it) => {
      it.node.nodeValue = '';
      const ghost = document.createElement('span');
      ghost.className = 'tv-ghost';
      ghost.setAttribute('aria-hidden', 'true');
      ghost.textContent = it.text;
      it.node.parentNode.insertBefore(ghost, it.node.nextSibling);
      it.ghost = ghost;
    });

    let i = 0;
    let pos = 0;
    let caretEl = null;

    const tick = () => {
      if (job !== typingJob) return;
      if (i >= items.length) {
        return done && done();
      }
      const { node, text } = items[i];
      /* cursor preso ao início do texto ainda não escrito: largura zero */
      if (caretEl !== items[i].ghost) {
        if (caretEl) caretEl.classList.remove('is-caret');
        caretEl = items[i].ghost;
        caretEl.classList.add('is-caret');
      }
      pos = Math.min(pos + CHARS_PER_TICK, text.length);
      node.nodeValue = text.slice(0, pos);
      items[i].ghost.textContent = text.slice(pos);
      if (pos >= text.length) { items[i].ghost.remove(); items[i].ghost = null; i += 1; pos = 0; }
      requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  };

  /* ---------- troca de canal ---------- */

  const show = (index) => {
    const next = (index + channels.length) % channels.length;
    if (next === current) return;

    tv.classList.remove('is-tuning');
    void tv.offsetWidth;
    tv.classList.add('is-tuning');
    setTimeout(() => tv.classList.remove('is-tuning'), DRIZZLE_MS);

    /* canal anterior: texto restaurado, para não ficar pela metade */
    typingJob += 1;
    clearGhosts();
    store[current].forEach(({ node, text }) => { node.nodeValue = text; });

    /* canal novo entra com a tela vazia: o texto será escrito */
    if (!isReduced()) {
      store[next].forEach((it) => {
        it.node.nodeValue = '';
        const ghost = document.createElement('span');
        ghost.className = 'tv-ghost';
        ghost.setAttribute('aria-hidden', 'true');
        ghost.textContent = it.text;
        it.node.parentNode.insertBefore(ghost, it.node.nextSibling);
      });
    }

    channels[current].hidden = true;
    channels[next].hidden = false;

    dots.forEach((d, i) => {
      d.classList.toggle('is-active', i === next);
      d.setAttribute('aria-selected', String(i === next));
    });

    turns += 1;
    knob.style.transform = `rotate(${turns * 90}deg)`;
    label.textContent = 'CH ' + channels[next].dataset.channel;
    current = next;

    countUp(channels[next]);
    setTimeout(() => typeChannel(next, sweep), isReduced() ? 0 : DRIZZLE_MS * .45);
  };

  knob.addEventListener('click', () => { manualUntil = Date.now() + 20000; show(current + 1); });
  dots.forEach((d, i) => d.addEventListener('click', () => { manualUntil = Date.now() + 20000; show(i); }));

  tv.addEventListener('mouseenter', () => { paused = true; });
  tv.addEventListener('mouseleave', () => { paused = false; });
  tv.addEventListener('focusin', () => { paused = true; });
  tv.addEventListener('focusout', () => { paused = false; });

  tv.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { manualUntil = Date.now() + 20000; show(current + 1); }
    if (e.key === 'ArrowLeft') { manualUntil = Date.now() + 20000; show(current - 1); }
  });

  /* primeira exibição: canal 01 escrito na tela e varrido uma vez */
  typeChannel(0, sweep);

  /* troca automática só quando o sistema não pede movimento reduzido */
  setInterval(() => {
    if (isReduced() || paused || Date.now() < manualUntil || document.hidden) return;
    show(current + 1);
  }, 9000);

})();
