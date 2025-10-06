import { Renderer2 } from '@angular/core';
import { IProductLabelInfo } from '@bo/label-printer/models/product-label-info';
import { chunk } from 'lodash-es';
import { clearCanvas, createCanvas, getBarcodeImage } from '../shared';

export async function getLabelDocumentDefault(object: IProductLabelInfo, renderer2: Renderer2) {
  const { numberPerRow = 3, w = 900, h = 200, barcode, numberOfBarcode, name, attributes, price } = object;

  const barcodeImage = await getBarcodeImage(barcode, renderer2);

  let canvas = createCanvas(renderer2);

  canvas.width = w / numberPerRow;
  canvas.height = h - 5;
  let dy = 0;
  let centerCanvas: number;

  canvas = clearCanvas(canvas);

  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#000';
  ctx.font = 'bold 22px Arial';
  ctx.textAlign = 'center';
  dy += 30;
  centerCanvas = canvas.width / 2;
  ctx.fillText(name, centerCanvas, dy);
  dy += 25;
  const imageHeight = Math.min(barcodeImage.height, canvas.height * 2 / 5);
  ctx.drawImage(barcodeImage, 10, dy, canvas.width - 20, imageHeight);

  dy += imageHeight + 30;

  ctx.fillText(price + '', centerCanvas, dy);
  dy += 30;

  ctx.fillText(attributes, centerCanvas, dy);

  const imageBase64 = canvas.toDataURL();

  const labelArray = Array.from({ length: numberOfBarcode }).map(_ => ({
    image: imageBase64,
    width: (w / numberPerRow) - 10,
    height: h - 10,
    alignment: 'center',
    margin: [0, 0, 0, 0]
  }));
  let chunks = chunk(labelArray, numberPerRow);
  chunks = chunks.map(row => {
    if (row.length < numberPerRow) {
      for (let i = row.length; i < numberPerRow; i++) {
        row.push({} as any);
      }
    }
    return row;
  });

  return  {
    pageSize: { width: w, height: h },
    pageOrientation: 'landscape',
    pageMargins: [0, 0, 0, 0],
    content: [
      {
        layout: 'noBorders',
        table: {
          widths: Array(numberPerRow).fill('*'),
          border: 1,
          body: chunks,
        },
      },
    ],
  };
}
