import { Renderer2 } from '@angular/core';
import { IProductLabelInfo } from '@bo/label-printer/models/product-label-info';
import { clearCanvas, createCanvas, getBarcodeImage } from '../shared';

export async function getLabelDocumentJewelry(object: IProductLabelInfo, renderer2: Renderer2) {
  const { w = 750, h = 110, barcode, numberOfBarcode, name, attributes, price } = object;

  const barcodeImage = await getBarcodeImage(barcode, renderer2);

  let canvas = createCanvas(renderer2);

  canvas.width = w;
  canvas.height = h - 4;
  let dy = 0;
  let centerCanvas: number;

  canvas = clearCanvas(canvas);

  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#000';
  ctx.font = 'bold 19px Arial';
  ctx.textAlign = 'center';
  ctx.drawImage(barcodeImage, 16, 10, 200 - 20, canvas.height - 20);

  dy += 25;
  centerCanvas = 200 + (200 / 2);
  ctx.fillText(name, centerCanvas, dy);
  dy += 25;
  ctx.fillText(attributes, centerCanvas, dy);
  dy += 25;
  ctx.fillText(price + '', centerCanvas, dy);

  const imageBase64 = canvas.toDataURL();

  const labelArray = Array.from({ length: numberOfBarcode }).map(_ => ([{
    image: imageBase64,
    width: w,
    height: h - 6,
    alignment: 'center',
    margin: [0, 0, 0, 0]
  }]));

  return {
    pageSize: { width: w, height: h },
    pageOrientation: 'landscape',
    pageMargins: [0, 0, 0, 0],
    content: [
      {
        layout: 'noBorders',
        table: {
          widths: ['*'],
          border: 1,
          body: labelArray
        }
      }
    ]
  }
}
