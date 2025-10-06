export interface IProductLabelInfo {
  numberOfBarcode: number;
  numberPerRow?: null;
  name: string;
  attributes: string;
  barcode: string;
  price: number | string;
  w?: number;
  h?: number;
}
