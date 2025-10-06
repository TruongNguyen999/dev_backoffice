export interface ProductItem {
  order_id: string;
  sale_no: string;
  product_name: string;
  employee_name: string;
  quantity: number;
  revenue: number;
}

export class ProductVM {
  original: any;

  productName: string;
  quantity: number;
  firstSaleDate: Date;
  lastSaleDate: Date;
  amount: number;
  items: ProductItem[];

  private constructor() {}

  static fromApiModel(model) {
    const vm = new ProductVM();
    vm.original = model;

    vm.productName = model._product_name;
    vm.quantity = model._quantity;
    vm.firstSaleDate = model._min_sale_date;
    vm.lastSaleDate = model._max_sale_date;
    vm.amount = model._total;
    vm.items = model._items;

    return vm;
  }
}
