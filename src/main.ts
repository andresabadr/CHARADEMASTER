import './styles.css';
import {
  CATEGORIES,
  addCustomWord,
  getCategoryById,
  getCategoryWords,
  getCustomWords,
  getHighScore,
  removeCustomWord
} from './data/categories';
import { GameEngine, GameSnapshot, ROUND_TIME_MS, WORD_TIME_MS } from './game/engine';
import { soundEngine } from './audio/soundEngine';
import { attachVerticalSwipe } from './ui/gestures';
import {
  attachGyroTilt,
  isGyroEnabled,
  isGyroSupported,
  needsMotionPermissionPrompt,
  requestMotionPermission,
  setGyroEnabled
} from './ui/motion';
import {
  spawnPointBurst,
  spawnScoreStarburst,
  spawnSkipBurst,
  spawnTimeoutShock
} from './ui/fx';

const app = document.getElementById('app') as HTMLDivElement;

let selectedCategoryId: string = CATEGORIES[0].id;
let modalCategoryId: string | null = null;
let modalError = '';
let rulesOpen = false;
let detachSwipe: (() => void) | null = null;
let detachGyro: (() => void) | null = null;
let detachVolOutside: (() => void) | null = null;
let scoreCountTimerId: number | null = null;
let lastRenderedSecond = -1;

function getVolumeIcon(vol: number): string {
  if (vol <= 0.001) return '🔇';
  if (vol < 0.4) return '🔈';
  if (vol < 0.75) return '🔉';
  return '🔊';
}

function renderVolumeControlHtml(prefix: string, small = false): string {
  const vol = soundEngine.getVolume();
  const pct = Math.round(vol * 100);
  const icon = getVolumeIcon(vol);
  return `
    <div class="volume-control" id="${prefix}-vol-wrap">
      <button
        type="button"
        class="arcade-icon-btn ${small ? 'arcade-icon-sm' : ''}"
        id="${prefix}-vol-btn"
        aria-label="Control de volumen (${pct}%)"
        aria-expanded="false"
      >${icon}</button>
      <div class="volume-popover" id="${prefix}-vol-pop" hidden>
        <button
          type="button"
          class="vol-mute-btn"
          id="${prefix}-vol-mute"
          aria-label="${pct === 0 ? 'Activar sonido' : 'Silenciar'}"
        >${icon}</button>
        <input
          type="range"
          class="vol-slider"
          id="${prefix}-vol-range"
          min="0"
          max="100"
          step="5"
          value="${pct}"
          aria-label="Volumen"
        />
        <span class="vol-pct" id="${prefix}-vol-pct">${pct}%</span>
      </div>
    </div>
  `;
}

function cleanupVolumeControl(): void {
  if (detachVolOutside) {
    detachVolOutside();
    detachVolOutside = null;
  }
}

function bindVolumeControl(prefix: string): void {
  cleanupVolumeControl();
  const wrap = document.getElementById(`${prefix}-vol-wrap`);
  const btn = document.getElementById(`${prefix}-vol-btn`);
  const pop = document.getElementById(`${prefix}-vol-pop`);
  const muteBtn = document.getElementById(`${prefix}-vol-mute`);
  const range = document.getElementById(`${prefix}-vol-range`) as HTMLInputElement | null;
  const pctEl = document.getElementById(`${prefix}-vol-pct`);
  if (!wrap || !btn || !pop || !muteBtn || !range || !pctEl) return;

  const syncUi = () => {
    const vol = soundEngine.getVolume();
    const pct = Math.round(vol * 100);
    const icon = getVolumeIcon(vol);
    btn.textContent = icon;
    btn.setAttribute('aria-label', `Control de volumen (${pct}%)`);
    muteBtn.textContent = icon;
    muteBtn.setAttribute('aria-label', pct === 0 ? 'Activar sonido' : 'Silenciar');
    range.value = String(pct);
    pctEl.textContent = `${pct}%`;
  };

  const setOpen = (open: boolean) => {
    pop.hidden = !open;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.classList.toggle('vol-open', open);
  };

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    soundEngine.unlock();
    const nextOpen = pop.hidden;
    setOpen(nextOpen);
    if (nextOpen) soundEngine.playTap();
  });

  muteBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    soundEngine.unlock();
    soundEngine.toggleMute();
    syncUi();
    if (!soundEngine.isMuted()) soundEngine.playTap();
  });

  range.addEventListener('input', () => {
    soundEngine.unlock();
    soundEngine.setVolume(Number(range.value) / 100);
    syncUi();
  });

  range.addEventListener('change', () => {
    soundEngine.unlock();
    soundEngine.playTap();
  });

  const onOutside = (e: PointerEvent) => {
    if (!pop.hidden && !wrap.contains(e.target as Node)) {
      setOpen(false);
    }
  };
  document.addEventListener('pointerdown', onOutside);
  detachVolOutside = () => document.removeEventListener('pointerdown', onOutside);
}

