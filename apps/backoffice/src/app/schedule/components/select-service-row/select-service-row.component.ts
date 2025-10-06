import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { IBookingItem, IReqBookableEmployees } from '@bepos/models-v1';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'be-select-service-row',
  templateUrl: './select-service-row.component.html',
  styleUrls: ['./select-service-row.component.scss']
})
export class SelectServiceRowComponent implements OnInit, OnDestroy {

  @Input() index = 0;
  @Input() item: IBookingItem;
  @Input() params: IReqBookableEmployees;
  @Input() disabledRemoveService = false;

  @Output() removeRow = new EventEmitter();

  formGroup: FormGroup;
  pendingValue = [];

  get duration() {
    const product = JSON.parse(this.formGroup.get('product').value);
    return product.duration || 0;
  }

  private destroyed$ = new Subject();

  constructor(
    private fb: FormBuilder
  ) { }

  ngOnInit() {
    this.formGroup = this.fb.group({
      product: null
    });
    if (this.item.product_id) {
      this.formGroup.patchValue({
        product: JSON.stringify({ id: this.item.product_id, duration: this.item.duration })
      });
      this.pendingValue = [
        { _id: this.item.product_id, _duration: this.item.duration, _name: this.item.name }
      ];
    }
    this.formGroup.valueChanges
      .pipe(
        takeUntil(this.destroyed$)
      )
      .subscribe(() => {
        const product = JSON.parse(this.formGroup.get('product').value);
        this.item.product_id = product ? product.id : null;
      })
  }

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  onRemoveRow(index: number) {
    this.removeRow.emit(index);
  }

}
