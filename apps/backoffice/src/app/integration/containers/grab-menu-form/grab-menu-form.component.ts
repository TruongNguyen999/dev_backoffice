import { Location } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
} from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { IMenuOrdering } from '@bepos/models-v1';
import { MenuOrderingService } from '@bo/core/services/data/menu-ordering.service';
import { generatePushId } from '@bo/core/utils';
import { IntegrationFormBuilder } from '@bo/integration/form-builder';
import {
  ICategoryFormValue,
  IMenuFormValue,
  IProductFormValue,
  ISectionFormValue,
} from '@bo/integration/models/section';
import { I18nCurrencyPipe } from '@bo/shared/pipes/i18n-currency.pipe';
import { TranslocoService } from '@ngneat/transloco';
import { add, format, startOfDay } from 'date-fns';
import { flattenDeep, isEmpty, isEqual } from 'lodash-es';
import { NzMessageService } from 'ng-zorro-antd';
import { NzModalService } from 'ng-zorro-antd/modal';
import {
  asyncScheduler,
  BehaviorSubject,
  forkJoin,
  of,
  Subject,
  Subscription,
} from 'rxjs';
import {
  filter,
  finalize,
  map,
  skip,
  switchMap,
  takeUntil,
  throttleTime,
} from 'rxjs/operators';

