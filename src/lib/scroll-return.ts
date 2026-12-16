export type ReturnOrigin = '/' | '/projects';

export interface ReturnState {
  scrollY: number;
  carouselIndex?: number;
}

const STATE_PREFIX = 'portfolio:return:';
const LAST_ORIGIN_KEY = 'portfolio:last-origin';
const RESTORE_PENDING_KEY = 'portfolio:restore-pending';

export function saveReturnState(origin: ReturnOrigin, state: ReturnState) {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(`${STATE_PREFIX}${origin}`, JSON.stringify(state));
    window.sessionStorage.setItem(LAST_ORIGIN_KEY, origin);
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

export function getLastOrigin(): ReturnOrigin | null {
  if (typeof window === 'undefined') return null;
  try {
    const val = window.sessionStorage.getItem(LAST_ORIGIN_KEY);
    return val === '/' || val === '/projects' ? val : null;
  } catch {
    return null;
  }
}

export function hasReturnState(origin: ReturnOrigin): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(`${STATE_PREFIX}${origin}`) !== null;
  } catch {
    return false;
  }
}

export function markRestorePending(origin: ReturnOrigin) {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(RESTORE_PENDING_KEY, origin);
  } catch {
    // Ignore storage errors
  }
}

export function consumeRestoreState(origin: ReturnOrigin): ReturnState | null {
  if (typeof window === 'undefined') return null;
  try {
    const pending = window.sessionStorage.getItem(RESTORE_PENDING_KEY);
    if (pending !== origin) return null;
    window.sessionStorage.removeItem(RESTORE_PENDING_KEY);

    const raw = window.sessionStorage.getItem(`${STATE_PREFIX}${origin}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ReturnState>;
    if (typeof parsed.scrollY !== 'number') return null;
    return {
      scrollY: parsed.scrollY,
      carouselIndex:
        typeof parsed.carouselIndex === 'number' ? parsed.carouselIndex : undefined,
    };
  } catch {
    return null;
  }
}
