import { Component, Input, OnInit, Optional } from '@angular/core';
import { ControlContainer } from '@angular/forms';
import { ICanTrackStockProductListResponse } from '@bepos/models-v1';
import { ReferenceService } from '@bo/core/services/data';
import { BaseControlValueAccessor } from '@bo/shared/components/base-control-value-accessor';
import { debounce } from 'lodash-es';

@Component({
  selector: 'be-can-track-stock-product-select',
  templateUrl: './can-track-stock-product-select.component.html',
  styleUrls: ['./can-track-stock-product-select.component.scss'],
})
export class CanTrackStockProductSelectComponent extends BaseControlValueAccessor implements OnInit {
  @Input() label = '';
  @Input() labelParams: { [p: string]: string };

  @Input()
  get categoryId(): string {
    return this._categoryId;
  }

  set categoryId(value: string) {
    this._categoryId = value || '';

    this.optionList = [];
    this.page = 1;
    this.size = 10;
    this.lastSearchText = '';

    if (!!value) {
      this.getAndSetOptionList();
    }
  }

  private _categoryId = '';

  optionList: any[] = [];

  page = 1;
  size = 10;

  lastSearchText: string;

  listHasControlValue = false;

  onSearch = debounce((value: string) => {
    this.page = 1;
    this.size = 10;
    this.lastSearchText = value || '';

    this.getAndSetOptionList();
  }, 500);

  compareWith = (o1, o2) => (o1 && o2 ? o1.value === o2.value : o1 === o2);

  constructor(
    @Optional() controlContainer: ControlContainer,
    private refService: ReferenceService,
  ) {
    super(controlContainer);
  }

  ngOnInit() {
  }

  onScrollToBottom() {
    this.page += 1;
    this.getAndSetOptionList(this.optionList);
  }

  getProducts() {
    const body = {
      search_text: this.lastSearchText,
      category_id: this._categoryId || null,
      page: this.page,
      size: this.size,
      types:['product'],
      can_track_stock: true
    };

    return this.refService.getCanTrackStockProducts(body);
  }

  private getAndSetOptionList(startList = []) {
    this.optionList = startList;
    this.getProducts()
      .subscribe(({ rows }) => {
        this.optionList = this.optionList.concat(rows.map(toOption));
        this.listHasControlValue = !!this.optionList.find(op =>
          this.control.value ? op.value === this.control.value.value : false,
        );
      });
  }
}

function toOption(response: ICanTrackStockProductListResponse) {
  return {
    value: response.id,
    label: response.name,
  };

}