function formatRoundClock(ms: number): string {
  const totalSec = Math.ceil(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderHome(): void {
  cleanupSwipe();
  cleanupGyro();
  cleanupScoreCounter();
  cleanupVolumeControl();
  const gyroOn = isGyroEnabled();
  const gyroAvail = isGyroSupported();
  const selectedCat = getCategoryById(selectedCategoryId) ?? CATEGORIES[0];
  const selectedCount = getCategoryWords(selectedCat.id).length;

  const cardsHtml = CATEGORIES.map((cat) => {
    const isSelected = cat.id === selectedCat.id;
    const count = getCategoryWords(cat.id).length;
    const best = getHighScore(cat.id);
    const mixClass = cat.isMix ? 'cat-card-featured' : '';
    return `
      <button
        type="button"
        class="cat-card ${mixClass} ${isSelected ? 'selected' : ''}"
        data-cat-id="${cat.id}"
        style="--cat-color: ${cat.color}; --cat-accent: ${cat.accent};"
      >
        ${isSelected ? '<span class="cat-check" aria-hidden="true">✓</span>' : ''}
        <div class="cat-card-top">
          <span class="cat-icon-badge" aria-hidden="true">${cat.icon}</span>
          ${best > 0 ? `<span class="cat-best" title="Récord">★ ${best}</span>` : ''}
        </div>
        <div class="cat-copy">
          <div class="cat-name">${escapeHtml(cat.name)}</div>
          <div class="cat-meta">${cat.isMix ? `Todas las categorías · ${count} palabras` : `${count} palabras`}</div>
        </div>
      </button>
    `;
  }).join('');

  const modalHtml = modalCategoryId ? renderCustomWordsModal(modalCategoryId) : '';

  app.innerHTML = `
    <div class="screen screen-home">
      <div class="stage-rays" aria-hidden="true"></div>
      <header class="home-header">
        <div class="brand">
          <div class="brand-emblem" aria-hidden="true">🎭</div>
          <div class="brand-lockup">
            <h1 class="brand-title"><span>CHARADE</span><em>MASTER</em></h1>
            <div class="brand-chips">
              <span class="chip">⏱ 20s / palabra</span>
              <span class="chip">🏁 2 min</span>
            </div>
          </div>
        </div>
        ${renderVolumeControlHtml('home', false)}
      </header>

      <section class="rules-strip" aria-label="Controles del juego">
        <div class="rule-pill rule-up">
          <span class="rule-badge">▲</span>
          <span>Arriba = <strong>Correcto</strong></span>
        </div>
        <div class="rule-pill rule-down">
          <span class="rule-badge">▼</span>
          <span>Abajo = <strong>Pasar</strong></span>
        </div>
      </section>

      <section class="rules-info-wrap">
        <button
          type="button"
          class="rules-toggle-btn ${rulesOpen ? 'open' : ''}"
          id="btn-toggle-rules"
          aria-expanded="${rulesOpen ? 'true' : 'false'}"
        >
          <span class="rules-toggle-left">
            <span class="rules-toggle-icon" aria-hidden="true">ℹ️</span>
            <span>Reglas, tiempos y cómo jugar</span>
          </span>
          <span class="rules-toggle-caret" aria-hidden="true">${rulesOpen ? '▲' : '▼'}</span>
        </button>
        ${
          rulesOpen
            ? `
          <div class="rules-drawer" role="region" aria-label="Explicación del juego">
            <p class="rules-lead">
              Elige un mazo, muestra el celular a tu equipo (o actúa la palabra) y consigue la mayor cantidad de aciertos antes de que se acabe el tiempo.
            </p>
            <ul class="rules-list">
              <li><strong>⏱ 20 segundos por palabra:</strong> el reloj aparece encima de cada palabra. Al llegar a 0 suena una alarma fuerte y pasa automáticamente a la siguiente.</li>
              <li><strong>🏁 2 minutos por ronda:</strong> al terminar el tiempo total suena la fanfarria de <em>FIN DEL JUEGO</em> y se suman tus puntos por acierto.</li>
              <li><strong>👆 Deslizar en pantalla:</strong> desliza hacia arriba para <strong>Correcto (+1 punto)</strong> y hacia abajo para <strong>Pasar</strong>.</li>
              <li><strong>📳 Giroscopio móvil:</strong> inclina rápidamente el celular <strong>hacia arriba</strong> para <strong>Correcto</strong> e inclínalo rápido <strong>hacia abajo</strong> para <strong>Pasar</strong>.</li>
            </ul>
            ${
              gyroAvail
                ? `
              <button type="button" class="gyro-pref-btn ${gyroOn ? 'on' : 'off'}" id="btn-toggle-gyro-home">
                <span>📳 Giroscopio en móvil: <strong>${gyroOn ? 'ACTIVADO' : 'DESACTIVADO'}</strong></span>
                <span class="gyro-pill-state">${gyroOn ? 'ON' : 'OFF'}</span>
              </button>
            `
                : ''
            }
          </div>
        `
            : ''
        }
      </section>

      <section class="categories-section">
        <div class="section-row">
          <h2>Elige tu mazo</h2>
          ${
            !selectedCat.isMix
              ? `<button type="button" class="mini-arcade-btn" id="btn-open-words">+ Palabras</button>`
              : '<span class="mix-hint">Todas mezcladas</span>'
          }
        </div>
        <div class="categories-grid" role="listbox" aria-label="Categorías">
          ${cardsHtml}
        </div>
      </section>

      <footer class="home-footer">
        <button
          type="button"
          class="btn-arcade-play"
          id="btn-start-game"
        >
          <span class="play-gloss" aria-hidden="true"></span>
          <span class="play-main">▶ ¡JUGAR ${escapeHtml(selectedCat.name.toUpperCase())}!</span>
          <span class="play-sub">${selectedCount} cartas · 02:00</span>
        </button>
        <p class="app-credit">
          creado por <a href="https://andresabadr.com" target="_blank" rel="noopener noreferrer">andresabadr.com</a>
        </p>
      </footer>
      ${modalHtml}
    </div>
  `;

  bindVolumeControl('home');

  document.querySelectorAll<HTMLButtonElement>('.cat-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.catId;
      if (id && id !== selectedCategoryId) {
        soundEngine.unlock();
        soundEngine.playTap();
        selectedCategoryId = id;
        renderHome();
      }
    });
  });

  document.getElementById('btn-open-words')?.addEventListener('click', () => {
    soundEngine.unlock();
    soundEngine.playTap();
    modalCategoryId = selectedCat.id;
    modalError = '';
    renderHome();
  });

  document.getElementById('btn-toggle-rules')?.addEventListener('click', () => {
    soundEngine.unlock();
    soundEngine.playTap();
    rulesOpen = !rulesOpen;
    renderHome();
  });

  document.getElementById('btn-toggle-gyro-home')?.addEventListener('click', async () => {
    soundEngine.unlock();
    soundEngine.playTap();
    const next = !isGyroEnabled();
    setGyroEnabled(next);
    if (next) {
      await requestMotionPermission();
    }
    renderHome();
  });

  document.getElementById('btn-start-game')?.addEventListener('click', async () => {
    soundEngine.unlock();
    if (isGyroEnabled() && isGyroSupported()) {
      if (needsMotionPermissionPrompt()) {
        await requestMotionPermission();
      } else {
        void requestMotionPermission();
      }
    }
    engine.startGame(selectedCat);
  });

  if (modalCategoryId) {
    bindModalEvents(modalCategoryId);
  }
}

