// Lightweight GPU-composited particle & popup micro-FX layer
// Zero canvas overhead, self-cleaning DOM elements for silky 60fps on iOS & Android.

function getFxLayer(): HTMLDivElement {
  let layer = document.getElementById('fx-layer') as HTMLDivElement | null;
  if (!layer) {
    layer = document.createElement('div');
    layer.id = 'fx-layer';
    layer.className = 'fx-layer';
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);
  }
  return layer;
}

export function spawnPointBurst(streak = 1): void {
  const layer = getFxLayer();
  const cx = window.innerWidth * 0.5;
  const cy = window.innerHeight * 0.44;

  // Floating +1 arcade popup
  const pop = document.createElement('div');
  pop.className = 'fx-float-pop fx-pop-point';
  pop.textContent = streak >= 3 ? `+1 🔥x${streak}` : '+1 PUNTO!';
  pop.style.left = `${cx}px`;
  pop.style.top = `${cy}px`;
  layer.appendChild(pop);
  window.setTimeout(() => pop.remove(), 820);

  // Star & spark particles bursting outward
  const symbols = ['★', '✦', '●', '★', '✧'];
  const colors = ['#ffd166', '#22ee78', '#ffffff', '#38bdf8', '#ffde59'];
  const count = streak >= 3 ? 18 : 13;

  for (let i = 0; i < count; i++) {
    const p = document.createElement('span');
    p.className = 'fx-particle';
    p.textContent = symbols[i % symbols.length];
    const angle = (-Math.PI * 0.92) + (Math.PI * 0.84 * (i / Math.max(1, count - 1))) + (Math.random() - 0.5) * 0.35;
    const dist = 75 + Math.random() * 115;
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist - 35;
    const rot = (Math.random() - 0.5) * 320;
    const scale = 0.8 + Math.random() * 0.8;

    p.style.left = `${cx + (Math.random() - 0.5) * 40}px`;
    p.style.top = `${cy + (Math.random() - 0.5) * 20}px`;
    p.style.color = colors[i % colors.length];
    p.style.setProperty('--dx', `${dx.toFixed(1)}px`);
    p.style.setProperty('--dy', `${dy.toFixed(1)}px`);
    p.style.setProperty('--rot', `${rot.toFixed(0)}deg`);
    p.style.setProperty('--sc', scale.toFixed(2));
    layer.appendChild(p);
    window.setTimeout(() => p.remove(), 700);
  }
}

export function spawnSkipBurst(): void {
  const layer = getFxLayer();
  const cx = window.innerWidth * 0.5;
  const cy = window.innerHeight * 0.58;

  const pop = document.createElement('div');
  pop.className = 'fx-float-pop fx-pop-skip';
  pop.textContent = 'SIGUIENTE ↓';
  pop.style.left = `${cx}px`;
  pop.style.top = `${cy}px`;
  layer.appendChild(pop);
  window.setTimeout(() => pop.remove(), 680);

  const colors = ['#ffb703', '#fb8500', '#ffe082'];
  for (let i = 0; i < 8; i++) {
    const p = document.createElement('span');
    p.className = 'fx-particle fx-particle-down';
    p.textContent = '▼';
    const dx = (Math.random() - 0.5) * 140;
    const dy = 55 + Math.random() * 95;
    p.style.left = `${cx + (Math.random() - 0.5) * 60}px`;
    p.style.top = `${cy}px`;
    p.style.color = colors[i % colors.length];
    p.style.setProperty('--dx', `${dx.toFixed(1)}px`);
    p.style.setProperty('--dy', `${dy.toFixed(1)}px`);
    p.style.setProperty('--rot', '0deg');
    p.style.setProperty('--sc', (0.7 + Math.random() * 0.5).toFixed(2));
    layer.appendChild(p);
    window.setTimeout(() => p.remove(), 600);
  }
}

export function spawnTimeoutShock(): void {
  const layer = getFxLayer();
  const flash = document.createElement('div');
  flash.className = 'fx-timeout-flash';
  layer.appendChild(flash);
  window.setTimeout(() => flash.remove(), 620);
}

export function spawnScoreStarburst(anchorEl: HTMLElement | null): void {
  if (!anchorEl) return;
  const rect = anchorEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const layer = getFxLayer();
  const colors = ['#ffd166', '#22ee78', '#38bdf8', '#ff4d6d', '#ffffff'];

  for (let i = 0; i < 16; i++) {
    const p = document.createElement('span');
    p.className = 'fx-particle';
    p.textContent = i % 2 === 0 ? '★' : '✦';
    const angle = (Math.PI * 2 * i) / 16;
    const dist = 65 + Math.random() * 75;
    p.style.left = `${cx}px`;
    p.style.top = `${cy}px`;
    p.style.color = colors[i % colors.length];
    p.style.setProperty('--dx', `${(Math.cos(angle) * dist).toFixed(1)}px`);
    p.style.setProperty('--dy', `${(Math.sin(angle) * dist).toFixed(1)}px`);
    p.style.setProperty('--rot', `${(Math.random() * 360).toFixed(0)}deg`);
    p.style.setProperty('--sc', (0.9 + Math.random() * 0.6).toFixed(2));
    layer.appendChild(p);
    window.setTimeout(() => p.remove(), 760);
  }
}
