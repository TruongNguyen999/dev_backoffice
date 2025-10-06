function isExpired(self) {
  const expired_date = self.expired_date ? +(new Date(self.expired_date)) : 0;
  return expired_date ? expired_date < Date.now() : false;
}

export enum PackageStatus {
  Pending = 'pending',
  InProgress = 'in-progress',
  Completed = 'completed',
  Deactivate = 'deactivate',
  Expired = 'expired'
}

export const StatusOrderMapping = {
  [PackageStatus.Pending]: 1,
  [PackageStatus.InProgress]: 0,
  [PackageStatus.Completed]: 2,
  [PackageStatus.Deactivate]: 4,
  [PackageStatus.Expired]: 3,
};

export type PackageItemRedeemType = 'redeemed' | 'booked' | 'voided' | 'returned';
export const PackageItemUnlimitedQtyStr = '∞';


export interface IPackageVM {
  _id:       string;
  _name:     string;
  _redeemed: string;
  _quantity: string;
  _status:   PackageStatus;
  _items:    IPackageItem[];
  _expired_date: string;
  remainingItemsCount?: number;
}

export interface IPackageItem {
  name: string;
  redeemed: number;
  quantity: number;
  redeems?: IPackageRedeem[];
  id: string;
  status: string;
  total_redeemed: number;
  type: string;
}

export interface IPackageRedeem {
  action?: string;
  redeemed_at?: number;
  redeemed_at_site?: string;
  redeemed_by_employee?: string;
  redeemed_quantity?: number;
}

export interface IPackageUsageBody {
  company_id: string;
  sites: string[] | null;
  products: string[];
  status: string[];
  customers: string[];
  from?: number;
  to?: number;
  sort_field?: string;
  sort_direction?: string;
  page?: number;
  size?: number;
}

export interface IPackageUsageBody {
  company_id: string;
  sites: string[] | null;
  products: string[];
  status: string[];
  customers: string[];
  from?: number;
  to?: number;
  sort_field?: string;
  sort_direction?: string;
  page?: number;
  size?: number;
}

export interface IPackageRedeemHistoryRequestBody {
  company_id: string;
  sites: string[] | null;
  products: string[];
  packages: string[];
  customers: string[];
  from?: number;
  to?: number;
  sort_field?: string;
  sort_direction?: string;
  page?: number;
  size?: number;
}
