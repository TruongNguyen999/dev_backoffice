export interface Options {
  boxes: BoxItem[];
  label?: string;
}

export interface BoxItem {
  label: string;
  value: any;
  order?: number;
  disabled?: boolean;
  locked?: boolean;
}

export interface BoxChange {
  left: BoxItem[];
  right: BoxItem[];
}
