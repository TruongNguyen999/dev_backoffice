import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ISearchMenuSiteResponse } from '@bepos/models-v1';
import { MenuOrderingService } from '@bo/core/services/data/menu-ordering.service';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd';
import { finalize, switchMap } from 'rxjs/operators';

@Component({
  selector: 'be-menu-site-configuration-dialog',
  templateUrl: './menu-site-configuration-dialog.component.html',
  styleUrls: ['./menu-site-configuration-dialog.component.scss'],
})
export class MenuSiteConfigurationDialogComponent implements OnInit {

  @Input() isVisible = false;
  @Output() onCancel = new EventEmitter();
  @Output() onAfterClose = new EventEmitter();
  @Output() onSaveSuccess = new EventEmitter();

  @Input() get defaultValue() {
    return this._defaultValue;
  }

  set defaultValue(value: ISearchMenuSiteResponse) {
    this._defaultValue = value;
    this.pendingMenuValues = (value.menus || []).map(m => ({ id: m.menu_id, name: m.name }));
    if (this.siteForm) {
      this.siteForm.patchValue({
        ...value,
        tax: value.online_tax && value.online_tax.rate ? value.online_tax.rate : 0,
      });

      this.sourcesFormArray.clear();
      (value.menus || []).forEach((menu) => {
        this.sourcesFormArray.push(this.fb.group({ id: menu.source, menu: menu.menu_id }));
      });
    }
  }

  private _defaultValue: ISearchMenuSiteResponse = {
    name: null,
    id: null,
    menus: [],
    online_tax: { name: '', rate: 0 },
    location: {
      city_code: null,
      l: [],
    },
  };
  isLoading = false;
  siteForm: FormGroup;
  pendingMenuValues = [];

  defaultSource = this.fb.group({ id: null, menu: null });

  get sourcesFormArray() {
    return this.siteForm.get('sources') as FormArray;
  }

  get taxFormControl() {
    return this.siteForm.get('tax') as FormControl;
  }

  get disabledSourceIds() {
    const sources = this.siteForm.value.sources;

    return sources.map(s => s.id);
  }

  constructor(
    private fb: FormBuilder,
    private menuOrderingService: MenuOrderingService,
    private message: NzMessageService,
    private transloco: TranslocoService,
  ) {
  }

  ngOnInit() {
    this.siteForm = this.fb.group({
      id: null,
      name: null,
      sources: this.fb.array([]),
      tax: 0,
    });
  }

  taxFormatter = (value) => {
    return `${value}%`;
  };

  onSubmit() {
    this.isLoading = true;
    const formValue = this.siteForm.value;
    const menus = formValue.sources.reduce((acc, cur) => ({ ...acc, [cur.id]: cur.menu }), {});

    this.menuOrderingService.configSiteMenu({
      siteId: formValue.id,
      menus,
      online_tax: { name: 'VAT', rate: formValue.tax },
      // location: { city_code: res._id },
    }).pipe(
      finalize(() => {
        this.isLoading = false;
      }),
    ).subscribe({
      next: () => {
        this.message.success(
          this.transloco.translate('save_success'),
        );
        this.onCancel.emit();
        this.onSaveSuccess.emit();
      },
      error: (http) => {
        this.message.error(
          this.transloco.translate(http.error.message || 'save_failed'),
        );
      },
    });
  }

}
