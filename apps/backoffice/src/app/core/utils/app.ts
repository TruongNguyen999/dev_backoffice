export function getBrowserVersion() {
  const ua = navigator.userAgent;
  let tem;
  let M = ua.match(/(opera|chrome|safari|firefox|msie|trident(?=\/))\/?\s*(\d+)/i) || [];
  if (/trident/i.test(M[1])) {
    tem = /\brv[ :]+(\d+)/g.exec(ua) || [];
    return 'IE ' + (tem[1] || '');
  }
  if (M[1] === 'Chrome') {
    tem = ua.match(/\b(OPR|Edge)\/(\d+)/);
    if (tem != null) {
      return tem.slice(1).join(' ').replace('OPR', 'Opera');
    }
  }
  M = M[2] ? [M[1], M[2]] : [navigator.appName, navigator.appVersion, '-?'];

  tem = ua.match(/version\/(\d+)/i);
  if (tem != null) {
    M.splice(1, 1, tem[1]);
  }

  return M.join(' ');
}

export function getUserAgent() {
  return navigator.userAgent;
}

export function getAppName() {
  return 'bepos_backoffice_ng';
}

export function getAppVersion() {
  return '0.1.0';
}

export function cleanObject<T extends Record<string, any>>(obj: T): Record<string, any> {
  const newObj: Record<string, any> = {};

  Object.keys(obj).forEach(key => {
    const value = obj[key];
    const isEmptyArray = Array.isArray(value) && value.length === 0;
    const isEmptyObject =
      typeof value === 'object' && value !== null && !Array.isArray(value) && Object.keys(value).length === 0;

    if (
      value !== null &&
      value !== undefined &&
      value !== '' &&
      !isEmptyArray &&
      !isEmptyObject
    ) {
      newObj[key] = value;
    }
  });

  return newObj;
}

