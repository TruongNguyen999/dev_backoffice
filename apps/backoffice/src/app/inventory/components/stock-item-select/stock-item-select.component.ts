import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormControl } from '@angular/forms';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'be-stock-item-select',
  templateUrl: './stock-item-select.component.html',
  styleUrls: ['./stock-item-select.component.scss'],
})
export class StockItemSelectComponent implements OnInit {
  @Input() label: string;

  @Input() resetOnSelect = false;
  @Output() itemSelected = new EventEmitter<any>();

  itemSelectControl = new FormControl();

  constructor() {}

  ngOnInit() {
    this.itemSelectControl.valueChanges
      .pipe(filter(v => !!v))
      .subscribe(({ value: itemId }) => {
        Promise.resolve()
          .then(() => {
            if (this.resetOnSelect) this.itemSelectControl.reset();
          })
          .then(() => this.itemSelected.emit({ itemId }));
      });
  }
}
