import { Component, Input, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';

@Component({
  selector: 'be-voided-return-item-select',
  templateUrl: './voided-return-item-select.component.html',
  styleUrls: ['./voided-return-item-select.component.scss']
})
export class VoidedReturnItemSelectComponent implements OnInit {
  @Input() control: FormControl;
  options = [
    { key: null, label: 'all' },
    { key: true, label: 'yes' },
    { key: false, label: 'no' }
  ];

  constructor() { }

  ngOnInit() {
  }

}
