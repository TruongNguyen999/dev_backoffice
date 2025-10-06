export function stringToNumber(v: string | undefined, fallback?: null | undefined) {
  return typeof v === 'string' && v !== '' ? +v : fallback;
}

/**
 * Chuyển đổi timespan sang Date dạng string theo format yyyy-MM-dd
 * @param ts 
 * @returns 
 */
export function timespanToStrDate(ts) {
  const fromdate = new Date(ts);
  const fromyyyy = fromdate.getUTCFullYear();
  const frommm = String(fromdate.getUTCMonth() + 1).padStart(2, '0');
  const fromdd = String(fromdate.getUTCDate()).padStart(2, '0');
  const from_date = `${fromyyyy}-${frommm}-${fromdd}`;
  return from_date;
}

/**
 * This function intend to convert string or array to array or null
 * Do not use for other type
 * @param str: any
 * @param splitter: string. Default is comma `,`
 * @param acceptEmptyStr
 */
export function stringToArrayOrNull(str: any, splitter = ',', acceptEmptyStr = false) {
  if (typeof str === 'string') {
    if (str === '' && !acceptEmptyStr) {
      return null;
    }
    return str.split(splitter);
  }
  if (Array.isArray(str)) {
    return str;
  }

  return null;
}

/**
 * Turn array to string or null
 * @param arr
 * @param splitter
 * @param acceptEmptyArray
 */
export function arrayToStringOrNull(arr: any, splitter = ',', acceptEmptyArray = false) {
  if (Array.isArray(arr) && (arr.length > 0 || acceptEmptyArray)) {
    return arr.join(splitter);
  }
  return null;
}

export function stringToBooleanOrNull(v: string | undefined) {
  if (typeof v === 'string') {
    if (v === '') {
      return null;
    }
    return v === 'true';
  }
  return null;
}

/**
 * This function convert binary value to bool or null
 * If the value not in these types ['0' | '1' | null | undefined], return null;
 * @param bin
 * @return boolean | null
 */
export function binaryValueToBoolOrNull(bin: '0' | '1' | null | undefined | 0 | 1): boolean | null {
  if (bin == null) {
    return null;
  }
  const value = +bin;
  if (Number.isNaN(value)) {
    return null;
  }
  return !!value;
}

export function boolToNumber(v: boolean | null) {
  if (v == null) {
    return 0;
  }

  return v ? 1 : 0;
}

export function bitmapToArray(map, defaultValue = []) {
  return map ? Object.keys(map).filter(id => map[id] === 1) : defaultValue;
}

export function arrayToBitmap(array, defaultValue = {}) {
  return Array.isArray(array) ? array.reduce((acc, cur) => {
    acc[cur] = 1;
    return acc;
  }, {}) : defaultValue;
}

