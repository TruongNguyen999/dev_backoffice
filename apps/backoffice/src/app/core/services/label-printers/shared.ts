import { Renderer2 } from '@angular/core';

export enum LABEL_TYPES {
  TSC31 = 'tsc31',
  JEWELRY = 'jewelry'
}

export function clearCanvas(canvas: HTMLCanvasElement, fillStyle = '#ffffff') {
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = fillStyle;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  return canvas;
}

export function createCanvas(renderer2: Renderer2) {
  const canvas = renderer2.createElement('canvas') as HTMLCanvasElement;
  return clearCanvas(canvas);
}

function loadImage(image: HTMLImageElement): Promise<any> {
  return new Promise((resolve, reject) => {
    image.addEventListener('load', resolve);
    image.addEventListener('error', reject);
  })
}

export async function getBarcodeImage(barcode: string, render2: Renderer2, encodeType: string = 'code128'): Promise<HTMLImageElement> {
  const canvas = createCanvas(render2);

  const bwip = await import('bwip-js');
  bwip.toCanvas(canvas, {
    bcid:        encodeType,       // Barcode type
    text:        barcode,         // Text to encode
    scale:       4,               // 3x scaling factor
    height:      10,               // Bar height, in millimeters
    includetext: true,             // Show human-readable text
    textxalign:  'center',        // Always good to set this
  });

  const imgSize = {
    width: canvas.width,
    height: canvas.height
  };
  const img = new Image(imgSize.width, imgSize.height);
  img.src = canvas.toDataURL();
  await loadImage(img);

  return img;
}
