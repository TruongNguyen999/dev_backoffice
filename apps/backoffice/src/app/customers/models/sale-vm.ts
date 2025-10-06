
export class SaleVM {

  original;

  siteName: string;
  saleNo: string;
  date: Date;
  notes: string;
  amount: number;
  orderId: string;

  private constructor() {
  }

  static fromApiModel(model) {
    const vm = new SaleVM();
    vm.original = model;

    vm.saleNo = model._sale_no;
    vm.siteName = model._site_name;
    vm.notes = model._notes;
    vm.date = new Date(+model._sale_date);
    vm.amount = model._total;
    vm.orderId = model._id;

    return vm;
  }

}
