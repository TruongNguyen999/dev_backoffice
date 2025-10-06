import { Component, OnInit } from '@angular/core';
import { IMPORT_TYPES } from '@bepos/models-v1';
import { HeaderService } from '@bo/core/services/header.service';

@Component({
  selector: 'be-update-products',
  templateUrl: './update-products.component.html',
  styleUrls: ['./update-products.component.scss']
})
export class UpdateProductsComponent implements OnInit {
  type = IMPORT_TYPES.UPDATE_PRODUCTS;

  
    constructor(private header: HeaderService) {}
  
    ngOnInit(): void {
      this.header.title = 'update_products';
    }
  
    ngOnDestroy(): void {
      this.header.title = ''
    }

}
