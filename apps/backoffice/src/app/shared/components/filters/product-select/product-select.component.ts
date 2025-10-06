import { Component, forwardRef, Input, OnInit, Optional, Provider } from '@angular/core';
import { ControlContainer, NG_VALUE_ACCESSOR } from '@angular/forms';
import { IProductListResponse } from '@bepos/models-v1';
import { ProductService, ReferenceService } from '@bo/core/services/data';
import { debounce } from 'lodash-es';
import { BaseControlValueAccessor } from '../../base-control-value-accessor';
import { isNonEmptyData } from '@bo/shared/utils/strings';

const productSelectProvider: Provider = {
  provide: NG_VALUE_ACCESSOR,
  useExisting: forwardRef(() => ProductSelectComponent),
  multi: true,
};

@Component({
  selector: 'be-product-select',
  templateUrl: './product-select.component.html',
  styleUrls: ['./product-select.component.scss'],
  providers: [productSelectProvider],
})
export class ProductSelectComponent extends BaseControlValueAccessor
  implements OnInit {
  @Input() label = '';
  @Input() labelParams: { [p: string]: string };
  @Input() multiple = false;

  @Input()
  get categoryId(): string {
    return this._categoryId;
  }
  set categoryId(value: string) {
    this._categoryId = value || '';

    this.optionList = [];
    this.page = 1;
    this.limit = 10;
    this.lastSearchText = '';

    if (!!value) {
      this.getAndSetOptionList();
    }
  }
  private _categoryId = '';

  optionList: any[] = [];

  page = 1;
  limit = 10;

  lastSearchText: string;

  listHasControlValue = false;

  onSearch = debounce((value: string) => {
    this.page = 1;
    this.limit = 10;
    this.lastSearchText = value || '';

    this.getAndSetOptionList();
  }, 500);

  compareWith = (o1, o2) => {
    if (Array.isArray(o1) && Array.isArray(o2)) {
      return o1.length === o2.length && o1.every((item, index) => this.compareWith(item, o2[index]));
    }
    return o1 && o2 ? o1.value === o2.value : o1 === o2;
  };

  constructor(
    @Optional() controlContainer: ControlContainer,
    private refService: ProductService,
  ) {
    super(controlContainer);
  }

  ngOnInit() {}

  onScrollToBottom() {
    this.page += 1;
    this.getAndSetOptionList(this.optionList);
  }

  getProducts() {
    const body = {
      search: this.lastSearchText,
      category_id: this._categoryId || null,
      page: this.page,
      limit: this.limit,
    };

    return this.refService.getProduct4SaleList(body);
  }

  private getAndSetOptionList(startList = []) {
    this.optionList = startList;
    this.getProducts()
      .subscribe(res => {
        if (res && res.error === 0 && isNonEmptyData(res.data)) {
          const rows = res.data.Products || [];
          this.optionList = this.optionList.concat(rows.map(toOption));
          
          if (this.multiple) {
            // Xử lý khi chọn nhiều sản phẩm
            if (Array.isArray(this.control.value)) {
              this.listHasControlValue = this.control.value.some(value => 
                this.optionList.some(op => op.value === (value.value || value))
              );
            } else {
              this.listHasControlValue = false;
            }
          } else {
            // Xử lý khi chọn một sản phẩm
            this.listHasControlValue = !!this.optionList.find(op =>
              this.control.value ? op.value === this.control.value.value : false,
            );
          }
        }
    });
  }
}

function toOption(response: any) {
  return {
    value: response.id,
    label: response.name,
  };
}
