import {
  Component,
  EventEmitter,
  forwardRef,
  Inject,
  Input,
  OnInit,
  Optional,
  Output,
} from '@angular/core';
import { ControlContainer, NG_VALUE_ACCESSOR } from '@angular/forms';
import { StorageKey, StorageService } from '@bo/core/services';
import { isEmpty, unionBy } from 'lodash-es';
import { forkJoin, of } from 'rxjs';
import { filter, startWith, switchMap, take } from 'rxjs/operators';
import { BaseControlValueAccessor } from '../../base-control-value-accessor';
import { ISelectDirective, SelectDirective } from './base-select';

type SelectMode = 'default' | 'multiple' | 'tags';

@Component({
  selector: 'be-select-filter',
  templateUrl: './select-filter.component.html',
  styleUrls: ['./select-filter.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SelectFilterComponent),
      multi: true,
    },
  ],
})
export class SelectFilterComponent extends BaseControlValueAccessor
  implements OnInit {
  private _mode: SelectMode = 'multiple';

  @Input() label = '';

  @Input()
  set mode(value: 'single' | 'multiple' | 'tags') {
    this._mode = value === 'single' ? 'default' : value;
  }

  @Input() placeHolder = '';
  @Input() allowClear = true;
  @Input() size = 'default';
  @Input() disabledValues: string[] = [];
  @Input() disabled: (o: any) => boolean;

  @Output() onChange = new EventEmitter();

  get selectMode() {
    return this._mode;
  }

  options: { key: string; label: string }[] = [];

  constructor(
    @Optional() controlContainer: ControlContainer,
    @Optional() @Inject(SelectDirective) private directive: ISelectDirective,
    private storage: StorageService,
  ) {
    super(controlContainer);
  }

  getIsDisableOption(o) {
    if (this.disabled) return this.disabled(o);
    return this.disabledValues.includes(o.key);
  }

  ngOnInit() {
    this.directive.options$
      .pipe(
        switchMap(rows => {
          return forkJoin([
            this.storage.get(StorageKey.CacheOptions),
            of(rows),
          ]);
        }),
        switchMap(([oldCache, options]) => {
          this.options = options;
          const caches = {};
          this.options.forEach(op => {
            caches[op.key] = op.label;
          });
          return this.storage.set(StorageKey.CacheOptions, {
            ...(oldCache as any),
            ...caches,
          });
        }),
      )
      .subscribe();

    if (this.control) {
      this.control.valueChanges
        .pipe(
          startWith(this.control.value),
          take(1),
          filter(value => {
            if (!(this.directive && this.directive.getByIds)) return false;

            if (this.selectMode === 'multiple') {
              if (
                !isEmpty(value) &&
                !this.options.some(o => value.some(v => v === o.key))
              )
                return true;
            } else {
              if (value && !this.options.some(o => o.key === value)) return true;
            }
          }),
          switchMap(value => {
            return this.directive.getByIds(
              this.selectMode === 'multiple' ? value : [value],
            );
          }),
        )
        .subscribe(doc => {
          this.options = unionBy(this.options.concat(doc), 'key');
        });
    }
  }

  onModelChange(key) {
    if (!this.onChange) return;

    if (this.selectMode === 'default') {
      const found = this.options.find(o => o.key === key);
      if (!found) return;
      this.onChange.emit(found);
    }
  }
}