function renderCustomWordsModal(categoryId: string): string {
  const cat = getCategoryById(categoryId);
  if (!cat) return '';
  const custom = getCustomWords(categoryId);

  const listHtml =
    custom.length === 0
      ? `<p class="modal-empty">Aún no has agregado cartas propias a ${escapeHtml(cat.name)}.</p>`
      : `<ul class="custom-words-list">
          ${custom
            .map(
              (w) => `
            <li class="custom-word-item">
              <span>${escapeHtml(w)}</span>
              <button type="button" class="btn-delete-word" data-word="${escapeHtml(w)}" aria-label="Eliminar ${escapeHtml(w)}">✕</button>
            </li>
          `
            )
            .join('')}
        </ul>`;

  return `
    <div class="modal-backdrop" id="modal-backdrop">
      <div class="modal-sheet" role="dialog" aria-modal="true" aria-label="Añadir palabras">
        <div class="modal-header">
          <h3>${cat.icon} Cartas en ${escapeHtml(cat.name)}</h3>
          <button type="button" class="arcade-icon-btn arcade-icon-sm" id="btn-close-modal" aria-label="Cerrar">✕</button>
        </div>
        <form class="add-word-form" id="add-word-form">
          <input
            type="text"
            id="input-custom-word"
            class="word-input"
            placeholder="Nueva palabra..."
            maxlength="48"
            autocomplete="off"
          />
          <button type="submit" class="btn-add-submit">Añadir</button>
        </form>
        ${modalError ? `<p class="modal-error">${escapeHtml(modalError)}</p>` : ''}
        <div class="modal-body">${listHtml}</div>
      </div>
    </div>
  `;
}

