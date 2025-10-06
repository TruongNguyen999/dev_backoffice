import { AbstractControl, FormGroup } from '@angular/forms';

export interface ICreateAndClearValidator {
  name: string;
  type: 'add' | 'clear';
  validator?: any;
}

export function setDisabledState(control: AbstractControl, isDisabled: boolean) {
  if (isDisabled) {
    control.disable();
  } else {
    control.enable();
  }
}

export function updateValidators(form: AbstractControl, params: ICreateAndClearValidator[]) {
  params.forEach((p) => {
    const control = form.get(p.name);
    if (p.type === 'add') {
      control.setValidators(p.validator);
    }
    if (p.type === 'clear') {
      control.clearValidators();
    }
    control.updateValueAndValidity();
  });
}
