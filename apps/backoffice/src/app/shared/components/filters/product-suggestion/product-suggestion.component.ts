import {
  Component,
  EventEmitter,
  Input,
  Optional,
  Output,
} from '@angular/core';
import { ControlContainer, NG_VALUE_ACCESSOR } from '@angular/forms';
import { ReferenceService } from '@bo/core/services/data/reference.service';
import { debounce } from 'lodash-es';
import { BaseControlValueAccessor } from '../../base-control-value-accessor';
import { ProductService } from '@bo/core/services/data';
import { isNonEmptyData } from '@bo/shared/utils/strings';

@Component({
  selector: 'be-product-suggestion',
  templateUrl: './product-suggestion.component.html',
  styleUrls: ['./product-suggestion.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: ProductSuggestionComponent,
      multi: true,
    },
  ],
})
export class ProductSuggestionComponent extends BaseControlValueAccessor {
  @Input() selectMode: 'default' | 'multiple' | 'tags' = 'multiple';
  @Input() returnMode: 'value' | 'object' = 'value';
  @Input() label = 'products';
  @Input() placeHolder = 'search_product';
  @Input() searchParams: any;

  @Output() itemSelected = new EventEmitter<any>();

  optionList: any[] = [];
  displayTips = true;

  onSearch = debounce((value: string) => {
    if (!value || value.length < 2) {
      this.optionList = [];
      this.displayTips = true;
      return;
    }
    const payload = {
      search: value,
      ...this.searchParams,
    };

    this.displayTips = false;
    this.refService
      .getProduct4SaleList(payload)
      .subscribe(res => {
        if (res && res.error === 0 && isNonEmptyData(res.data)) {
          const rows = res.data.Products || [];
          this.optionList = rows;
        }
      });
  }, 500);

  onSelectItem(item: any) {
    this.itemSelected.emit(item);
  }

  constructor(
    @Optional() controlContainer: ControlContainer,
    private refService: ProductService,
  ) {
    super(controlContainer);
  }
}
