import { Component, ContentChild, EventEmitter, Input, Output } from '@angular/core';
import { AbstractControl, FormArray } from '@angular/forms';
import { cloneDeep } from 'lodash-es';
import { RepeaterContentItemTemplate } from './directives/repeater.directive';

@Component({
  selector: 'be-form-repeater',
  templateUrl: './form-repeater.component.html',
  styleUrls: ['./form-repeater.component.scss']
})
export class FormRepeaterComponent {

  @Input() formArray: FormArray;
  @Input() defaultValue;
  @Input() maxLength: number;
  @Input() addButtonPosition: 'same-line' | 'next-line' = 'next-line';

  @Output() onAddItem = new EventEmitter();
  @Output() onRemoveItem = new EventEmitter();

  @ContentChild(RepeaterContentItemTemplate, { static: true }) tplContentItem: RepeaterContentItemTemplate;

  get canAddItem() {
    return this.maxLength && this.formArray.length >= this.maxLength;
  }

  getErrorKeysByControl(control: AbstractControl) {
    if (!control.errors) return [];

    return Object.entries(control.errors).filter(([_, isError]) => isError).map(([key, _]) => key);
  }

  onRemoveBtnClick(index: number) {
    this.formArray.removeAt(index);
    this.onRemoveItem.emit(index);
  }

  onAddBtnClick() {
    if (this.canAddItem) return;

    this.formArray.push(cloneDeep(this.defaultValue));
    this.onAddItem.emit();
  }
}
