/** Web storage that fails quietly when storage is blocked. */
const store = (session: boolean): Storage | null => {
  try {
    return session ? sessionStorage : localStorage;
  } catch {
    return null;
  }
};

export function load<T extends string>(
  key: string,
  allowed: readonly T[],
  fallback: T,
  session = false,
): T {
  try {
    const v = store(session)?.getItem(key);
    return allowed.includes(v as T) ? (v as T) : fallback;
  } catch {
    return fallback;
  }
}

export function save(key: string, value: string, session = false) {
  try {
    store(session)?.setItem(key, value);
  } catch {
    // Storage blocked or full: the preference just isn't remembered.
  }
}

/** A saved list of allowed values (comma-separated), or the fallback when nothing is saved. */
export function loadList<T extends string>(key: string, allowed: readonly T[], fallback: T[]): T[] {
  try {
    const v = store(false)?.getItem(key);
    if (v === null || v === undefined) return fallback;
    return v.split(',').filter((x): x is T => allowed.includes(x as T));
  } catch {
    return fallback;
  }
}
