// Mobile Gyroscope / Accelerated Tilt Controller
// Works consistently on iOS Safari (with iOS 13+ permission flow) and Android Chrome,
// in both portrait and landscape orientations, and in both player-facing and forehead grips.
//
// Physics:
// Using W3C DeviceOrientation Euler angles (beta, gamma), the vertical component of the
// screen's outward normal vector is:
//   nUp = cos(beta) * cos(gamma)  in [-1, +1]
//   +1 = screen flat face-up toward ceiling
//    0 = screen vertical (portrait OR landscape)
//   -1 = screen flat face-down toward floor
// Tilting rapidly UP (screen swings toward ceiling) => Correct (+1 point)
// Tilting rapidly DOWN (screen swings toward floor) => Pass (next word)

export interface TiltCallbacks {
  canInteract: () => boolean;
  onTiltUp: () => void;
  onTiltDown: () => void;
}

type PermissionStateResult = 'granted' | 'denied' | 'unsupported';

interface MotionEventWithPermission {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

const GYRO_PREF_KEY = 'charademaster_gyro_enabled_v1';
const WINDOW_MS = 220;
const MIN_DELTA = 0.30; // Rapid displacement in nUp (~20-25 deg+)
const MIN_VELOCITY = 1.45; // Accelerated/violent tilt speed (units/s)
const MIN_FROM_BASELINE = 0.22; // Prevents return-to-neutral snap-back triggers
const MIN_GYRO_RATE_DEG_S = 105; // Angular speed verification when rotationRate is available
const COOLDOWN_MS = 760;
const CALM_REARM_MS = 300;
const DEG_TO_RAD = Math.PI / 180;

let permissionState: PermissionStateResult = 'unsupported';
let gyroEnabled = loadGyroPref();

function loadGyroPref(): boolean {
  try {
    const raw = localStorage.getItem(GYRO_PREF_KEY);
    if (raw === '0') return false;
    return true;
  } catch {
    return true;
  }
}

export function isGyroSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const hasSensorApi = 'DeviceOrientationEvent' in window || 'DeviceMotionEvent' in window;
  if (!hasSensorApi) return false;
  const hasTouch =
    'ontouchstart' in window ||
    (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0) ||
    Boolean(window.matchMedia?.('(pointer: coarse)').matches) ||
    (typeof navigator !== 'undefined' && /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent));
  return hasTouch;
}

export function isGyroEnabled(): boolean {
  return gyroEnabled;
}

export function setGyroEnabled(enabled: boolean): void {
  gyroEnabled = enabled;
  try {
    localStorage.setItem(GYRO_PREF_KEY, enabled ? '1' : '0');
  } catch {
    // Ignore storage errors
  }
}

export function getGyroPermissionState(): PermissionStateResult {
  return permissionState;
}

export function needsMotionPermissionPrompt(): boolean {
  if (typeof window === 'undefined' || !gyroEnabled || permissionState !== 'unsupported') {
    return false;
  }
  const oriCtor = (window as unknown as { DeviceOrientationEvent?: MotionEventWithPermission })
    .DeviceOrientationEvent;
  const motCtor = (window as unknown as { DeviceMotionEvent?: MotionEventWithPermission })
    .DeviceMotionEvent;
  return (
    typeof oriCtor?.requestPermission === 'function' ||
    typeof motCtor?.requestPermission === 'function'
  );
}

/**
 * Must be invoked directly inside a user gesture (click/tap) so iOS 13+ Safari
 * grants DeviceOrientationEvent & DeviceMotionEvent access.
 */
export async function requestMotionPermission(): Promise<PermissionStateResult> {
  if (typeof window === 'undefined') return 'unsupported';

  const oriCtor = (window as unknown as { DeviceOrientationEvent?: MotionEventWithPermission })
    .DeviceOrientationEvent;
  const motCtor = (window as unknown as { DeviceMotionEvent?: MotionEventWithPermission })
    .DeviceMotionEvent;

  if (!oriCtor && !motCtor) {
    permissionState = 'unsupported';
    return permissionState;
  }

  const reqs: Array<Promise<'granted' | 'denied'>> = [];
  try {
    if (oriCtor && typeof oriCtor.requestPermission === 'function') {
      reqs.push(oriCtor.requestPermission());
    }
    if (motCtor && typeof motCtor.requestPermission === 'function') {
      reqs.push(motCtor.requestPermission());
    }
  } catch {
    permissionState = 'denied';
    return permissionState;
  }

  if (reqs.length === 0) {
    // Android Chrome & browsers without explicit permission gate
    permissionState = 'granted';
    return permissionState;
  }

  const results = await Promise.allSettled(reqs);
  const granted = results.some((r) => r.status === 'fulfilled' && r.value === 'granted');
  permissionState = granted ? 'granted' : 'denied';
  return permissionState;
}

