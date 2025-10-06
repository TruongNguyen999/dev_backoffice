export class AppointmentVM {

  code: string;
  siteName: string;

  date: Date;
  productName: string;
  employeeName: string;
  amount: number;

  status: string;

  private constructor() {
  }

  static fromApiModel(model) {
    const vm = new AppointmentVM();

    vm.code = model._booking_no;
    vm.siteName = model._site_name;

    vm.date = new Date(+model._start_date);
    vm.productName = model._product_name;
    vm.employeeName = model._employee_name;
    vm.amount = model._total;
    vm.status = model._status;

    return vm;
  }

}
