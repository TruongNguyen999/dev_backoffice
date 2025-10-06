import { Component, Input, OnInit } from '@angular/core';

export interface ProductInfo {
  product_name: string;
  product_code: string;
  custom_quantity?: number;
  cost_price?: number;
}

@Component({
  selector: 'be-common-product-info',
  templateUrl: './common-product-info.component.html',
  styleUrls: ['./common-product-info.component.scss']
})
export class CommonProductInfoComponent implements OnInit {

  @Input() product: ProductInfo;

  constructor() { }

  ngOnInit() {
  }

}