function bindModalEvents(categoryId: string): void {
  const backdrop = document.getElementById('modal-backdrop');
  const closeBtn = document.getElementById('btn-close-modal');
  const form = document.getElementById('add-word-form') as HTMLFormElement | null;
  const input = document.getElementById('input-custom-word') as HTMLInputElement | null;

  const close = () => {
    soundEngine.playTap();
    modalCategoryId = null;
    modalError = '';
    renderHome();
  };

  closeBtn?.addEventListener('click', close);
  backdrop?.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const res = addCustomWord(categoryId, input?.value ?? '');
    if (!res.ok) {
      modalError = res.reason ?? 'No se pudo añadir.';
    } else {
      soundEngine.playTap();
      modalError = '';
    }
    renderHome();
    document.getElementById('input-custom-word')?.focus();
  });

  document.querySelectorAll<HTMLButtonElement>('.btn-delete-word').forEach((btn) => {
    btn.addEventListener('click', () => {
      const w = btn.dataset.word;
      if (w) {
        soundEngine.playTap();
        removeCustomWord(categoryId, w);
        renderHome();
      }
    });
  });
}

function renderCountdown(snap: GameSnapshot): void {
  cleanupSwipe();
  cleanupGyro();
  cleanupScoreCounter();
  cleanupVolumeControl();
  const cat = snap.category!;
  app.innerHTML = `
    <div class="screen screen-countdown" style="--cat-color: ${cat.color};">
      <div class="stage-rays" aria-hidden="true"></div>
      <div class="countdown-cat">${cat.icon} ${escapeHtml(cat.name)}</div>
      <div class="countdown-label">¡PREPÁRATE!</div>
      <div class="countdown-ring-wrap">
        <div class="countdown-ripple" aria-hidden="true"></div>
        <div class="countdown-number">${snap.countdownValue}</div>
      </div>
      <div class="countdown-hints">
        <span class="hint-chip chip-up">▲ Arriba: Punto</span>
        <span class="hint-chip chip-down">▼ Abajo: Pasar</span>
      </div>
    </div>
  `;
}

