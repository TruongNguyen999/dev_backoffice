import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd';
import { Subject } from 'rxjs';
import { takeUntil, finalize } from 'rxjs/operators';
import { IndustryService } from '@bo/core/services/data';
import { HeaderService } from '@bo/core/services/header.service';

@Component({
  selector: 'industry-unit-form',
  templateUrl: './industry-unit-form.component.html',
  styleUrls: ['./industry-unit-form.component.scss']
})
export class IndustryUnitFormComponent implements OnInit, OnDestroy {
  form: FormGroup;
  isLoading = false;
  isEditMode = false;
  unitId: string;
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
    this.unitId = this.route.snapshot.params['id'];
    this.isEditMode = !!this.unitId;
    
    if (this.isEditMode) {
      this.headerService.title = 'industry_unit.edit_title';
      this.loadUnit();
    } else {
      this.headerService.title = 'industry_unit.create_title';
    }
  }

  ngOnDestroy() {
    this.headerService.title = '';
    this.destroy$.next();
    this.destroy$.complete();
  }

  private createForm() {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(255)]]
    });
  }

  private loadUnit() {
    this.isLoading = true;
    
    this.industryService.getUnit(this.unitId)
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => this.isLoading = false)
      )
      .subscribe({
        next: (response) => {
          if (response && response.error === 0 && response.data) {
            this.form.patchValue({
              name: response.data.name || ''
            });
          } else {
            this.message.error(
              this.transloco.translate('industry_unit.load_failed')
            );
            this.goBack();
          }
        },
        error: (error) => {
          console.error('Load unit error:', error);
          this.message.error(
            this.transloco.translate('industry_unit.load_failed')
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
      name: formValue.name.trim()
    };

    const apiCall = this.isEditMode 
      ? this.industryService.updateUnit(this.unitId, request)
      : this.industryService.createUnit(request);

    apiCall
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => this.isLoading = false)
      )
      .subscribe({
        next: (response) => {
          if (response && response.error === 0) {
            const successMessage = this.isEditMode
              ? 'industry_unit.update_success'
              : 'industry_unit.create_success';
            
            this.message.success(this.transloco.translate(successMessage));
            this.goBack();
          } else {
            const errorMessage = response && response.msg
              ? response.msg
              : (this.isEditMode ? 'industry_unit.update_failed' : 'industry_unit.create_failed');
            
            this.message.error(this.transloco.translate(errorMessage));
          }
        },
        error: (error) => {
          console.error('Save unit error:', error);
          const errorMessage = this.isEditMode
            ? 'industry_unit.update_failed'
            : 'industry_unit.create_failed';
          
          this.message.error(this.transloco.translate(errorMessage));
        }
      });
  }

  onReset() {
    if (this.isEditMode) {
      this.loadUnit();
    } else {
      this.form.reset();
    }
  }

  goBack() {
    this.router.navigate(['../'], { relativeTo: this.route });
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
        return this.transloco.translate('industry_unit.name_required');
      }
      if (field.errors['maxlength']) {
        return this.transloco.translate('industry_unit.name_maxlength');
      }
    }
    return '';
  }
}