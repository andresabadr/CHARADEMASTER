export interface SwipeCallbacks {
  canInteract: () => boolean;
  onDrag: (dy: number, progress: number, direction: 'up' | 'down' | 'none') => void;
  onSwipeUp: () => void;
  onSwipeDown: () => void;
  onCancel: () => void;
}

function getSwipeDistancePx(): number {
  return Math.min(64, Math.max(40, Math.round(window.innerHeight * 0.12)));
}

const FLICK_MIN_DISTANCE_PX = 24;
const FLICK_VELOCITY_PX_PER_MS = 0.48;

export function attachVerticalSwipe(
  surface: HTMLElement,
  callbacks: SwipeCallbacks
): () => void {
  let activePointerId: number | null = null;
  let startY = 0;
  let startTime = 0;
  let lastY = 0;

  const reset = () => {
    activePointerId = null;
    startY = 0;
    startTime = 0;
    lastY = 0;
  };

  const onPointerDown = (e: PointerEvent) => {
    if (!e.isPrimary || activePointerId !== null) return;
    if (!callbacks.canInteract()) return;

    // Ignore clicks on buttons or volume controls inside the stage
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, input, .volume-popover')) return;

    activePointerId = e.pointerId;
    startY = e.clientY;
    lastY = e.clientY;
    startTime = performance.now();

    try {
      surface.setPointerCapture(e.pointerId);
    } catch {
      // Safe fallback
    }
  };

  const onPointerMove = (e: PointerEvent) => {
    if (activePointerId === null || e.pointerId !== activePointerId) return;
    if (!callbacks.canInteract()) {
      reset();
      callbacks.onCancel();
      return;
    }

    lastY = e.clientY;
    const dy = lastY - startY;
    const progress = Math.min(1, Math.abs(dy) / getSwipeDistancePx());
    const direction = dy < -10 ? 'up' : dy > 10 ? 'down' : 'none';
    callbacks.onDrag(dy, progress, direction);
  };

  const finishGesture = (e: PointerEvent, cancelled: boolean) => {
    if (activePointerId === null || e.pointerId !== activePointerId) return;

    const dy = (cancelled ? 0 : e.clientY - startY);
    const dt = Math.max(1, performance.now() - startTime);
    const velocity = Math.abs(dy) / dt;

    try {
      if (surface.hasPointerCapture(e.pointerId)) {
        surface.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Safe fallback
    }

    reset();

    if (cancelled || !callbacks.canInteract()) {
      callbacks.onCancel();
      return;
    }

    const passedDistance = Math.abs(dy) >= getSwipeDistancePx();
    const passedFlick = Math.abs(dy) >= FLICK_MIN_DISTANCE_PX && velocity >= FLICK_VELOCITY_PX_PER_MS;

    if (passedDistance || passedFlick) {
      if (dy < 0) {
        callbacks.onSwipeUp();
      } else {
        callbacks.onSwipeDown();
      }
    } else {
      callbacks.onCancel();
    }
  };

  const onPointerUp = (e: PointerEvent) => finishGesture(e, false);
  const onPointerCancel = (e: PointerEvent) => finishGesture(e, true);

  // Prevent iOS Safari bounce / pull-to-refresh while swiping on the game stage
  const onTouchMove = (e: TouchEvent) => {
    if (callbacks.canInteract()) {
      e.preventDefault();
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (!callbacks.canInteract()) return;
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      callbacks.onSwipeUp();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      callbacks.onSwipeDown();
    }
  };

  surface.addEventListener('pointerdown', onPointerDown);
  surface.addEventListener('pointermove', onPointerMove);
  surface.addEventListener('pointerup', onPointerUp);
  surface.addEventListener('pointercancel', onPointerCancel);
  surface.addEventListener('touchmove', onTouchMove, { passive: false });
  window.addEventListener('keydown', onKeyDown);

  return () => {
    surface.removeEventListener('pointerdown', onPointerDown);
    surface.removeEventListener('pointermove', onPointerMove);
    surface.removeEventListener('pointerup', onPointerUp);
    surface.removeEventListener('pointercancel', onPointerCancel);
    surface.removeEventListener('touchmove', onTouchMove);
    window.removeEventListener('keydown', onKeyDown);
  };
}
