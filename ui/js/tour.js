// Blue Hour – przewodnik po aplikacji: przyciemnione tło, podświetlony element, krótka karta z opisem.
// Kroki wskazują prawdziwe elementy interfejsu; jeśli elementu nie widać, karta staje na środku.

let ov = null, ring = null, card = null, steps = [], i = 0, onEnd = () => {}, lastFocus = null;

const visible = el => { if (!el) return false; const r = el.getBoundingClientRect(); return r.width > 4 && r.height > 4 && r.bottom > 0 && r.top < innerHeight; };

export function tourOpen() { return !!ov; }

export function startTour(list, { onFinish = () => {} } = {}) {
  endTour(false);
  steps = list; i = 0; onEnd = onFinish;
  lastFocus = document.activeElement;
  ov = document.createElement('div'); ov.id = 'tour';
  ring = document.createElement('div'); ring.className = 'tour-ring';
  card = document.createElement('div'); card.className = 'tour-card';
  card.setAttribute('role', 'dialog'); card.setAttribute('aria-modal', 'true'); card.setAttribute('aria-labelledby', 'tourTitle');
  ov.append(ring, card);
  document.body.appendChild(ov);
  ov.addEventListener('click', e => {
    const a = e.target.closest('[data-tour]')?.dataset.tour;
    if (a === 'next') go(1); else if (a === 'prev') go(-1); else if (a === 'skip' || a === 'done') endTour(true);
  });
  document.addEventListener('keydown', key, true);
  window.addEventListener('resize', place);
  show();
}

function key(e) {
  if (!ov) return;
  if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); endTour(true); }
  else if (e.key === 'ArrowRight' || (e.key === 'Enter' && !e.target.closest?.('button'))) { e.preventDefault(); e.stopPropagation(); go(1); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); go(-1); }
  else if (e.key === 'Tab') { // fokus zostaje w karcie
    const f = [...card.querySelectorAll('button')]; const k = f.indexOf(document.activeElement);
    e.preventDefault(); f[(k + (e.shiftKey ? -1 : 1) + f.length) % f.length]?.focus();
  } else if (!e.metaKey && !e.ctrlKey) { e.stopPropagation(); } // nie graj klawiaturą komputera pod przewodnikiem
}

function go(d) {
  const n = i + d;
  if (n < 0) return;
  if (n >= steps.length) { endTour(true); return; }
  i = n; show();
}

function show() {
  const s = steps[i];
  s.before?.();
  const last = i === steps.length - 1;
  card.innerHTML = `<p class="tour-count mono">${i + 1} / ${steps.length}</p>
    <h2 id="tourTitle" tabindex="-1">${s.title}</h2>
    <p>${s.text}</p>
    <div class="tour-btns">
      ${last ? '' : '<button type="button" class="ghost" data-tour="skip">Pomiń przewodnik</button>'}
      <span class="push"></span>
      ${i ? '<button type="button" class="ghost" data-tour="prev">Wstecz</button>' : ''}
      <button type="button" class="cta" data-tour="${last ? 'done' : 'next'}">${last ? 'Zaczynamy' : 'Dalej'}</button>
    </div>`;
  requestAnimationFrame(() => { place(); card.querySelector('.cta')?.focus(); });
}

function place() {
  if (!ov) return;
  const s = steps[i];
  const el = s.el ? (typeof s.el === 'function' ? s.el() : document.querySelector(s.el)) : null;
  const cw = Math.min(360, innerWidth - 32);
  card.style.width = cw + 'px';
  const ch = card.offsetHeight;
  if (!visible(el)) {
    ring.hidden = true;
    ov.classList.add('dim');
    card.style.left = (innerWidth - cw) / 2 + 'px';
    card.style.top = Math.max(24, (innerHeight - ch) / 2 - 40) + 'px';
    return;
  }
  ov.classList.remove('dim');
  ring.hidden = false;
  const r = el.getBoundingClientRect(), pad = 6;
  const top = Math.max(4, r.top - pad), left = Math.max(4, r.left - pad);
  const w = Math.min(innerWidth - 8, r.right + pad) - left, h = Math.min(innerHeight - 4, r.bottom + pad) - top;
  Object.assign(ring.style, { top: top + 'px', left: left + 'px', width: w + 'px', height: h + 'px' });
  // karta: pod elementem, nad nim, albo obok (dla wysokich elementów, np. listy lekcji)
  let cx, cy;
  if (h > innerHeight * 0.5) { cx = left + w + 16 + cw < innerWidth ? left + w + 16 : Math.max(16, left - cw - 16); cy = Math.min(Math.max(24, top + 24), innerHeight - ch - 16); }
  else if (top + h + 12 + ch < innerHeight - 8) { cy = top + h + 12; cx = left; }
  else { cy = Math.max(16, top - ch - 12); cx = left; }
  cx = Math.min(Math.max(16, cx), innerWidth - cw - 16);
  card.style.left = cx + 'px'; card.style.top = cy + 'px';
}

export function endTour(finished = true) {
  if (!ov) return;
  document.removeEventListener('keydown', key, true);
  window.removeEventListener('resize', place);
  ov.remove(); ov = ring = card = null;
  if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  if (finished) onEnd();
}
