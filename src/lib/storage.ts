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
