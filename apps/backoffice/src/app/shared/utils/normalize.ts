export function normalizeArray(arr: any) {
  return arr && Array.isArray(arr) ? arr : [];
}

export function normalizeObject(obj: any) {
  return obj || {};
}

export function deNormalizedObject(obj) {
  return obj ? Object.keys(obj).map(id => ({ id, ...obj[id] })) : [];
}
