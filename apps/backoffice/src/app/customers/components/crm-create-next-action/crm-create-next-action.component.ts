import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { CrmService } from '@bo/core/services/data';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'be-crm-create-next-action',
  templateUrl: './crm-create-next-action.component.html',
  styleUrls: ['./crm-create-next-action.component.scss']
})
export class CrmCreateNextActionComponent implements OnInit {

  @Input() visible = false;

  @Output() cancel = new EventEmitter();
  @Output() ok = new EventEmitter<any>();

  nextActionForm: FormGroup;
  get name() {
    return this.nextActionForm.get('name') as FormControl;
  }

  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private crmService: CrmService
  ) { }

  ngOnInit() {
    this.nextActionForm = this.fb.group({
      name: ['', Validators.required],
      notes: ''
    });
  }

  onOk() {
    if (this.nextActionForm.invalid) {
      this.nextActionForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.crmService.createCrmNextAction(this.nextActionForm.getRawValue())
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.cancel.emit();
        })
      ).subscribe(({ id }) => {
        if (this.ok) {
          this.ok.emit({ ...this.nextActionForm.getRawValue(), id });
        }
      });
  }

  onCancel() {
    this.nextActionForm.patchValue({
      name: '',
      notes: ''
    });
    this.cancel.emit();
  }

}
