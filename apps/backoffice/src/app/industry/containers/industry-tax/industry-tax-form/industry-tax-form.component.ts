import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd';
import { Subject } from 'rxjs';
import { takeUntil, finalize } from 'rxjs/operators';
import { IndustryService } from '@bo/core/services/data';
import { HeaderService } from '@bo/core/services/header.service';

// Custom validator for positive integers
function positiveIntegerValidator(control: AbstractControl): { [key: string]: any } | null {
  const value = control.value;

  if (value === null || value === undefined || value === '') {
    return null; // Let required validator handle empty values
  }

  const numValue = Number(value);

  if (isNaN(numValue)) {
    return { 'notANumber': true };
  }

  if (numValue < 0) {
    return { 'negative': true };
  }

  if (!Number.isInteger(numValue)) {
    return { 'notInteger': true };
  }

  return null;
}

@Component({
  selector: 'industry-tax-form',
  templateUrl: './industry-tax-form.component.html',
  styleUrls: ['./industry-tax-form.component.scss']
})
export class IndustryTaxFormComponent implements OnInit, OnDestroy {
  form: FormGroup;
  isLoading = false;
  isEditMode = false;
  taxId: string;
  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private message: NzMessageService,
    private transloco: TranslocoService,
    private industryService: IndustryService,
    private headerService: HeaderService
  ) {
    this.createForm();
  }

  ngOnInit() {
    this.taxId = this.route.snapshot.params['id'];
    this.isEditMode = !!this.taxId;

    if (this.isEditMode) {
      this.headerService.title = 'industry_tax.edit_title';
      this.loadTax();
    } else {
      this.headerService.title = 'industry_tax.create_title';
    }
  }

  ngOnDestroy() {
    this.headerService.title = '';
    this.destroy$.next();
    this.destroy$.complete();
  }

  private createForm() {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(255)]],
      value: ['', [Validators.required, positiveIntegerValidator]]
    });
  }

  private loadTax() {
    this.isLoading = true;

    this.industryService.getTax(this.taxId)
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => this.isLoading = false)
      )
      .subscribe({
        next: (response) => {
          if (response && response.error === 0 && response.data) {
            this.form.patchValue({
              name: response.data.name || '',
              value: response.data.value || ''
            });
          } else {
            this.message.error(
              this.transloco.translate('industry_tax.load_failed')
            );
            this.goBack();
          }
        },
        error: (error) => {
          console.error('Load tax error:', error);
          this.message.error(
            this.transloco.translate('industry_tax.load_failed')
          );
          this.goBack();
        }
      });
  }

  onSubmit() {
    if (this.form.invalid) {
      Object.keys(this.form.controls).forEach(key => {
        const control = this.form.get(key);
        if (control) {
          control.markAsDirty();
          control.updateValueAndValidity();
        }
      });
      return;
    }


    const formValue = this.form.value;
    this.isLoading = true;

    const request = {
      name: formValue.name.trim(),
      value: parseInt(formValue.value, 10) // Convert to integer
    };

    const apiCall = this.isEditMode
      ? this.industryService.updateTax(this.taxId, request)
      : this.industryService.createTax(request);

    apiCall
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => this.isLoading = false)
      )
      .subscribe({
        next: (response) => {
          if (response && response.error === 0) {
            const successMessage = this.isEditMode
              ? 'industry_tax.update_success'
              : 'industry_tax.create_success';

            this.message.success(this.transloco.translate(successMessage));
            this.goBack();
          } else {
            const errorMessage = response && response.msg
              ? response.msg
              : (this.isEditMode ? 'industry_tax.update_failed' : 'industry_tax.create_failed');

            this.message.error(this.transloco.translate(errorMessage));
          }
        },
        error: (error) => {
          console.error('Save tax error:', error);
          const errorMessage = this.isEditMode
            ? 'industry_tax.update_failed'
            : 'industry_tax.create_failed';

          this.message.error(this.transloco.translate(errorMessage));
        }
      });
  }

  onReset() {
    if (this.isEditMode) {
      this.loadTax();
    } else {
      this.form.reset();
    }
  }

  goBack() {
    this.router.navigate(['../'], { relativeTo: this.route });
  }

  // Handle input event to allow only numbers
  onValueInput(event: any) {
    const value = event.target.value;
    // Allow only digits and remove any non-digit characters
    const numericValue = value.replace(/[^0-9]/g, '');

    if (value !== numericValue) {
      event.target.value = numericValue;
      // Update form control value
      const control = this.form.get('value');
      if (control) {
        control.setValue(numericValue);
      }
    }
  }

  // Handle keypress to prevent non-numeric input
  onValueKeyPress(event: KeyboardEvent) {
    const charCode = event.which ? event.which : event.keyCode;
    // Allow: backspace, delete, tab, escape, enter
    if ([8, 9, 27, 13, 46].indexOf(charCode) !== -1 ||
      // Allow: Ctrl+A, Ctrl+C, Ctrl+V, Ctrl+X
      (charCode === 65 && event.ctrlKey === true) ||
      (charCode === 67 && event.ctrlKey === true) ||
      (charCode === 86 && event.ctrlKey === true) ||
      (charCode === 88 && event.ctrlKey === true)) {
      return;
    }
    // Ensure that it is a number and stop the keypress
    if (charCode < 48 || charCode > 57) {
      event.preventDefault();
    }
  }

  // Form validation helpers
  isFieldInvalid(fieldName: string): boolean {
    const field = this.form.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.form.get(fieldName);
    if (field && field.errors) {
      if (field.errors['required']) {
        return this.transloco.translate(`industry_tax.${fieldName}_required`);
      }
      if (field.errors['maxlength']) {
        return this.transloco.translate(`industry_tax.${fieldName}_maxlength`);
      }
      if (field.errors['notANumber']) {
        return this.transloco.translate('industry_tax.value_not_number');
      }
      if (field.errors['negative']) {
        return this.transloco.translate('industry_tax.value_negative');
      }
      if (field.errors['notInteger']) {
        return this.transloco.translate('industry_tax.value_not_integer');
      }
    }
    return '';
  }
}