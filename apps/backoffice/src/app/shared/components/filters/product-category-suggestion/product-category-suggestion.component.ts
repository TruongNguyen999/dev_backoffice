import { Component, Input } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ProductService } from '@bo/core/services/data';
import { debounce } from 'lodash-es';

@Component({
  selector: 'be-product-category-suggestion',
  templateUrl: './product-category-suggestion.component.html',
  styleUrls: ['./product-category-suggestion.component.scss'],
})
export class ProductCategorySuggestionComponent {
  @Input() label = 'product_categories';
  @Input() control: FormControl;

  optionList: any[] = [];
  displayTips = true;

  onSearch = debounce((value: string) => {
    if (!value || value.length < 2) {
      this.optionList = [];
      this.displayTips = true;
      return;
    }

    this.displayTips = false;
    this.productService
      .getProductCategories({
        search_text: value,
      })
      .subscribe(res => {
        const rows = res.data.ProductCategories || [];
        this.optionList = rows.map(r => ({
          id: r.id,
          name: r.name,
        }));
      });
  }, 100);

  constructor(private productService: ProductService) {}
}