function renderPlaying(snap: GameSnapshot): void {
  cleanupVolumeControl();
  const cat = snap.category!;
  const gyroAvail = isGyroSupported();
  const gyroOn = isGyroEnabled();
  const wordSecs = Math.ceil(snap.wordRemainingMs / 1000);
  lastRenderedSecond = wordSecs;
  const wordPct = Math.max(0, Math.min(100, (snap.wordRemainingMs / WORD_TIME_MS) * 100));
  const roundPct = Math.max(0, Math.min(100, (snap.roundRemainingMs / ROUND_TIME_MS) * 100));
  const isUrgent = wordSecs <= 5 && snap.feedbackState === 'none';

  const cardStateClass =
    snap.feedbackState === 'point'
      ? 'card-exit-up'
      : snap.feedbackState === 'skip'
        ? 'card-exit-down'
        : snap.feedbackState === 'timeout'
          ? 'card-timeout'
          : '';

  const deckLiftClass =
    snap.feedbackState === 'point' || snap.feedbackState === 'skip' ? 'deck-promote' : '';

  const streakHtml =
    snap.streak >= 2
      ? `<span class="hud-streak" aria-label="Racha de ${snap.streak}">🔥 x${snap.streak}</span>`
      : '';

  app.innerHTML = `
    <div class="screen screen-playing state-${snap.feedbackState}" id="play-stage" style="--cat-color: ${cat.color};">
      <div class="stage-rays stage-rays-subtle" aria-hidden="true"></div>
      <header class="play-hud">
        <button type="button" class="arcade-icon-btn arcade-icon-sm" id="btn-exit" aria-label="Salir">✕</button>

        <div class="hud-center">
          <div class="hud-clock-pill ${snap.roundRemainingMs <= 10_000 ? 'urgent' : ''}">
            <span class="hud-clock-icon" aria-hidden="true">⏱</span>
            <span class="hud-round-timer" id="hud-round-clock">${formatRoundClock(snap.roundRemainingMs)}</span>
          </div>
          <div class="hud-round-bar">
            <div class="hud-round-bar-fill" id="hud-round-fill" style="width: ${roundPct}%"></div>
          </div>
        </div>

        <div class="hud-right">
          ${streakHtml}
          <div class="hud-score ${snap.feedbackState === 'point' ? 'score-pop' : ''}" aria-label="Puntos">
            <span class="hud-score-val">${snap.score}</span>
            <span class="hud-score-lbl">PTS</span>
          </div>
          ${
            gyroAvail
              ? `<button type="button" class="arcade-icon-btn arcade-icon-sm gyro-hud-btn ${gyroOn ? 'active' : ''}" id="btn-play-gyro" aria-label="${gyroOn ? 'Desactivar giroscopio' : 'Activar giroscopio'}" title="Giroscopio">📳</button>`
              : ''
          }
          ${renderVolumeControlHtml('play', true)}
        </div>
      </header>

      <div class="swipe-zone-hint hint-top" id="hint-top">
        <span class="hint-arrow">▲</span>
        <span>${gyroAvail && gyroOn ? 'ARRIBA O INCLINA ▲ · CORRECTO' : 'DESLIZA ARRIBA · CORRECTO'}</span>
      </div>

      <main class="play-arena">
        <div class="deck-stack ${deckLiftClass}">
          <div class="deck-under deck-under-2" aria-hidden="true"></div>
          <div class="deck-under deck-under-1" aria-hidden="true"></div>

          <div class="word-card ${cardStateClass}" id="word-card">
            <div class="card-ribbon">
              <span>${cat.icon} ${escapeHtml(cat.name)}</span>
            </div>

            <div class="word-timer-box ${isUrgent ? 'urgent' : ''}" id="word-timer-box">
              <div class="word-timer-row">
                <span class="word-timer-label">TIEMPO</span>
                <span class="word-timer-value" id="word-timer-val">${wordSecs}s</span>
              </div>
              <div class="word-timer-track">
                <div class="word-timer-fill" id="word-timer-fill" style="width: ${wordPct}%"></div>
              </div>
            </div>

            <div class="word-stage">
              <div class="word-text">${escapeHtml(snap.currentWord)}</div>
            </div>

            <div class="swipe-stamp stamp-point ${snap.feedbackState === 'point' ? 'stamped' : ''}" id="stamp-point">
              ¡PUNTO! +1
            </div>
            <div class="swipe-stamp stamp-skip ${snap.feedbackState === 'skip' ? 'stamped' : ''}" id="stamp-skip">
              PASAR ↓
            </div>
            ${
              snap.feedbackState === 'timeout'
                ? '<div class="swipe-stamp stamp-timeout stamped">🔔 ¡TIEMPO!</div>'
                : ''
            }
          </div>
        </div>
      </main>

      <div class="swipe-zone-hint hint-bottom" id="hint-bottom">
        <span>${gyroAvail && gyroOn ? 'ABAJO O INCLINA ▼ · PASAR' : 'DESLIZA ABAJO · PASAR'}</span>
        <span class="hint-arrow">▼</span>
      </div>
    </div>
  `;

  if (snap.feedbackState === 'point') {
    spawnPointBurst(snap.streak);
  } else if (snap.feedbackState === 'skip') {
    spawnSkipBurst();
  } else if (snap.feedbackState === 'timeout') {
    spawnTimeoutShock();
  }

  document.getElementById('btn-exit')?.addEventListener('click', () => {
    soundEngine.playTap();
    engine.exitToHome();
  });

  document.getElementById('btn-play-gyro')?.addEventListener('click', async () => {
    soundEngine.unlock();
    soundEngine.playTap();
    const next = !isGyroEnabled();
    setGyroEnabled(next);
    if (next) {
      await requestMotionPermission();
    }
    const btn = document.getElementById('btn-play-gyro');
    btn?.classList.toggle('active', next);
    const topHint = document.getElementById('hint-top')?.querySelector('span:last-child');
    const botHint = document.getElementById('hint-bottom')?.querySelector('span:first-child');
    if (topHint) topHint.textContent = next ? 'ARRIBA O INCLINA ▲ · CORRECTO' : 'DESLIZA ARRIBA · CORRECTO';
    if (botHint) botHint.textContent = next ? 'ABAJO O INCLINA ▼ · PASAR' : 'DESLIZA ABAJO · PASAR';
  });

  bindVolumeControl('play');

  bindPlaySwipe();
  ensurePlayGyro();
}

