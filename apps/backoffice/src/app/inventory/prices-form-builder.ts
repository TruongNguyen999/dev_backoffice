import { FormBuilder } from "@angular/forms";
import { IProductPriceFormValue } from "./modals/prices-models";

export abstract class PricesFormBuilder {
  protected constructor(protected fb: FormBuilder) {}


  productPriceToControl(product_price: IProductPriceFormValue) {
    return this.fb.group({
      product_id: product_price.product_id,
      name: product_price.name,
      image: product_price.image,
      originalPrice: product_price.originalPrice || 0,
      // price_before_tax: product_price.price_before_tax || 0,
      // tax_value: product_price.tax_value || 0,
      price: product_price.price || 0,
      notes: product_price.notes,

    });
  }
}
