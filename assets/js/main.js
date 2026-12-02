// ===== Flip card =====
function setupFlipCards() {
  document.querySelectorAll('.flip-card').forEach((card) => {
    const inner = card.querySelector('.flip-card-inner');
    const front = card.querySelector('.flip-face.front');
    const back  = card.querySelector('.flip-face.back');
    if (!inner || !front || !back) return;

    const tabs = card.querySelectorAll('.flip-tab');
    tabs.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const target = btn.dataset.flip;
        card.classList.toggle('is-flipped', target === 'back');
        card.querySelectorAll('.flip-tab').forEach((t) => {
          const active = t.dataset.flip === target;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
      });
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          const target = (btn.dataset.flip === 'front') ? 'back' : 'front';
          const other = card.querySelector(`.flip-tab[data-flip="${target}"]`);
          if (other) { other.click(); other.focus(); }
        }
      });
    });
  });
}

function resizeFlipCards() {
  document.querySelectorAll('.flip-card').forEach((card) => {
    const inner = card.querySelector('.flip-card-inner');
    const front = card.querySelector('.flip-face.front');
    const back  = card.querySelector('.flip-face.back');
    if (!inner || !front || !back) return;
    inner.style.height = 'auto';
    const h = Math.max(front.scrollHeight, back.scrollHeight);
    inner.style.height = h + 'px';
  });
}

// ===== Panelkort: N faner (prototype) =====
function setupPanelCards() {
  document.querySelectorAll('.panel-card').forEach((card) => {
    const faces = card.querySelectorAll('.flip-face');
    if (!faces.length) return;
    const order = Array.from(faces).map((f) => f.dataset.panel);

    function show(name, focusTab) {
      faces.forEach((f) => f.classList.toggle('is-active', f.dataset.panel === name));
      card.querySelectorAll('.flip-tab').forEach((t) => {
        const active = t.dataset.panel === name;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      if (focusTab) {
        const el = card.querySelector('.flip-face[data-panel="' + name + '"] .flip-tab[data-panel="' + name + '"]');
        if (el) el.focus();
      }
    }

    card.querySelectorAll('.flip-tab').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        show(btn.dataset.panel, false);
      });
      btn.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const i = order.indexOf(btn.dataset.panel);
        const step = (e.key === 'ArrowRight') ? 1 : order.length - 1;
        show(order[(i + step) % order.length], true);
      });
    });
  });
}

function resizePanelCards() {
  document.querySelectorAll('.panel-card').forEach((card) => {
    const inner = card.querySelector('.panel-card-inner');
    const faces = card.querySelectorAll('.flip-face');
    if (!inner || !faces.length) return;
    inner.style.height = 'auto';
    let h = 0;
    faces.forEach((f) => { h = Math.max(h, f.scrollHeight); });
    inner.style.height = h + 'px';
  });
}

// ===== Sub-navigation for current phase =====
const PHASES = [
  {
    id: 'planlegg',
    label: 'Fase 1 · Planlegg',
    steps: [
      { id: 'kompetanseplan',   title: 'Kompetanseplan' },
      { id: 'fa-med-deg-laget', title: 'Få med deg laget' },
      { id: 'mentor',           title: 'Mentor' },
    ],
  },
  {
    id: 'finn',
    label: 'Fase 2 · Finn',
    steps: [
      { id: 'synlighet-og-omdomme', title: 'Synlighet og omdømme' },
      { id: 'stillingsannonse',     title: 'Stillingsannonse' },
      { id: 'intervju',             title: 'Intervju' },
      { id: 'praksisperiode',       title: 'Praksisperiode' },
    ],
  },
  {
    id: 'behold',
    label: 'Fase 3 · Behold',
    steps: [
      { id: 'opplaringsplan',     title: 'Opplærings- og utviklingsplan' },
      { id: 'mestring',           title: 'Mestring og rolleforståelse' },
      { id: 'arbeidsmiljo',       title: 'Arbeidsmiljø' },
      { id: 'karriereutvikling',  title: 'Karriereutvikling' },
    ],
  },
];

