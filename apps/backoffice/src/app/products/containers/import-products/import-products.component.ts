import { Component, OnDestroy, OnInit } from '@angular/core';
import { IMPORT_TYPES } from '@bepos/models-v1';
import { HeaderService } from '@bo/core/services/header.service';

@Component({
  selector: 'be-import-products',
  templateUrl: './import-products.component.html',
  styleUrls: ['./import-products.component.scss']
})
export class ImportProductsComponent implements OnInit, OnDestroy {
  type = IMPORT_TYPES.PRODUCTS;

  constructor(private header: HeaderService) {}

  ngOnInit(): void {
    this.header.title = 'import_products';
  }

  ngOnDestroy(): void {
    this.header.title = ''
  }
}
