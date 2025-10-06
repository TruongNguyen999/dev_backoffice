import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { AbstractControl, FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { generatePushId } from '@bo/core/utils';
import { IntegrationFormBuilder } from '@bo/integration/form-builder';
import { ISectionFormValue } from '@bo/integration/models/section';
import { flattenDeep, groupBy } from 'lodash-es';

@Component({
  selector: 'be-section-form-dialog',
  templateUrl: './section-form-dialog.component.html',
  styleUrls: ['./section-form-dialog.component.scss'],
})
export class SectionFormDialogComponent extends IntegrationFormBuilder implements OnInit {

  @Input() isVisible = false;
  @Output() onCancel = new EventEmitter();
  @Output() onAfterClose = new EventEmitter();
  @Output() onSave = new EventEmitter<ISectionFormValue>();

  @Input() get defaultValue() {
    return this._defaultValue;
  }

  set defaultValue(value: ISectionFormValue) {
    this._defaultValue = value;
    this.isEdit = !!value.name;
    if (this.sectionForm) {
      this.sectionForm.patchValue(value);

      this.serviceHours.clear();
      value.serviceHours.forEach((serviceHour) => {
        this.serviceHours.push(this.serviceHourToFormGroup(serviceHour));
      });
    }
  }

  private _defaultValue: ISectionFormValue = { name: null, categories: [], serviceHours: [], id: null };

  isLoading = false;
  isEdit = false;
  sectionForm: FormGroup;

  defaultTimeRange = this.fb.control(null);

  defaultSectionHour = this.serviceHourToFormGroup({ days: null, timeRanges: [null] });

  get serviceHours() {
    return this.sectionForm.get('serviceHours') as FormArray;
  }


  constructor(public fb: FormBuilder) {
    super(fb);
  }


  uniqSectionDay(control: AbstractControl) {
    const controlValue = control.value;
    const days = flattenDeep(controlValue.map(value => value.days)).filter(i => i);
    const isDuplicated = new Set(days).size !== days.length;
    return isDuplicated ? {
      duplicateSectionDay: isDuplicated,
    } : null;
  }

  ngOnInit() {
    this.sectionForm = this.fb.group({
      id: generatePushId(),
      name: [null, Validators.required],
      serviceHours: this.fb.array([], this.uniqSectionDay),
    });
  }

  onSubmit() {
    this.sectionForm.markAllAsTouched();
    if (!this.sectionForm.valid) return;

    this.onSave.emit({ ...this.sectionForm.value, categories: this.defaultValue.categories });
    this.onCancel.emit();
  }
}
