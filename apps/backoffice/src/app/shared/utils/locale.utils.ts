export function mapCountryToLang(code?: string): string {
  const upperCode = (code || '').toUpperCase();

  switch (upperCode) {
    case 'VN':
      return 'vi';
    case 'US':
    case 'EN':
      return 'en';
    default:
      return 'vi'; // 👉 fallback ngôn ngữ mặc định (nên dùng 'vi' cho người dùng VN)
  }
}

export function mapCountryToLocale(code?: string): string {
  const upperCode = (code || '').toUpperCase();

  switch (upperCode) {
    case 'VN':
      return 'vi-VN';
    case 'US':
    case 'EN':
      return 'en-US';
    default:
      return 'vi-VN'; // 👉 fallback locale mặc định
  }
}