import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { CrmService } from '@bo/core/services/data';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'be-crm-create-channel',
  templateUrl: './crm-create-channel.component.html',
  styleUrls: ['./crm-create-channel.component.scss']
})
export class CrmCreateChannelComponent implements OnInit {

  @Input() visible = false;

  @Output() cancel = new EventEmitter();
  @Output() ok = new EventEmitter<any>();

  channelForm: FormGroup;
  get name() {
    return this.channelForm.get('name') as FormControl;
  }

  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private crmService: CrmService
  ) { }

  ngOnInit() {
    this.channelForm = this.fb.group({
      name: ['', Validators.required],
      notes: ''
    });
  }

  onOk() {
    if (this.channelForm.invalid) {
      this.channelForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.crmService.createCrmChannel(this.channelForm.getRawValue())
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.cancel.emit()
        })
      )
      .subscribe(({ id }) => {
        if (this.ok) {
          this.ok.emit({ ...this.channelForm.getRawValue(), id });
        }
      });
  }

  onCancel() {
    this.channelForm.patchValue({
      name: '',
      notes: ''
    });
    this.cancel.emit();
  }

}
