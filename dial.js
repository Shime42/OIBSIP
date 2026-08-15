/* ============================================================
   Vault dial — the signature visual element.
   Renders a combination-lock dial into a container. Exposes methods
   to light ticks (password strength), spin (searching), lock/unlock
   the center icon, and shake (error feedback).
   ============================================================ */

const DIAL_TICK_COUNT = 24;

function renderDial(containerEl, opts = {}) {
  const size = opts.size || 132;
  const cx = size / 2;
  const cy = size / 2;
  const outerR = size / 2 - 6;
  const tickOuter = outerR - 2;
  const tickInner = outerR - 10;

  let ticks = '';
  for (let i = 0; i < DIAL_TICK_COUNT; i++) {
    const angle = (i / DIAL_TICK_COUNT) * Math.PI * 2 - Math.PI / 2;
    const x1 = cx + Math.cos(angle) * tickInner;
    const y1 = cy + Math.sin(angle) * tickInner;
    const x2 = cx + Math.cos(angle) * tickOuter;
    const y2 = cy + Math.sin(angle) * tickOuter;
    ticks += `<line class="dial-tick" data-index="${i}" x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" />`;
  }

  const hubR = outerR * 0.42;

  const lockPath = `M ${cx - 8} ${cy - 1} v -5 a 8 8 0 0 1 16 0 v 5 M ${cx - 11} ${cy - 1} h 22 v 14 h -22 z`;
  const unlockPath = `M ${cx - 8} ${cy - 1} v -5 a 8 8 0 0 1 15 -3 M ${cx - 11} ${cy - 1} h 22 v 14 h -22 z`;

  containerEl.innerHTML = `
    <svg viewBox="0 0 ${size} ${size}" data-role="dial-svg">
      <circle class="dial-ring" cx="${cx}" cy="${cy}" r="${outerR}" />
      <g data-role="ticks">${ticks}</g>
      <line class="dial-needle" data-role="needle" x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - tickInner + 4}" />
      <circle class="dial-hub" cx="${cx}" cy="${cy}" r="${hubR}" />
      <path class="dial-center-icon" data-role="center-icon" d="${lockPath}" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  `;

  const el = {
    root: containerEl,
    svg: containerEl.querySelector('[data-role="dial-svg"]'),
    ticks: Array.from(containerEl.querySelectorAll('.dial-tick')),
    needle: containerEl.querySelector('[data-role="needle"]'),
    centerIcon: containerEl.querySelector('[data-role="center-icon"]'),

    /** lightFraction: 0..1, portion of ticks to illuminate clockwise from top */
    setStrength(lightFraction) {
      const litCount = Math.round(DIAL_TICK_COUNT * lightFraction);
      el.ticks.forEach((tick, i) => {
        tick.classList.toggle('lit', i < litCount);
      });
      const angleDeg = lightFraction * 360;
      el.needle.style.transform = `rotate(${angleDeg}deg)`;
    },

    spin(onDone) {
      el.needle.classList.add('spinning');
      setTimeout(() => {
        el.needle.classList.remove('spinning');
        if (onDone) onDone();
      }, 900);
    },

    shake() {
      el.root.classList.remove('shake');
      // force reflow so animation can restart
      void el.root.offsetWidth;
      el.root.classList.add('shake');
    },

    setUnlocked(unlocked) {
      el.centerIcon.setAttribute('d', unlocked ? unlockPath : lockPath);
    },
  };

  return el;
}
