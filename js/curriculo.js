/* =========================================================
   CURRICULO.JS — interações do index (currículo vivo)
   · terminal digitando no console CRT
   · contadores das métricas
   · trajetória: filtros + acordeão
   · competências: abas acessíveis
========================================================= */

(() => {

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
   · botão giratório: próximo canal, com estática
   · pontos: vai direto ao canal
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
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let current = 0;
  let turns = 0;
  let paused = false;
  let manualUntil = 0;

  const countUp = (channel) => {
    channel.querySelectorAll('[data-count]').forEach((el) => {
      const target = Number(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      if (reduce) { el.textContent = target + suffix; return; }
      const start = performance.now();
      const step = (now) => {
        const p = Math.min((now - start) / 900, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  };

  const show = (index) => {
    const next = (index + channels.length) % channels.length;
    if (next === current) return;
    tv.classList.remove('is-tuning');
    void tv.offsetWidth;
    tv.classList.add('is-tuning');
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
    if (next !== 0) countUp(channels[next]);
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

  if (!reduce) {
    setInterval(() => {
      if (paused || Date.now() < manualUntil || document.hidden) return;
      show(current + 1);
    }, 9000);
  }

})();