@Component({
  selector: 'be-grab-menu-form',
  templateUrl: './grab-menu-form.component.html',
  styleUrls: ['./grab-menu-form.component.scss'],
})
export class GrabMenuFormComponent extends IntegrationFormBuilder
  implements OnInit, OnDestroy {
  defaultSection = this.sectionToControl({
    name: null,
    serviceHours: [],
    categories: [],
    id: generatePushId(),
  });

  defaultCategory = this.fb.group({
    id: null,
    originalPrice: null,
    price: null,
    available: false,
    image: null,
    products: this.fb.array([]),
  });

  defaultProduct = this.fb.group({
    id: null,
    optionGroups: this.fb.array([]),
  });

  defaultOptionGroup = this.fb.group({
    id: null,
  });

  get sectionFormArray() {
    return this.menuForm.get('sections') as FormArray;
  }

  isVisibleSectionDialog = false;
  isVisibleAddCategoryDialog = false;
  isVisibleEditCategoryDialog = false;
  isVisibleMenuPreview = false;
  isLoading = false;
  menuForm: FormGroup;
  selectedSection: { index: number; data: ISectionFormValue } = {
    index: -1,
    data: { name: null, serviceHours: [], categories: [], id: null },
  };
  selectedCategory: {
    index: number;
    data: ICategoryFormValue;
    sectionIndex: number;
    allProducts: IProductFormValue[];
  } = {
    index: -1,
    sectionIndex: -1,
    data: {
      id: null,
      name: null,
      products: [],
      isSpecial: false,
    },
    allProducts: [],
  };
  currentStep = 0;
  menuTreeNodes = [];
  id: string;
  allProductsBySection: { [key: string]: IProductFormValue[] } = {};

  saveDraft$: Subscription;

  destroy$ = new Subject<void>();

  constructor(
    protected fb: FormBuilder,
    private i18nCurrencyPipe: I18nCurrencyPipe,
    private menuOrderingService: MenuOrderingService,
    private message: NzMessageService,
    private transloco: TranslocoService,
    private modalService: NzModalService,
    private location: Location,
    private route: ActivatedRoute,
    private router: Router,
  ) {
    super(fb);
  }
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getTreeNodesFromMenu() {
    const formValue = this.menuForm.value as IMenuFormValue;
    return formValue.sections.map(section => ({
      title: section.name,
      key: section.name,
      data: section,
      type: 'section',
      expanded: true,
      children: section.categories.map(category => ({
        title: category.name,
        key: category.id,
        disable: true,
        type: 'category',
        expanded: true,
        isLeaf: category.products.length === 0,
        children: category.products.map(item => ({
          key: item.id,
          title: `${item.name} - ${this.i18nCurrencyPipe.transform(
            item.price,
          )}`,
          disable: true,
          data: item,
          type: 'product',
          expanded: true,
          isLeaf: item.optionGroups.length === 0,
          children: item.optionGroups.map(mg => ({
            key: mg.id,
            title: mg.name,
            data: mg,
            type: 'optionGroup',
            disable: true,
            expanded: true,
            children: mg.modifiers.map(m => ({
              key: m.id,
              title: `${m.name} - ${this.i18nCurrencyPipe.transform(m.price)}`,
              disable: true,
              type: 'modifier',
              expanded: true,
              isLeaf: true,
            })),
          })),
        })),
      })),
    }));
  }

  getCategoryFormArray(sectionControl: AbstractControl) {
    return sectionControl.get('categories') as FormArray;
  }

  timeToMinutes(time: string) {
    const [hours, minutes] = time.split(':');
    return parseInt(hours, 10) * 60 + parseInt(minutes, 10);
  }

  transformFormValueToMenuOrdering(): IMenuOrdering {
    const formValue = this.menuForm.value as IMenuFormValue;
    return {
      name: formValue.name,
      id: this.id,
      available_at_all_sites: isEmpty(formValue.siteIds) ? 1 : 0,
      available_at_sites: (formValue.siteIds || []).reduce(
        (acc, cur) => ({ ...acc, [cur]: 1 }),
        {},
      ),
      content: {
        sections: formValue.sections.map((section, sectionIndex) => ({
          id: section.id || generatePushId(),
          name: section.name,
          sequence: sectionIndex + 1,
          serviceHours: section.serviceHours.reduce(
            (acc, serviceHour) => ({
              ...acc,
              ...serviceHour.days.reduce(
                (dayAcc, day) => ({
                  ...dayAcc,
                  [day]: {
                    openPeriodType: 'OpenPeriod',
                    periods: (serviceHour.timeRanges || []).map(
                      ([start, end]: any) => ({
                        startTime: format(start, 'HH:mm'),
                        endTime: format(end, 'HH:mm'),
                      }),
                    ),
                  },
                }),
                {},
              ),
            }),
            {},
          ),
          categories: section.categories.map((c, cIndex) => ({
            id: c.id,
            name: c.name,
            sequence: cIndex,
            availableStatus: 'AVAILABLE',
            isSpecial: c.isSpecial,
            items: c.products.map((p, pIndex) => ({
              id: p.id,
              name: p.name,
              sequence: pIndex + 1,
              availableStatus: p.available ? 'AVAILABLE' : 'UNAVAILABLE',
              price: p.price,
              originalPrice: p.originalPrice,
              photos: p.image ? [p.image] : [],
              suggestedProductIds: p.suggestedProductIds || [],
              modifierGroups: (p.optionGroups || []).map((og, ogIndex) => ({
                id: og.id,
                name: og.name,
                sequence: ogIndex + 1,
                availableStatus: 'AVAILABLE',
                selectionRangeMin: 1,
                selectionRangeMax: 1,
                modifiers: (og.modifiers || []).map((o, oIndex) => ({
                  id: o.id,
                  name: o.name,
                  price: o.price,
                  sequence: oIndex + 1,
                  availableStatus: o.available ? 'AVAILABLE' : 'UNAVAILABLE',
                })),
              })),
            })),
          })),
        })),
      },
    };
  }

  transformMenuOrderingToFormValue(menu: IMenuOrdering): IMenuFormValue {
    return {
      name: menu.name,
      siteIds: Object.entries(menu.available_at_sites).map(
        ([key, value]) => key,
      ),
      sections: menu.content.sections.map(section => ({
        id: section.id || generatePushId(),
        name: section.name,
        serviceHours: Object.entries(section.serviceHours).reduce(
          (acc, [day, value]) => {
            const timeRanges = value.periods.map(period => {
              if (!period.startTime || !period.endTime) return null;

              const startTimeInMinutes = this.timeToMinutes(period.startTime);
              const endTimeInMinutes = this.timeToMinutes(period.endTime);
              return [
                add(startOfDay(new Date()), { minutes: startTimeInMinutes }),
                add(startOfDay(new Date()), { minutes: endTimeInMinutes }),
              ];
            });
            const foundedIndex = acc.findIndex(i =>
              isEqual(i.timeRanges, timeRanges),
            );
            if (foundedIndex !== -1) {
              return acc.map((item, index) =>
                index === foundedIndex
                  ? { days: [...item.days, day], timeRanges }
                  : item,
              );
            }
            return [
              ...acc,
              {
                days: [day],
                timeRanges,
              },
            ];
          },
          [],
        ),
        categories: section.categories.map(c => ({
          name: c.name,
          id: c.id,
          isSpecial: !!c.isSpecial,
          products: c.items.map(i => ({
            name: i.name,
            id: i.id,
            price: i.price,
            originalPrice: i.originalPrice,
            suggestedProductIds: i.suggestedProductIds || [],
            image: i.photos[0],
            available: i.availableStatus === 'AVAILABLE',
            optionGroups: i.modifierGroups.map(mg => ({
              id: mg.id,
              name: mg.name,
              modifiers: mg.modifiers.map(m => ({
                name: m.name,
                id: m.id,
                price: m.price,
                available: m.availableStatus === 'AVAILABLE',
                image: null,
              })),
            })),
          })),
        })),
      })),
    };
  }

  ngOnInit() {
    this.menuForm = this.fb.group({
      name: [null, Validators.required],
      siteIds: null,
      sections: this.fb.array([], Validators.required),
    });

    const editId = this.route.snapshot.paramMap.get('id');

    if (editId) {
      this.route.data
        .pipe(
          switchMap(data =>
            forkJoin([
              this.menuOrderingService.getDetail(editId),
              !!data.isClone
                ? this.menuOrderingService.createMenu().pipe(map(res => res.id))
                : of(editId),
            ]),
          ),
        )
        .subscribe(([menuOrdering, id]) => {
          this.id = id;
          const formValue = this.transformMenuOrderingToFormValue(menuOrdering);
          this.menuForm.patchValue(
            {
              name: formValue.name,
              siteIds: formValue.siteIds,
            },
            { emitEvent: false },
          );

          formValue.sections.forEach(section => {
            this.sectionFormArray.push(this.sectionToControl(section));
          });
        });
    } else {
      this.menuOrderingService
        .createMenu()
        .pipe()
        .subscribe(res => {
          this.id = res.id;
        });
    }

    this.saveDraft$ = this.menuForm.valueChanges
      .pipe(
        filter(() => !!this.id && this.menuForm.valid),
        skip(1),
        throttleTime(5000, asyncScheduler, { trailing: true }),
        switchMap(() => {
          const request: IMenuOrdering = this.transformFormValueToMenuOrdering();
          return this.menuOrderingService.saveDraft(request);
        }),
      )
      .subscribe();

    this.menuForm.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(formValue => {
        this.allProductsBySection = (formValue.sections || []).reduce(
          (acc, cur) => ({
            ...acc,
            [cur.id]: flattenDeep(cur.categories.map(c => c.products)),
          }),
          {},
        );
      });
  }

  onEditSection(section, index: number) {
    this.selectedSection = {
      index: index,
      data: section,
    };
    this.isVisibleSectionDialog = true;
  }

  onAddSection() {
    this.selectedSection = {
      index: -1,
      data: { name: null, serviceHours: [], categories: [], id: null },
    };
    this.isVisibleSectionDialog = true;
  }

  onRemoveSection(index: number) {
    this.sectionFormArray.removeAt(index);
  }

  onSaveSection(section: ISectionFormValue) {
    if (this.selectedSection.index === -1) {
      this.sectionFormArray.push(this.sectionToControl(section));
    } else {
      const sectionControl = this.sectionFormArray.at(
        this.selectedSection.index,
      );
      sectionControl.patchValue({ name: section.name });

      const serviceHoursFormArray = sectionControl.get(
        'serviceHours',
      ) as FormArray;
      serviceHoursFormArray.clear();
      section.serviceHours.forEach(sh => {
        serviceHoursFormArray.push(this.serviceHourToFormGroup(sh));
      });
    }
  }

  onAddCategory(sectionIndex: number) {
    this.selectedCategory = {
      index: -1,
      sectionIndex,
      data: {
        id: null,
        name: null,
        products: [],
        isSpecial: false,
      },
      allProducts: [],
    };
    this.isVisibleAddCategoryDialog = true;
  }

  addCategory(category: ICategoryFormValue) {
    const sectionControl = this.sectionFormArray.at(
      this.selectedCategory.sectionIndex,
    );
    const categoriesControl = sectionControl.get('categories') as FormArray;
    categoriesControl.push(this.categoryToControl(category));
  }

  onEditCategory(
    category: ICategoryFormValue,
    categoryIndex: number,
    sectionIndex: number,
  ) {
    const sectionControl = this.sectionFormArray.at(sectionIndex);

    const allProducts = flattenDeep(
      sectionControl.value.categories
        .filter(c => c.id != category.id)
        .map(c => c.products),
    ) as IProductFormValue[];

    this.selectedCategory = {
      index: categoryIndex,
      sectionIndex: sectionIndex,
      data: category,
      allProducts,
    };
    this.isVisibleEditCategoryDialog = true;
  }

  onRemoveCategory(control: AbstractControl, index: number) {
    const categoryControl = control.get('categories') as FormArray;
    categoryControl.removeAt(index);
  }

  editCategory(category: ICategoryFormValue) {
    const sectionControl = this.sectionFormArray.at(
      this.selectedCategory.sectionIndex,
    );
    const categoryControl = (sectionControl.get('categories') as FormArray).at(
      this.selectedCategory.index,
    );
    const productsFormArray = categoryControl.get('products') as FormArray;

    productsFormArray.clear();
    category.products.forEach(p =>
      productsFormArray.push(this.productToControl(p)),
    );
  }

  onPreview() {
    this.menuTreeNodes = this.getTreeNodesFromMenu();
    this.isVisibleMenuPreview = true;
  }

  onCancel() {
    this.location.back();
  }

  onAfterCloseEditCategoryDialog() {
    this.selectedCategory = {
      index: -1,
      sectionIndex: -1,
      data: {
        id: null,
        products: [],
        name: null,
        isSpecial: false,
      },
      allProducts: [],
    };
  }

  onAfterCloseSectionFormDialog() {
    this.selectedSection = {
      index: -1,
      data: { categories: [], serviceHours: [], name: null, id: null },
    };
  }

  onSubmit() {
    this.menuForm.markAllAsTouched();
    if (!this.menuForm.valid) return;

    this.modalService.confirm({
      nzTitle: this.transloco.translate('confirm'),
      nzContent: this.transloco.translate('integration.save_confirm'),
      nzCancelText: this.transloco.translate('no'),
      nzOkText: this.transloco.translate('yes'),
      nzOnOk: () => {
        this.saveDraft$.unsubscribe();
        this.isLoading = true;
        this.menuOrderingService
          .save(this.transformFormValueToMenuOrdering())
          .pipe(finalize(() => (this.isLoading = false)))
          .subscribe({
            next: () => {
              this.message.success(this.transloco.translate('save_success'));
              this.router.navigate(['integration/menu/edit', this.id]);
            },
            error: () => {
              this.message.error(this.transloco.translate('save_failed'));
            },
          });
      },
      nzOnCancel: () => {},
    });
  }
}
