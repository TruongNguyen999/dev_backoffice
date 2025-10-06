import { Injectable, Injector } from '@angular/core';
import { Renderer2 } from '@angular/core';
import { BasePrinter } from '@bo/core/services/printers/base-printer';
import { IProductLabelInfo } from '@bo/label-printer/models/product-label-info';
import { getLabelDocument } from './label-templates';
import { LABEL_TYPES } from './shared';

@Injectable()
export class LabelPrinterService extends BasePrinter{
  constructor(
    private injector: Injector,
    private renderer2: Renderer2
  ) {
    super(injector);
  }

  async open(object: IProductLabelInfo, type: LABEL_TYPES) {
    const doc = await getLabelDocument[type](object, this.renderer2);

    const { pdfMake } = await import('@bo/core/pdfmake');
    pdfMake.createPdf(doc).open();
  }
}
