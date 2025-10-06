const LOCALES_MAP = {
  'VN': 'vi-VN',
};

export function getLocale(countryCode: string) {
  return LOCALES_MAP[countryCode] || 'en-US';
}