function updatePlayingTimers(snap: GameSnapshot): void {
  const roundClock = document.getElementById('hud-round-clock');
  const roundFill = document.getElementById('hud-round-fill');
  const roundPill = roundClock?.parentElement;
  const wordTimerBox = document.getElementById('word-timer-box');
  const wordTimerVal = document.getElementById('word-timer-val');
  const wordTimerFill = document.getElementById('word-timer-fill');

  if (roundClock) {
    roundClock.textContent = formatRoundClock(snap.roundRemainingMs);
  }
  if (roundPill) {
    roundPill.classList.toggle('urgent', snap.roundRemainingMs <= 10_000);
  }
  if (roundFill) {
    const pct = Math.max(0, Math.min(100, (snap.roundRemainingMs / ROUND_TIME_MS) * 100));
    roundFill.style.width = `${pct}%`;
  }

  if (snap.feedbackState === 'none') {
    const secs = Math.ceil(snap.wordRemainingMs / 1000);
    const pct = Math.max(0, Math.min(100, (snap.wordRemainingMs / WORD_TIME_MS) * 100));
    if (wordTimerVal) {
      wordTimerVal.textContent = `${secs}s`;
      if (secs !== lastRenderedSecond && secs <= 5 && secs > 0) {
        wordTimerVal.classList.remove('sec-tick');
        void wordTimerVal.offsetWidth;
        wordTimerVal.classList.add('sec-tick');
      }
      lastRenderedSecond = secs;
    }
    if (wordTimerFill) wordTimerFill.style.width = `${pct}%`;
    if (wordTimerBox) wordTimerBox.classList.toggle('urgent', secs <= 5);
  }
}

function cleanupSwipe(): void {
  if (detachSwipe) {
    detachSwipe();
    detachSwipe = null;
  }
}

function cleanupGyro(): void {
  if (detachGyro) {
    detachGyro();
    detachGyro = null;
  }
}

function ensurePlayGyro(): void {
  if (detachGyro) return;
  detachGyro = attachGyroTilt({
    canInteract: () => engine.canSwipe(),
    onTiltUp: () => engine.recordPoint(),
    onTiltDown: () => engine.recordSkip()
  });
}

