export enum BookingStatus {

}

export interface ICustomerBooking {
  _site_name: string;
  _id: string;
  _booking_no: string;
  _start_date: string;
  _status: BookingStatus;
  _product_name: string;
  _employee_name: string;
  _total: string;
}
