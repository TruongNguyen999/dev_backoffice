import { Component, Input, OnInit, OnChanges, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormControl } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { TaxService } from '@bo/core/services/data/tax.service';
import { TranslocoService } from '@ngneat/transloco';
import { NzMessageService } from 'ng-zorro-antd/message';
import { NzModalService } from 'ng-zorro-antd/modal';
import { finalize } from 'rxjs/operators';

interface Tax {
  id?: string;
  name: string;
  value: number;
}

@Component({
  selector: 'be-tax-create',
  templateUrl: './tax-create.component.html',
  styleUrls: ['./tax-create.component.scss'],
})
export class TaxCreateComponent implements OnInit, OnChanges {
  @Input() isLoading = false;
  @Input() pendingValue?: Partial<Tax>;
  formGroup: FormGroup;

  // Form control getters
  get name(): FormControl { return this.formGroup.get('name') as FormControl; }
  get value(): FormControl { return this.formGroup.get('value') as FormControl; }

  constructor(
    private fb: FormBuilder,
    private taxService: TaxService,
    private message: NzMessageService,
    private transloco: TranslocoService,
    private router: Router,
    private route: ActivatedRoute,
    private modal: NzModalService,
    private cdr: ChangeDetectorRef
  ) {
    this.formGroup = this.fb.group({
      id: [null],
      name: ['', [Validators.required, Validators.minLength(3)]],
      value: [0, [Validators.min(1)]],
    });
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.getTaxDetail(id);
      } else if (this.pendingValue) {
        this.patchPendingValue();
      }
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if ('pendingValue' in changes && this.pendingValue) {
      this.patchPendingValue();
    }
  }

  patchPendingValue(): void {
    if (this.pendingValue) {
      this.formGroup.patchValue({
        id: this.pendingValue.id || null,
        name: this.pendingValue.name || '',
        value: this.pendingValue.value || 0,
      });
      this.cdr.detectChanges();
    }
  }

  getTaxDetail(id: string): void {
    this.isLoading = true;
    this.formGroup.disable();
    this.taxService.getTax(id)
      .pipe(finalize(() => {
        this.isLoading = false;
        this.formGroup.enable();
      }))
      .subscribe({
        next: (res) => {
          if (res && res.data) {
            const tax = res.data.Tax;
            this.formGroup.patchValue({
              id: tax.id || null,
              name: tax.name || '',
              value: tax.value || 0,
            });
            this.cdr.detectChanges();
          } else {
            this.message.error(this.transloco.translate('errors.fetch_failed'));
          }
        },
        error: (err) => {
          console.error('API Error:', err);
          const errorMessage = err.error && err.error.message ? err.error.message : this.transloco.translate('errors.fetch_failed');
          this.message.error(errorMessage);
        },
      });
  }

  onSave(): void {
    if (this.formGroup.invalid) {
      Object.values(this.formGroup.controls).forEach(control => {
        control.markAsTouched();
        control.updateValueAndValidity();
      });
      this.message.error(this.transloco.translate('tax.form_invalid'));
      return;
    }

    const { id, name, value:value } = this.formGroup.getRawValue();
    const payload: Partial<any> = { name, value: value };
    console.log('Payload:', payload);
    this.isLoading = true;
    const operation = id
      ? this.taxService.updateTax(id, payload)
      : this.taxService.createTax(payload);

    operation
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: () => {
          this.message.success(this.transloco.translate(id ? 'tax.updated' : 'tax.created'));
          this.router.navigateByUrl('/tax/list');
        },
        error: (err) => {
          console.error('Save Error:', err);
          const errorMessage = err.error && err.error.message ? err.error.message : this.transloco.translate('errors.save_failed');
          this.message.error(errorMessage);
        },
      });
  }

  onDelete(): void {
    const idControl = this.formGroup.get('id');
    if (!idControl || !idControl.value) return;

    this.isLoading = true;
    this.taxService.deleteTaxs(idControl.value)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: () => {
          this.message.success(this.transloco.translate('tax.deleted'));
          this.router.navigateByUrl('/tax/list');
        },
        error: (err) => {
          console.error('Delete Error:', err);
          const errorMessage = err.error && err.error.message ? err.error.message : this.transloco.translate('errors.delete_failed');
          this.message.error(errorMessage);
        },
      });
  }

  onCancel(): void {
    if (this.formGroup.dirty) {
      this.modal.confirm({
        nzTitle: this.transloco.translate('confirm.cancel.title'),
        nzContent: this.transloco.translate('confirm.cancel.content'),
        nzOnOk: () => this.router.navigateByUrl('/tax/list'),
      });
    } else {
      this.router.navigateByUrl('/tax/list');
    }
  }
}