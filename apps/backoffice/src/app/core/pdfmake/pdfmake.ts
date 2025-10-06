import * as pdfMake from 'pdfmake/build/pdfmake';
import { fonts } from './pdfmake-fonts';

pdfMake.vfs = {};

Object.assign(pdfMake.vfs, {
  IBMRegular: fonts.IBMRegular,
  IBMMedium: fonts.IBMMedium,
});

pdfMake.fonts = {
  IBM: {
    normal: 'IBMRegular',
    bold: 'IBMMedium',
  }
};

pdfMake.tableLayouts = {
  dashHeaderOnly: {
    hLineWidth(i, node) {
      if (i === 0 || i === node.table.body.length) {
        return 0;
      }
      return (i === node.table.headerRows) ? 1 : 0;
    },
    vLineWidth(i) {
      return 0;
    },
    paddingLeft(i) {
      return i === 0 ? 0 : 8;
    },
    paddingRight(i, node) {
      return (i === node.table.widths.length - 1) ? 0 : 8;
    },
    hLineStyle(i, node) {
      return {dash: {length: 4, space: 2}};
    },
  },
  dashHeaderAndFooter: {
    hLineWidth(i, node) {
      // if (i === 0 || i === node.table.body.length) {
      //   return 0;
      // }
      return (i === node.table.headerRows) ? 1 : 0;
    },
    vLineWidth(i) {
      return 0;
    },
    paddingLeft(i) {
      return i === 0 ? 0 : 8;
    },
    paddingRight(i, node) {
      return (i === node.table.widths.length - 1) ? 0 : 8;
    },
    hLineStyle(i, node) {
      return {dash: {length: 4, space: 2}};
    },
  },
};

export {
  pdfMake
};
