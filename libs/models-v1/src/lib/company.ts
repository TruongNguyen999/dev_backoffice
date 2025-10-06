export interface Company {
  tax_setting: {
    taxes: {
      name: string;
      product_rate: number;
      service_rate: number;
    }[];
  };
}
