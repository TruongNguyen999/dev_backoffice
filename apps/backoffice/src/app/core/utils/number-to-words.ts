export function toVietnamese(num: number): string {
  if (num === 0) return 'Không đồng';

  const unitWords = ['', 'nghìn', 'triệu', 'tỷ', 'nghìn tỷ', 'triệu tỷ'];
  const numberWords = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];

  function readTriple(num: number): string {
    let str = '';
    const hundred = Math.floor(num / 100);
    const ten = Math.floor((num % 100) / 10);
    const unit = num % 10;

    if (hundred > 0) {
      str += numberWords[hundred] + ' trăm';
      if (ten === 0 && unit > 0) str += ' linh';
    }

    if (ten > 1) {
      str += ' ' + numberWords[ten] + ' mươi';
      if (unit === 1) str += ' mốt';
      else if (unit === 5) str += ' lăm';
      else if (unit > 0) str += ' ' + numberWords[unit];
    } else if (ten === 1) {
      str += ' mười';
      if (unit === 1) str += ' một';
      else if (unit === 5) str += ' lăm';
      else if (unit > 0) str += ' ' + numberWords[unit];
    } else if (ten === 0 && unit > 0) {
      str += ' ' + numberWords[unit];
    }

    return str.trim();
  }

  let result = '';
  let unitIndex = 0;

  while (num > 0) {
    const chunk = num % 1000;
    if (chunk > 0) {
      result = readTriple(chunk) + ' ' + unitWords[unitIndex] + ' ' + result;
    }
    num = Math.floor(num / 1000);
    unitIndex++;
  }

  return result.trim() + ' đồng';
}

export function capitalizeFirstLetter(text: string): string {
  if (!text) return text;
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
}
