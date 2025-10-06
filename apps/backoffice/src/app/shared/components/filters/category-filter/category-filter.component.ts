import {
  Component,
  EventEmitter,
  forwardRef,
  Input,
  OnInit,
  Optional,
  Output,
} from '@angular/core';
import { ControlContainer, NG_VALUE_ACCESSOR } from '@angular/forms';
import { ProductService } from '@bo/core/services/data';
import { map } from 'rxjs/operators';
import { BaseControlValueAccessor } from '../../base-control-value-accessor';

type SelectMode = 'default' | 'multiple' | 'tags';

interface Dict {
  [key: string]: string | number | Dict;
}

@Component({
  selector: 'be-category-filter',
  templateUrl: './category-filter.component.html',
  styleUrls: ['./category-filter.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CategoryFilterComponent),
      multi: true,
    },
  ],
})
export class CategoryFilterComponent extends BaseControlValueAccessor
  implements OnInit {
  private _mode: SelectMode = 'multiple';
  private _extraParams = {};
  private _extraParamsChanged = false;

  @Input() label = 'category';
  @Input() labelParams: { [p: string]: string };
  @Input() autoLoadingIndicator = true;
  @Input()
  set mode(value: 'single' | 'multiple' | 'tags') {
    this._mode = value === 'single' ? 'default' : value;
  }
  get selectMode() {
    return this._mode;
  }

  @Input()
  set extraParams(v: Dict) {
    this._extraParams = v;
    this._extraParamsChanged = true;

    this.getOptions();
  }
  get extraParams() {
    return this._extraParams;
  }

  @Output() clear = new EventEmitter<void>();

  options: { key: string; label: string }[] = [];

  loading = false;

  constructor(
    @Optional() controlContainer: ControlContainer,
    private productService: ProductService,
  ) {
    super(controlContainer);
  }

  ngOnInit() {
    this.getOptions();
  }

  getOptions() {
    this.options = [];
    return this.productService
      .getProductCategories({ ...this.extraParams })
      .pipe(
        map(res => {
          if (res && res.data && res.data.ProductCategories) {
            const rows = res.data.ProductCategories || [];

            if (this._extraParamsChanged) {
              this.options = rows.map(c => ({ key: c.id, label: c.name }));
              this._extraParamsChanged = false;
            } else {
              this.options = rows.map(c => ({ key: c.id, label: c.name }));
            }
          }
        }),
      )
      .subscribe(() => {});
  }

  modelChange(value: Dict) {
    if (value === null) {
      this.clear.next();
    }
  }
}
