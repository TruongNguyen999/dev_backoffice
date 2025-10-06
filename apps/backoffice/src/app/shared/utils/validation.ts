import { AbstractControl, ValidatorFn } from '@angular/forms';

export function isNonNegativeNumber(v: any): boolean {
  if (v === null || v === undefined || v === '') return false;

  const num = Number(v);
  return !isNaN(num) && isFinite(num) && num >= 0;
}

export function minMaxOptionalValidator(
  minControlName: string,
  maxControlName: string,
): ValidatorFn {
  return (formGroup: AbstractControl) => {
    const minControl = formGroup.get(minControlName);
    const maxControl = formGroup.get(maxControlName);

    if (!minControl || !maxControl) return null;

    const min = minControl.value;
    const max = maxControl.value;

    const errors = maxControl.errors || {};
    const hasError = !!errors[maxControlName];

    const invalid =
      isNonNegativeNumber(min) && isNonNegativeNumber(max) && +max <= +min;

    if (invalid && !hasError) {
      maxControl.setErrors({
        ...errors,
        [maxControlName]: true,
      });
    } else if (!invalid && hasError) {
      // xoá lỗi nếu trước đó có
      const { [maxControlName]: _, ...others } = errors;
      maxControl.setErrors(Object.keys(others).length ? others : null);
    }

    return null;
  };
}
