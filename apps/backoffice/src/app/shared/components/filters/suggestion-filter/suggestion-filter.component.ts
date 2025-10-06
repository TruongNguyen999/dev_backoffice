import {
  Component,
  EventEmitter,
  forwardRef,
  Inject,
  Input,
  OnDestroy,
  OnInit,
  Optional,
  Output,
} from '@angular/core';
import { ControlContainer, NG_VALUE_ACCESSOR } from '@angular/forms';
import { StorageKey, StorageService } from '@bo/core/services';
import { debounce, isEmpty, unionBy } from 'lodash-es';
import { forkJoin, of, Subject } from 'rxjs';
import {
  concatMap,
  filter,
  startWith,
  switchMap,
  take,
  takeUntil,
  tap,
} from 'rxjs/operators';
import { BaseControlValueAccessor } from '../../base-control-value-accessor';
import { ISuggestionDirective, SuggestionDirective } from './base-suggestion';
import { DefaultSuggestionDirectiveService } from './default-suggestion-directive.service';

type SelectMode = 'default' | 'multiple' | 'tags';

interface Dict {
  [key: string]: any;
}

@Component({
  selector: 'be-suggestion-filter',
  templateUrl: './suggestion-filter.component.html',
  styleUrls: ['./suggestion-filter.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SuggestionFilterComponent),
      multi: true,
    },
    DefaultSuggestionDirectiveService,
  ],
})
export class SuggestionFilterComponent extends BaseControlValueAccessor
  implements OnInit, OnDestroy {
  constructor(
    @Optional() controlContainer: ControlContainer,
    @Optional()
    @Inject(SuggestionDirective)
    private directive: ISuggestionDirective,
    private storage: StorageService,
  ) {
    super(controlContainer);
  }

  @Input()
  set mode(value: 'single' | 'multiple' | 'tags') {
    this._mode = value === 'single' ? 'default' : value;
  }

  @Input()
  set extraParams(v: Dict) {
    this._extraParams = v;
    this._extraParamsChanged = true;
    const page = 1;
    this.page = page;

    this.doSearch$.next({
      page,
      ...v,
    });
  }

  get extraParams() {
    return this._extraParams;
  }

  get selectMode() {
    return this._mode;
  }

  private _mode: SelectMode = 'multiple';
  private _extraParams: Dict = {};
  private _extraParamsChanged = false;

  doSearch$ = new Subject<Dict>();
  destroyed$ = new Subject<void>();

  @Input() label: string;
  @Input() placeHolder: string;
  @Input() labelParams: { [p: string]: string };
  @Input() disabled: (o: any) => boolean;

  @Output() onChange = new EventEmitter();

  private _pendingValue = [];
  @Input()
  set pendingValue(v: any[]) {
    if (v && Array.isArray(v)) {
      this._pendingValue = v;
      const page = 1;
      this.page = page;
      this.doSearch$.next({ page });
    }
  }

  get pendingValue() {
    return this._pendingValue;
  }

  options: any[] = [];

  page = 1;
  size = 10;

  private lastSearchText = '';

  onSearch = debounce((value: string) => {
    this.page = 1;
    this.size = 10;
    this.lastSearchText = value || '';
    this.options = [];

    this.doSearch$.next({
      page: 1,
      size: 10,
      search: this.lastSearchText,
    });
  }, 500);

  onScrollToBottom = debounce(() => {
    this.page += 1;
    this.doSearch$.next({
      page: this.page,
    });
  }, 500);

  ngOnInit() {
    this.doSearch$
      .pipe(
        concatMap(v => this.getOptions(v).pipe(
          tap(values => {
            let directiveName = 'default';
            if (this.directive && this.directive.constructor && this.directive.constructor.name) {
              directiveName = this.directive.constructor.name;
            }
            if (values && typeof values === 'object' && !Array.isArray(values)) {
              this.options = Object.entries(values).map(([value, label]) => ({
                value,
                label
              }));
            } else if (Array.isArray(values)) {
              this.options = values;
            } else {
              this.options = [];
            }
          })
        )),
        takeUntil(this.destroyed$),
      )
      .subscribe(() => { });

    this.doSearch$.next();

    this.control.valueChanges
      .pipe(
        startWith(this.control.value),
        take(1),
        filter(value => {
          if (!(this.directive && this.directive.getByIds)) return false;

          if (this.selectMode === 'multiple') {
            if (
              !isEmpty(value) &&
              !this.options.some(o => value.some(v => v === o.value))
            )
              return true;
          } else {
            if (value && !this.options.some(o => o.value === value))
              return true;
          }
        }),
        switchMap(value => {
          return this.directive.getByIds(
            this.selectMode === 'multiple' ? value : [value],
          );
        }),
      )
      .subscribe(doc => {
        this.options = unionBy(this.options.concat(doc), 'value');
        this._extraParamsChanged = false;
      });
  }

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  toOption(response: any) {
    if (this.directive && this.directive.toOption) {
      return this.directive.toOption(response);
    }
    return toOption(response);
  }

  getIsDisableOption(o) {
    if (this.disabled) return this.disabled(o);
    return false;
  }

  getOptions(options?: Dict) {
    options = {
      ...{
        search: this.lastSearchText,
        page: this.page,
        size: this.size,
        ...this.extraParams,
      },
      ...options,
    };
    return this.directive.getOptions(options).pipe(
      switchMap(({ rows }) => {
        let directiveName = 'default';
        if (this.directive && this.directive.constructor && this.directive.constructor.name) {
          directiveName = this.directive.constructor.name;
        }
        const cacheKey = `${StorageKey.CacheOptions}_${directiveName}`;
        return forkJoin([this.storage.get(cacheKey), of(rows)]);
      }),
      switchMap(([oldCache, rows]) => {

        let directiveName = 'default';
        if (this.directive && this.directive.constructor && this.directive.constructor.name) {
          directiveName = this.directive.constructor.name;
        }
        const _options = [...this.pendingValue]
          .concat(rows)
          .map(row => this.toOption(row))
          .filter(opt => opt && opt.value);

        // console.log('================================================ _options:', _options);

        if (this._extraParamsChanged) {
          this.options = _options;
          this._extraParamsChanged = false;
        } else {
          this.options = unionBy(this.options.concat(_options), 'value');
        }
        const caches = {};
        this.options.forEach(op => {
          caches[op.value] = op.label;
        });
        // return this.storage.set(StorageKey.CacheOptions, {
        //   ...(oldCache as any),
        //   ...caches,
        // });
        const cacheKey = `${StorageKey.CacheOptions}_${directiveName}`;
        if (this._extraParamsChanged) {
          return this.storage.set(cacheKey, caches);
        } else {
          return this.storage.set(cacheKey, {
            ...(oldCache as any),
            ...caches
          });
        }
      }),
    );
  }

  modelChange(value: any) {
    if (!value || isEmpty(value.toString())) {
      this.page = 1;
      this.size = 10;
      this.lastSearchText = '';

      this.doSearch$.next({
        page: 1,
        size: 10,
        search: '',
      });
    } else {
      if (this.selectMode === 'default') {
        const found = this.options.find(o => o.value === value);
        if (!found) return;
        this.onChange.emit(found);
      }
    }
  }

  writeValue(obj: any): void {
    super.writeValue(obj);

    this.storage.get(StorageKey.CacheOptions).subscribe(data => {
      if (this.control.value && this.mode === 'multiple') {
        const cacheOptions = [];
        this.control.value.forEach((v: string | number) => {
          if (data[v]) {
            cacheOptions.push({
              value: v,
              label: data[v],
            });
          }
        });
        this.options = unionBy(this.options.concat(cacheOptions), 'value');
      }
    });
  }
}

function toOption(response: any) {
  if (!response) {
    return {
      value: '',
      label: '(Không xác định)'
    };
  }

  return {
    value: response._id || response.id,
    label:
      response._name ||
      response._full_name ||
      response.name ||
      response.full_name ||
      '(Không tên)',
  };
}