interface OrientationSample {
  t: number;
  nUp: number;
}

export function attachGyroTilt(callbacks: TiltCallbacks): () => void {
  if (
    typeof window === 'undefined' ||
    !('DeviceOrientationEvent' in window || 'DeviceMotionEvent' in window)
  ) {
    return () => {};
  }

  const samples: OrientationSample[] = [];
  let baseline: number | null = null;
  let armed = true;
  let lockedUntil = 0;
  let calmSince: number | null = null;

  let hasRotationRate = false;
  let recentGyroPeak = 0;
  let recentGyroPeakAt = 0;

  const onDeviceMotion = (e: DeviceMotionEvent) => {
    if (!gyroEnabled) return;
    const rr = e.rotationRate;
    if (!rr) return;
    const b = typeof rr.beta === 'number' ? rr.beta : 0;
    const g = typeof rr.gamma === 'number' ? rr.gamma : 0;
    const speed = Math.hypot(b, g);
    if (speed > 0.5) {
      hasRotationRate = true;
    }
    const now = performance.now();
    if (now - recentGyroPeakAt > WINDOW_MS || speed > recentGyroPeak) {
      recentGyroPeak = speed;
      recentGyroPeakAt = now;
    }
  };

  const onDeviceOrientation = (e: DeviceOrientationEvent) => {
    if (!gyroEnabled) return;
    if (typeof e.beta !== 'number' || typeof e.gamma !== 'number') return;

    const now = performance.now();
    const nUp = Math.cos(e.beta * DEG_TO_RAD) * Math.cos(e.gamma * DEG_TO_RAD);

    if (baseline === null) {
      baseline = nUp;
      samples.push({ t: now, nUp });
      return;
    }

    samples.push({ t: now, nUp });
    while (samples.length > 2 && now - samples[0].t > WINDOW_MS) {
      samples.shift();
    }

    const oldest = samples[0];
    const dtSec = Math.max(0.03, (now - oldest.t) / 1000);
    const delta = nUp - oldest.nUp;
    const velocity = delta / dtSec;

    // Disarmed guard: wait for cooldown + return near neutral OR steady hold to re-arm
    if (!armed) {
      if (now >= lockedUntil) {
        const nearBaseline = Math.abs(nUp - baseline) < 0.2;
        if (Math.abs(velocity) < 0.5) {
          if (calmSince === null) calmSince = now;
        } else {
          calmSince = null;
        }
        const heldCalm = calmSince !== null && now - calmSince >= CALM_REARM_MS;
        if (nearBaseline || heldCalm) {
          armed = true;
          calmSince = null;
          baseline = heldCalm ? nUp : baseline;
          samples.length = 0;
          samples.push({ t: now, nUp });
        }
      }
      return;
    }

    // Gently track resting angle when phone is calm
    if (Math.abs(velocity) < 0.45 && Math.abs(delta) < 0.08) {
      baseline = baseline * 0.92 + nUp * 0.08;
    }

    if (!callbacks.canInteract()) return;

    // Require angular acceleration peak if gyroscope rotationRate is present
    const gyroFresh = now - recentGyroPeakAt <= WINDOW_MS + 80;
    const gyroFastEnough = !hasRotationRate || (gyroFresh && recentGyroPeak >= MIN_GYRO_RATE_DEG_S);
    if (!gyroFastEnough) return;

    const fromBaseline = nUp - baseline;

    if (delta >= MIN_DELTA && velocity >= MIN_VELOCITY && fromBaseline >= MIN_FROM_BASELINE) {
      armed = false;
      lockedUntil = now + COOLDOWN_MS;
      calmSince = null;
      samples.length = 0;
      recentGyroPeak = 0;
      callbacks.onTiltUp();
    } else if (
      delta <= -MIN_DELTA &&
      velocity <= -MIN_VELOCITY &&
      fromBaseline <= -MIN_FROM_BASELINE
    ) {
      armed = false;
      lockedUntil = now + COOLDOWN_MS;
      calmSince = null;
      samples.length = 0;
      recentGyroPeak = 0;
      callbacks.onTiltDown();
    }
  };

  window.addEventListener('devicemotion', onDeviceMotion, { passive: true });
  window.addEventListener('deviceorientation', onDeviceOrientation, { passive: true });

  return () => {
    window.removeEventListener('devicemotion', onDeviceMotion);
    window.removeEventListener('deviceorientation', onDeviceOrientation);
  };
}
