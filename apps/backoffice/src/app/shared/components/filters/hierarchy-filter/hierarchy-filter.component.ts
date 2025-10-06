import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  forwardRef,
  Inject,
  Injector,
  Input,
  OnInit,
  Optional,
  Output,
} from '@angular/core';
import { ControlContainer, NG_VALUE_ACCESSOR } from '@angular/forms';
import { NzTreeNodeOptions } from 'ng-zorro-antd';
import { Observable } from 'rxjs';
import { map, startWith, withLatestFrom } from 'rxjs/operators';
import { BaseControlValueAccessor } from '../../base-control-value-accessor';
import { HierarchyDirective, IHierarchyDirective } from './base-hierarchy';
import { DefaultHierarchyDirective } from './default-hierarchy-directive.service';

@Component({
  selector: 'be-hierarchy-filter',
  templateUrl: './hierarchy-filter.component.html',
  styleUrls: ['./hierarchy-filter.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => HierarchyFilterComponent),
      multi: true
    },
    DefaultHierarchyDirective,
  ]
})
export class HierarchyFilterComponent extends BaseControlValueAccessor implements OnInit {

  @Input() label = 'site_group';
  @Input() placeHolder = 'all_site_group';
  @Input() multiple = true;

  @Output() cleared = new EventEmitter();

  options$: Observable<NzTreeNodeOptions[]>;
  optionsToBind$: Observable<NzTreeNodeOptions[]>;
  leafKeys$: Observable<any[]>;

  constructor(
    @Optional() controlContainer: ControlContainer,
    @Optional() @Inject(HierarchyDirective) directive: IHierarchyDirective,
    private injector: Injector,
    private cd: ChangeDetectorRef,
  ) {
    super(controlContainer);

    directive = directive || injector.get(DefaultHierarchyDirective);

    this.options$ = directive.options$.pipe(
      map(options => options.map(option => {
        if (!this.multiple && option.children) {
          option.selectable = false
        }
        return option;
      }))
    );

    this.optionsToBind$ = this.options$.pipe(
      startWith([])
    );

    this.leafKeys$ = this.options$.pipe(
      map(toLeafKey)
    )
  }

  ngOnInit() {
    if (this.multiple) {
      this.control.valueChanges.pipe(
        withLatestFrom(this.options$),
        map(([keys, options]) => {
          // TODO: This should be replace by tree traversal algo
          const result: string[] = [];
          if (keys == null) {
            return result;
          }
          for (const key of keys) {
            for (const option of options) {
              if (option.isLeaf) {
                if (option.key === key) {
                  result.push(key);
                }
                continue;
              }

              if (option.key === key) {
                result.push(...option.children.map(c => c.key));
                continue;
              }

              for (const child of option.children) {
                if (child.key === key) {
                  result.push(key)
                }
              }
            }
          }

          return result;
        }),
      ).subscribe(results => {
        this.control.setValue(results, { emitEvent: false });
        this.cd.markForCheck();
      });
    }
  }

  setDisabledState(isDisabled: boolean): void {
    super.setDisabledState(isDisabled);
    this.cd.detectChanges();
  }
}

function toLeafKey(options) {
  const result = [];

  for (const option of options) {
    if (option.isLeaf) {
      result.push(option.key);
      continue
    }

    for (const child of option.children) {
      result.push(child.key);
    }
  }

  return result;
}
