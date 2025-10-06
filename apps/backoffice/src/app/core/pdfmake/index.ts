import { merge } from 'lodash-es';

export { pdfMake } from './pdfmake';

export function createDocForReceipt(object) {
  const { defaultStyle, pageSize, ...rest } = object;

  const mergedDefaultStyles = merge({
    fontSize: 12,
    font: 'IBM',
  }, defaultStyle);

  const mergedPageSize = merge({
    width: 350,
    height: 'auto',
  }, pageSize);

  return {
    ...rest,
    defaultStyle: mergedDefaultStyles,
    pageSize: mergedPageSize,
  };

}
