import { Component, OnInit } from '@angular/core';
import { IMPORT_TYPES } from '@bepos/models-v1';

@Component({
  selector: 'be-customer-import',
  templateUrl: './customer-import.component.html',
  styleUrls: ['./customer-import.component.scss'],
})
export class CustomerImportComponent implements OnInit {
  type = IMPORT_TYPES.CUSTOMERS;

  ngOnInit(): void {

  }
}
