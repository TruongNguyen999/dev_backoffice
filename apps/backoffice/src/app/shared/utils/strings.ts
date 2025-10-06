export function isEmptyString(str?: string) {
  return str == null || str === '';
}

export function isNonEmptyData(data: any): boolean {
  if (!data) return false;
  if (Array.isArray(data)) return data.length > 0;
  if (typeof data === 'object') return Object.keys(data).length > 0;
  return false;
}

export function slug(str: string, separator?: string): string {
  str = str
    .toLowerCase()
    .replace(/[àáạảãâầấậẩẫăằắặẳẵ]/g, 'a')
    .replace(/[èéẹẻẽêềếệểễ]/g, 'e')
    .replace(/[ìíịỉĩ]/g, 'i')
    .replace(/[òóọỏõôồốộổỗơờớợởỡ]/g, 'o')
    .replace(/[ùúụủũưừứựửữ]/g, 'u')
    .replace(/[ỳýỵỷỹ]/g, 'y')
    .replace(/đ/g, 'd')
    .replace(/\s+/g, '-')
    .replace(/[^A-Za-z0-9_-]/g, '')
    .replace(/-+/g, '-');
  if (separator) {
    return str.replace(/-/g, separator);
  }
  return str;
}

export function formatWithCommas(value: number | string): string {
  if (value == null || value === '') return '';
  return new Intl.NumberFormat('en-US').format(Number(value));
}

export function parseThousand(value: string): number {
  return value ? Number(value.replace(/,/g, '')) : 0;
}
