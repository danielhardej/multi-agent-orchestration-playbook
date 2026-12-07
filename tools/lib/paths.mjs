// Ownership uses exact paths or a single trailing folder marker.
export function validPath(path) {
  if (typeof path !== 'string' || !path || /[\\:\x00-\x1f,()?#]/.test(path)) return false;
  const base = path.endsWith('/**') ? path.slice(0, -3) : path;
  return Boolean(base) && !/[\*\[\]{}]/.test(base) && base.split('/').every(segment => segment && segment !== '.' && segment !== '..');
}

export function covers(owner, path) {
  if (!validPath(owner) || !validPath(path)) return false;
  if (!owner.endsWith('/**')) return owner === path;
  const base = owner.slice(0, -3);
  const target = path.endsWith('/**') ? path.slice(0, -3) : path;
  return target === base || target.startsWith(`${base}/`);
}

export function overlaps(first, second) {
  return covers(first, second) || covers(second, first);
}

// The intersection is the narrower path. Finite exact exclusions cannot empty a folder.
export function effectiveOverlap(first, second, firstExcept = [], secondExcept = []) {
  if (!overlaps(first, second)) return false;
  const intersection = covers(first, second) ? second : first;
  return ![...firstExcept, ...secondExcept].some(excluded => covers(excluded, intersection));
}

export function ownsPath(owner, path) {
  return owner.owns.some(owned => effectiveOverlap(owned, path, owner.except ?? []));
}