function setupSubnav() {
  const subnav = document.querySelector('.subnav');
  if (!subnav) return;
  const listEl = subnav.querySelector('.subnav-list');
  const labelEl = subnav.querySelector('.subnav-phase-label');

  let currentPhaseId = null;

  function renderPhase(phaseId) {
    const phase = PHASES.find((p) => p.id === phaseId);
    if (!phase) {
      if (subnav.classList.contains('is-visible')) {
        subnav.classList.remove('is-visible');
        setTimeout(() => { subnav.hidden = true }, 350);
      }
      currentPhaseId = null;
      return;
    }
    if (phaseId !== currentPhaseId) {
      currentPhaseId = phaseId;
      labelEl.textContent = phase.label;
      listEl.innerHTML = phase.steps.map((s, i) => `
        <li>
          <a href="#${s.id}" data-step="${s.id}">
            <span class="num">${i + 1}</span>
            <span class="title">${s.title}</span>
          </a>
        </li>
      `).join('');
    }
    if (!subnav.classList.contains('is-visible')) {
      subnav.hidden = false;
      requestAnimationFrame(() => subnav.classList.add('is-visible'));
    }
    updateCurrentStep();
  }

  // Determine which phase section the viewport is "in"
  // Rule: the phase whose section the viewport's top-third overlaps with most.
  function getActivePhaseId() {
    const probeY = 200; // px from top of viewport
    // A phase is "active" if probeY falls within its section bounds.
    for (const p of PHASES) {
      const el = document.getElementById(p.id);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (r.top <= probeY && r.bottom >= probeY) return p.id;
    }
    return null;
  }

  function updateCurrentStep() {
    if (!currentPhaseId) return;
    const probeY = 220;
    const phase = PHASES.find((p) => p.id === currentPhaseId);
    if (!phase) return;
    let activeStepId = null;
    let bestTop = -Infinity;
    phase.steps.forEach((s) => {
      const row = document.getElementById(s.id);
      if (!row) return;
      const r = row.getBoundingClientRect();
      // Active = the row whose top has just passed probeY
      if (r.top <= probeY && r.top > bestTop) {
        bestTop = r.top;
        activeStepId = s.id;
      }
    });
    listEl.querySelectorAll('a').forEach((a) => {
      a.classList.toggle('is-current', a.dataset.step === activeStepId);
    });
  }

  function onScroll() {
    const phaseId = getActivePhaseId();
    if (phaseId) {
      renderPhase(phaseId);
    } else {
      // Outside any phase - hide
      if (currentPhaseId) {
        currentPhaseId = null;
        subnav.classList.remove('is-visible');
        setTimeout(() => { if (!subnav.classList.contains('is-visible')) subnav.hidden = true }, 350);
      }
    }
  }

  // Throttled scroll
  let scrollTicking = false;
  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      requestAnimationFrame(() => {
        onScroll();
        scrollTicking = false;
      });
      scrollTicking = true;
    }
  }, { passive: true });

  // Initial check
  onScroll();

}

// ===== Smooth scroll (virker på begge spor) =====
function setupSmoothScroll() {
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const href = a.getAttribute('href');
    if (href === '#' || href === '#top') return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    // Peker lenken på et verktøykort, åpnes det først
    const card = target.classList.contains('verktoy') ? target : target.closest('.verktoy');
    if (card && !card.classList.contains('is-open')) {
      card.querySelector('.verktoy-summary')?.click();
    }
    const navHeight = document.querySelector('.nav')?.offsetHeight || 60;
    const subnav = document.querySelector('.subnav');
    const subnavHeight = (subnav && subnav.classList.contains('is-visible')) ? subnav.offsetHeight : 0;
    const top = target.getBoundingClientRect().top + window.pageYOffset - navHeight - subnavHeight - 24;
    window.scrollTo({ top, behavior: 'smooth' });
  });
}

// ===== Verktøykort (collapsible) =====
function setupVerktoy() {
  document.querySelectorAll('.verktoy').forEach((card) => {
    const summary = card.querySelector('.verktoy-summary');
    if (!summary) return;
    summary.addEventListener('click', () => {
      const wasOpen = card.classList.contains('is-open');
      card.classList.toggle('is-open');
      summary.setAttribute('aria-expanded', wasOpen ? 'false' : 'true');
    });
  });
}

// ===== Init =====
document.addEventListener('DOMContentLoaded', () => {
  setupFlipCards();
  setupPanelCards();
  setupSubnav();
  setupSmoothScroll();
  setupVerktoy();

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => { resizeFlipCards(); resizePanelCards(); });
  }
  requestAnimationFrame(() => { resizeFlipCards(); resizePanelCards(); });
  setTimeout(() => { resizeFlipCards(); resizePanelCards(); }, 400);

  const tabs = document.querySelectorAll('.phase-tab');
  tabs.forEach(t => t.addEventListener('click', () => {
    tabs.forEach(x => x.classList.remove('active'));
    t.classList.add('active');
  }));
});

let resizeTO;
window.addEventListener('resize', () => {
  clearTimeout(resizeTO);
  resizeTO = setTimeout(() => { resizeFlipCards(); resizePanelCards(); }, 120);
});