function bindPlaySwipe(): void {
  cleanupSwipe();
  const stage = document.getElementById('play-stage');
  const card = document.getElementById('word-card');
  const hintTop = document.getElementById('hint-top');
  const hintBottom = document.getElementById('hint-bottom');
  const stampPoint = document.getElementById('stamp-point');
  const stampSkip = document.getElementById('stamp-skip');
  if (!stage || !card) return;

  detachSwipe = attachVerticalSwipe(stage, {
    canInteract: () => engine.canSwipe(),
    onDrag: (dy, progress, direction) => {
      card.style.animation = 'none';
      card.style.transition = 'none';
      const maxDrag = Math.min(220, Math.max(90, Math.round(window.innerHeight * 0.34)));
      const clampedY = Math.max(-maxDrag, Math.min(maxDrag, dy * 0.8));
      const tilt = direction === 'up' ? -progress * 3.2 : direction === 'down' ? progress * 3.2 : 0;
      const scale = 1 - progress * 0.025;
      card.style.transform = `translate3d(0, ${clampedY}px, 0) rotate(${tilt.toFixed(2)}deg) scale(${scale.toFixed(3)})`;

      card.classList.toggle('drag-up', direction === 'up');
      card.classList.toggle('drag-down', direction === 'down');
      stage.classList.toggle('stage-drag-up', direction === 'up' && progress > 0.2);
      stage.classList.toggle('stage-drag-down', direction === 'down' && progress > 0.2);
      hintTop?.classList.toggle('active', direction === 'up' && progress > 0.22);
      hintBottom?.classList.toggle('active', direction === 'down' && progress > 0.22);

      if (stampPoint) {
        const op = direction === 'up' ? Math.min(1, progress * 1.15) : 0;
        stampPoint.style.opacity = String(op);
        stampPoint.style.transform = `translate(-50%, -50%) rotate(-8deg) scale(${(0.72 + op * 0.32).toFixed(2)})`;
      }
      if (stampSkip) {
        const op = direction === 'down' ? Math.min(1, progress * 1.15) : 0;
        stampSkip.style.opacity = String(op);
        stampSkip.style.transform = `translate(-50%, -50%) rotate(7deg) scale(${(0.72 + op * 0.32).toFixed(2)})`;
      }
    },
    onSwipeUp: () => {
      card.style.transition = '';
      card.style.transform = '';
      stage.classList.remove('stage-drag-up', 'stage-drag-down');
      engine.recordPoint();
    },
    onSwipeDown: () => {
      card.style.transition = '';
      card.style.transform = '';
      stage.classList.remove('stage-drag-up', 'stage-drag-down');
      engine.recordSkip();
    },
    onCancel: () => {
      card.style.transition = 'transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1)';
      card.style.transform = 'translate3d(0, 0, 0)';
      card.classList.remove('drag-up', 'drag-down');
      stage.classList.remove('stage-drag-up', 'stage-drag-down');
      hintTop?.classList.remove('active');
      hintBottom?.classList.remove('active');
      if (stampPoint) stampPoint.style.opacity = '0';
      if (stampSkip) stampSkip.style.opacity = '0';
    }
  });
}

function cleanupScoreCounter(): void {
  if (scoreCountTimerId !== null) {
    clearInterval(scoreCountTimerId);
    scoreCountTimerId = null;
  }
}

function renderFanfareConfetti(): string {
  const colors = ['#ffd166', '#22ee78', '#38bdf8', '#ff4d6d', '#ff9f1c', '#c084fc'];
  const pieces = Array.from({ length: 34 }, (_, i) => {
    const left = ((i * 29) % 96) + 2;
    const delay = (i * 67) % 800;
    const dur = 1650 + ((i * 181) % 1300);
    const drift = (i % 2 === 0 ? 1 : -1) * (18 + ((i * 17) % 52));
    const rot = 260 + ((i * 71) % 520);
    const color = colors[i % colors.length];
    const shape = i % 3 === 0 ? 'confetti-round' : '';
    return `<span class="confetti-piece ${shape}" style="left:${left}%;background:${color};--delay:${delay}ms;--dur:${dur}ms;--drift:${drift}px;--rot:${rot}deg;"></span>`;
  }).join('');
  return `<div class="fanfare-confetti" aria-hidden="true">${pieces}</div>`;
}

