import { Renderer2 } from '@angular/core';
import { getLabelDocumentJewelry } from '@bo/core/services/label-printers/label-templates/jewelry-template';
import { IProductLabelInfo } from '@bo/label-printer/models/product-label-info';
import { LABEL_TYPES } from '../shared';
import { getLabelDocumentDefault } from './default-template';

export const getLabelDocument = {
  [LABEL_TYPES.TSC31]: (object: IProductLabelInfo, renderer2: Renderer2) => getLabelDocumentDefault(object, renderer2),
  [LABEL_TYPES.JEWELRY]: (object: IProductLabelInfo, renderer2: Renderer2) => getLabelDocumentJewelry(object, renderer2)
};
