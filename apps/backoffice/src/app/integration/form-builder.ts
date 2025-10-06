import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  Validators,
} from '@angular/forms';
import { generatePushId } from '@bo/core/utils';
import {
  ICategoryFormValue,
  IModifierFormValue,
  IOptionGroupFormValue,
  IProductFormValue,
  ISectionFormValue,
  IServiceHourFormValue,
} from '@bo/integration/models/section';
import { isAfter, isBefore } from 'date-fns';

export abstract class IntegrationFormBuilder {
  protected constructor(protected fb: FormBuilder) {}

  serviceHourToFormGroup(serviceHour: IServiceHourFormValue): FormGroup {
    return this.fb.group({
      days: [serviceHour.days],
      timeRanges: this.fb.array(
        serviceHour.timeRanges.map(i =>
          this.fb.control(i, this.validateTimeRange),
        ),
        this.uniqTimeRange,
      ),
    });
  }

  validateTimeRange(control: AbstractControl) {
    const value = control.value;
    if (!value || !Array.isArray(value) || value.length !== 2) {
      return null;
    }

    const [from, to] = value;
    if (isBefore(from, to)) {
      return null;
    }

    return {
      fromTimeIsAfterToTime: true,
    };
  }

  sectionToControl(section: ISectionFormValue) {
    return this.fb.group({
      name: section.name,
      id: section.id || generatePushId(),
      serviceHours: this.fb.array(
        section.serviceHours.map(i => this.serviceHourToFormGroup(i)),
      ),
      categories: this.fb.array(
        section.categories.map(c => this.categoryToControl(c)),
      ),
    });
  }

  categoryToControl(category: ICategoryFormValue) {
    return this.fb.group({
      id: category.id,
      name: category.name,
      isSpecial: category.isSpecial,
      products: this.fb.array(
        category.products.map(p => this.productToControl(p)),
      ),
    });
  }

  validateSuggestedProductIds(control: AbstractControl) {
    const value = control.value;
    if ((value || []).length > 5) return { suggestedProductIdsMaxLength: true };
    return null;
  }

  productToControl(product: IProductFormValue) {
    return this.fb.group({
      id: product.id,
      name: product.name,
      image: product.image,
      originalPrice: product.originalPrice || 0,
      price: product.price || 0,
      available: product.available,
      optionGroups: this.fb.array(
        product.optionGroups.map(og => this.optionGroupToControl(og)),
      ),
      suggestedProductIds: [
        product.suggestedProductIds,
        this.validateSuggestedProductIds,
      ],
    });
  }

  optionGroupToControl(optionGroup: IOptionGroupFormValue) {
    return this.fb.group({
      id: optionGroup.id,
      name: optionGroup.name,
      modifiers: this.fb.array(
        optionGroup.modifiers.map(m => this.modifierToControl(m)),
      ),
    });
  }

  modifierToControl(modifier: IModifierFormValue) {
    return this.fb.group({
      id: modifier.id,
      name: modifier.name,
      price: modifier.price || 0,
      image: modifier.image,
      available: modifier.available,
    });
  }

  uniqTimeRange(control: AbstractControl) {
    const controlValue = control.value;
    let isDuplicated = false;
    for (let i = 0; i < controlValue.length; i++) {
      const item = controlValue[i];
      if (!item || !item[0] || !item[1]) continue;
      const comparePeriods = controlValue.filter(
        (e, li) => li !== i && e && e[0] && e[1],
      );
      isDuplicated = comparePeriods.some(
        ([start, end]) =>
          (start < item[0] && item[0] < end) ||
          (start < item[1] && item[1] < end),
      );
      if (isDuplicated) break;
    }
    return isDuplicated
      ? {
          duplicateTimeRange: isDuplicated,
        }
      : null;
  }
}