function renderResults(snap: GameSnapshot): void {
  cleanupSwipe();
  cleanupGyro();
  cleanupScoreCounter();
  cleanupVolumeControl();
  const cat = snap.category!;
  const best = getHighScore(cat.id);

  const historyHtml =
    snap.history.length === 0
      ? `<p class="results-empty">No se completó ninguna palabra en esta ronda.</p>`
      : `<ul class="results-list">
          ${snap.history
            .map((item) => {
              const cls =
                item.outcome === 'point'
                  ? 'res-point'
                  : item.outcome === 'skip'
                    ? 'res-skip'
                    : 'res-timeout';
              const badge =
                item.outcome === 'point'
                  ? '✓ +1 Punto'
                  : item.outcome === 'skip'
                    ? '↓ Pasada'
                    : '⏱ Tiempo';
              return `
                <li class="results-item ${cls}">
                  <span class="results-word">${escapeHtml(item.word)}</span>
                  <span class="results-tag">${badge}</span>
                </li>
              `;
            })
            .join('')}
        </ul>`;

  app.innerHTML = `
    <div class="screen screen-results" style="--cat-color: ${cat.color};">
      <div class="stage-rays stage-rays-party" aria-hidden="true"></div>
      ${renderFanfareConfetti()}
      <header class="results-header fanfare-header">
        <div class="fanfare-trophy" aria-hidden="true">${snap.score >= 5 ? '🏆' : '🎉'}</div>
        <div class="results-cat">${cat.icon} ${escapeHtml(cat.name)}</div>
        <h1 class="fanfare-title">FIN DEL JUEGO</h1>
        ${snap.isNewRecord && snap.score > 0 ? `<div class="record-banner">★ ¡NUEVO RÉCORD! ★</div>` : ''}
      </header>

      <section class="score-hero fanfare-card">
        <div class="score-big" id="results-score-count">0</div>
        <div class="score-caption">TOTAL DE PUNTOS POR ACIERTO</div>
        <div class="score-stats">
          <div class="stat-box stat-hits">
            <span class="stat-val">${snap.score}</span>
            <span class="stat-lbl">Aciertos</span>
          </div>
          <div class="stat-box">
            <span class="stat-val">${snap.skippedCount}</span>
            <span class="stat-lbl">Pasadas</span>
          </div>
          <div class="stat-box">
            <span class="stat-val">${snap.timeoutCount}</span>
            <span class="stat-lbl">Sin tiempo</span>
          </div>
          <div class="stat-box stat-best">
            <span class="stat-val">★ ${best}</span>
            <span class="stat-lbl">Récord</span>
          </div>
        </div>
      </section>

      <section class="results-history">
        <h2>Cartas jugadas (${snap.history.length})</h2>
        ${historyHtml}
      </section>

      <footer class="results-footer">
        <div class="results-actions">
          <button type="button" class="btn-arcade-play btn-replay" id="btn-replay">
            <span class="play-gloss" aria-hidden="true"></span>
            <span>↻ JUGAR DE NUEVO</span>
          </button>
          <button type="button" class="btn-arcade-secondary" id="btn-change-cat">CAMBIAR MAZO</button>
        </div>
        <p class="app-credit">
          creado por <a href="https://andresabadr.com" target="_blank" rel="noopener noreferrer">andresabadr.com</a>
        </p>
      </footer>
    </div>
  `;

  if (snap.score > 0) {
    const scoreEl = document.getElementById('results-score-count');
    let shown = 0;
    const stepMs = Math.max(55, Math.min(180, Math.floor(1100 / snap.score)));
    scoreCountTimerId = window.setInterval(() => {
      shown += 1;
      if (scoreEl) {
        scoreEl.textContent = String(shown);
        scoreEl.classList.remove('score-bump');
        void scoreEl.offsetWidth;
        scoreEl.classList.add('score-bump');
      }
      soundEngine.playScoreCountTick(shown);
      if (shown >= snap.score) {
        cleanupScoreCounter();
        spawnScoreStarburst(scoreEl);
      }
    }, stepMs);
  }

  document.getElementById('btn-replay')?.addEventListener('click', () => {
    cleanupScoreCounter();
    engine.startGame(cat);
  });

  document.getElementById('btn-change-cat')?.addEventListener('click', () => {
    cleanupScoreCounter();
    soundEngine.playTap();
    engine.exitToHome();
  });
}

function render(snap: GameSnapshot): void {
  switch (snap.screen) {
    case 'home':
      renderHome();
      break;
    case 'countdown':
      renderCountdown(snap);
      break;
    case 'playing':
      renderPlaying(snap);
      break;
    case 'results':
      renderResults(snap);
      break;
  }
}

const engine = new GameEngine(render, updatePlayingTimers);

render(engine.getSnapshot());
