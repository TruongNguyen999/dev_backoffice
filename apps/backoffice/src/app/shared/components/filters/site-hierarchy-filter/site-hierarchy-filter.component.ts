import { Component, forwardRef, Input, OnInit, Optional } from '@angular/core';
import { ControlContainer, NG_VALUE_ACCESSOR } from '@angular/forms';
import { ReferenceService } from '@bo/core/services/data';
import { BaseControlValueAccessor } from '@bo/shared/components/base-control-value-accessor';

@Component({
  selector: 'be-site-hierarchy-filter',
  templateUrl: './site-hierarchy-filter.component.html',
  styleUrls: ['./site-hierarchy-filter.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SiteHierarchyFilterComponent),
      multi: true,
    },
  ],
})
export class SiteHierarchyFilterComponent extends BaseControlValueAccessor
  implements OnInit {
  @Input() includeInactive = false;
  @Input() ignoreAccessibility = false;
  @Input() multiple = true;
  @Input() allowPatch = true;

  @Input() label;
  @Input() placeholder = 'all_site_group';
  @Input() disable: boolean;
  @Input() excludedValues: string[];

  data = [];

  constructor(
    private referenceService: ReferenceService,
    @Optional() controlContainer: ControlContainer,
  ) {
    super(controlContainer);
  }

  ngOnInit() {
    this.referenceService
      .getSites({
        include_inactive: this.includeInactive,
        ignore_accessibility: this.ignoreAccessibility,
      })
      .subscribe(res => {
        if (res && res['data']) {
          const { Sites: rows = [], meta = {} } = res['data'] || {};
          if (rows && Array.isArray(rows)) {
            this.data = rows;
          }
        }
      });
  }
}
