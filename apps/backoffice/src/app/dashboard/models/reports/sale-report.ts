

export interface SaleReport {
  revenue: number;
  quantity: number;
  number_of_orders: number;
  items: Array<{
    quantity: number;
    revenue: number;
    time: Date;
  }>
}
