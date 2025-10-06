export function findDeepProp(obj: any, key: string, visited = new WeakSet()): any {
  try {
    if (!obj || typeof obj !== 'object') return '';

    if (visited.has(obj)) return ''; // tránh vòng lặp
    visited.add(obj);

    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      return obj[key] != null ? obj[key] : '';
    }

    for (const k in obj) {
      if (typeof obj[k] === 'object') {
        const result = findDeepProp(obj[k], key, visited);
        if (result !== '') {
          return result;
        }
      }
    }
  } catch {
    return '';
  }

  return '';
}
